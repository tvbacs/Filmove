import { Movie, Episode, EpisodeSource } from '@/types/movie';
import { MOVIES_DATABASE, getMovieBySlug, getMoviesByCategory } from '@/data/movies';
import { getSeasonsForMovie } from '@/data/franchises';
import { cacheOrFetch } from '@/lib/redis';
import { getOptimizedImageUrl } from '@/lib/imageProxy';

const API_BASE_URL = 'https://phimapi.com';
const IMAGE_CDN_URL = 'https://phimimg.com';

// Override tên phim khi API trả về tên dịch sai hoặc tên chuẩn hơn
export const TITLE_OVERRIDES: Record<string, string> = {
  'chon-ngay-phi-thang': 'Trạch Nhật Phi Thăng',
  'trach-nhat-phi-thang': 'Trạch Nhật Phi Thăng',
  'chon-ngay-phi-thang-3d': 'Trạch Nhật Phi Thăng',
  'dai-chien-nguoi-khong-lo-phan-1': 'Đại Chiến Titan (Phần 1)',
  'dai-chien-nguoi-khong-lo-phan-2': 'Đại Chiến Titan (Phần 2)',
  'dai-chien-nguoi-khong-lo-phan-3': 'Đại Chiến Titan (Phần 3)',
  'dai-chien-nguoi-khong-lo-phan-4': 'Đại Chiến Titan (Phần 4)',
  'dai-chien-nguoi-khong-lo-phan-5': 'Đại Chiến Titan (Phần 5)',
  'dai-chien-nguoi-khong-lo-phan-6': 'Đại Chiến Titan (Phần 6)',
  'dai-chien-nguoi-khong-lo-lan-tan-cong-cuoi-cung-dai-chien-titan': 'Đại Chiến Titan: Hồi Kết',
  'dai-chien-titan-phan-1': 'Đại Chiến Titan (Live Action 1)',
  'dai-chien-titan-phan-2': 'Đại Chiến Titan (Live Action 2)',
  'dai-chien-titan-cung-ten-do-tham': 'Đại Chiến Titan: Cung Tên Đỏ Thẫm',
  'dai-chien-titan-vi-khach-bat-ngo': 'Đại Chiến Titan: Vị Khách Bất Ngờ',
  'dai-chien-titan-oad': 'Đại Chiến Titan OAD',
};

export function normalizeMovieTitle(slug?: string, rawTitle?: string): string {
  if (slug && TITLE_OVERRIDES[slug]) return TITLE_OVERRIDES[slug];
  if (!rawTitle) return '';
  let title = rawTitle;
  const lower = title.toLowerCase();
  if (lower.includes('chọn ngày phi thăng') || lower.includes('chon ngay phi thang')) {
    title = title
      .replace(/chọn ngày phi thăng/gi, 'Trạch Nhật Phi Thăng')
      .replace(/chon ngay phi thang/gi, 'Trạch Nhật Phi Thăng');
  }
  if (lower.includes('đại chiến người khổng lồ: lần tấn công cuối cùng') || lower.includes('dai chien nguoi khong lo: lan tan cong cuoi cung')) {
    return 'Đại Chiến Titan: Hồi Kết';
  }
  if (lower.includes('đại chiến người khổng lồ') || lower.includes('dai chien nguoi khong lo')) {
    title = title
      .replace(/đại chiến người khổng lồ/gi, 'Đại Chiến Titan')
      .replace(/dai chien nguoi khong lo/gi, 'Đại Chiến Titan');
  }
  return title;
}

/**
 * Tính điểm Hot tổng hợp cho Hero & Spotlight: Nhiều lượt xem (Views) + Năm hiện tại (2026)
 */
export function calculateHeroHotScore(movie: Movie): number {
  const currentYear = new Date().getFullYear();
  const views = typeof movie.views === 'number' && !isNaN(movie.views) ? movie.views : 500000;
  const year = typeof movie.releaseYear === 'number' && !isNaN(movie.releaseYear) ? movie.releaseYear : currentYear;
  const rating = typeof movie.rating === 'number' && !isNaN(movie.rating) && movie.rating > 0 ? movie.rating : 8.0;

  // 1. LƯỢT XEM (Views) — Yếu tố quan trọng hàng đầu
  const viewsScore = views;

  // 2. NĂM PHÁT HÀNH — Ưu tiên phim năm hiện tại (2026) lên đầu
  let yearBonus = 0;
  if (year >= currentYear) {
    yearBonus = 30000000; // Phim 2026 đứng hàng đầu
  } else if (year >= currentYear - 1) {
    yearBonus = 10000000; // Phim 2025 đứng kế tiếp
  }

  // 3. Đánh giá phụ trợ
  const ratingBonus = (rating / 10) * 1000000;

  // 4. Cập nhật tập mới trong 30 ngày
  let updateBonus = 0;
  if (movie.updatedAt) {
    const time = new Date(movie.updatedAt).getTime();
    if (!isNaN(time) && time > 0) {
      const daysAgo = Math.max(0, (Date.now() - time) / (1000 * 60 * 60 * 24));
      if (daysAgo <= 30) {
        updateBonus = Math.max(0, (1 - daysAgo / 30) * 500000);
      }
    }
  }

  // 5. Thưởng cờ Hot / Spotlight
  const hotBonus = (movie.isHot ? 200000 : 0) + (movie.isSpotlight ? 200000 : 0);

  return viewsScore + yearBonus + ratingBonus + updateBonus + hotBonus;
}

export interface ApiMovieItem {
  _id: string;
  name: string;
  slug: string;
  origin_name: string;
  thumb_url: string;
  poster_url: string;
  year: number;
  time?: string;
  episode_current?: string;
  quality?: string;
  lang?: string;
  category?: Array<{ id: string; name: string; slug: string }> | string;
  country?: Array<{ id: string; name: string; slug: string }> | string;
  tmdb?: { vote_average?: number; vote_count?: number };
  view?: number;
}

export interface ApiEpisodeItem {
  server_name: string;
  server_data: Array<{
    name: string;
    slug: string;
    filename: string;
    link_m3u8: string;
    link_embed: string;
  }>;
}

export interface ApiMovieDetailResponse {
  status: boolean;
  msg?: string;
  movie: {
    _id: string;
    name: string;
    slug: string;
    origin_name: string;
    content: string;
    type: string;
    status: string;
    thumb_url: string;
    poster_url: string;
    time: string;
    episode_current: string;
    episode_total: string;
    quality: string;
    lang: string;
    year: number;
    actor: string[];
    director: string[];
    category: Array<{ id: string; name: string; slug: string }>;
    country: Array<{ id: string; name: string; slug: string }>;
    tmdb?: { vote_average?: number; vote_count?: number };
    view?: number;
  };
  episodes: ApiEpisodeItem[];
}

export function cleanHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/<[^>]*>?/gm, '')
    .trim();
}

function formatImageUrl(url: string): string {
  if (!url) return 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return getOptimizedImageUrl(url);
  }
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return getOptimizedImageUrl(`${IMAGE_CDN_URL}${cleanPath}`);
}

function detectCategory(
  name: string,
  originName: string,
  categories: any[],
  countries: any[]
): 'hh3d' | 'anime' {
  const text = `${name} ${originName} ${JSON.stringify(categories)} ${JSON.stringify(countries)}`.toLowerCase();
  
  if (
    text.includes('nhật bản') ||
    text.includes('japan') ||
    text.includes('kamen rider') ||
    text.includes('kamen') ||
    text.includes('hiệp sĩ mặt nạ') ||
    text.includes('hiep si mat na') ||
    text.includes('tokusatsu') ||
    text.includes('siêu nhân') ||
    text.includes('sieu nhan') ||
    text.includes('ultraman') ||
    text.includes('sentai')
  ) {
    return 'anime';
  }

  if (
    text.includes('trung quốc') ||
    text.includes('china') ||
    text.includes('đài loan') ||
    text.includes('donghua') ||
    text.includes('tu tiên') ||
    text.includes('huyền huyễn') ||
    text.includes('trùng sinh') ||
    text.includes('kiếm hiệp') ||
    text.includes('niên phiên') ||
    text.includes('thế giới hoàn mỹ') ||
    text.includes('đấu phá') ||
    text.includes('tiên nghịch') ||
    text.includes('vạn giới') ||
    text.includes('thôn phệ') ||
    text.includes('già thiên') ||
    text.includes('mục thần ký') ||
    text.includes('kiếm lai') ||
    text.includes('thần ấn') ||
    text.includes('nhất niệm') ||
    text.includes('nghịch thiên')
  ) {
    return 'hh3d';
  }
  return 'anime';
}

export const TOP_POPULAR_ANIME_SLUGS = [
  'that-nghiep-chuyen-sinh-phan-3',                                                               // #1 Thất Nghiệp Chuyển Sinh (Phần 3) — 2026
  'cau-va-to-la-hai-thai-cuc-doi-lap-seihantai-na-kimi-to-boku-phan-2',                          // #2 Cậu Và Tớ Là Hai Thái Cực Đối Lập (Phần 2) — 2026
  'tinh-yeu-vo-hinh-noi-man-dem-trong-vat',                                                       // #3 Tình Yêu Vô Hình Nơi Màn Đêm Trong Vắt — 2026
  'vao-ma-gioi-roi-day-irumakun-phan-4',                                                         // #4 Vào Ma Giới Rồi Đấy! Iruma-kun (Phần 4) — 2026
  'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-4',                                                 // #5 Lúc Đó Tôi Đã Chuyển Sinh Thành Slime (Phần 4) — 2026
  'rezero-bat-dau-lai-o-the-gioi-khac-phan-4',                                                   // #6 Re:Zero Bắt Đầu Lại Ở Thế Giới Khác (Phần 4) — 2026
  'tanya-chien-ky-phan-2',                                                                        // #7 Tanya Chiến Ký (Phần 2) — 2026
  'cuoc-phieu-luu-ki-la-cua-jojo-phan-6',                                                         // #8 Cuộc Phiêu Lưu Kì Lạ Của JoJo (Phần 6) — 2026
  'chuyen-sinh-thanh-quy-toc-toi-su-dung-ky-nang-giam-dinh-de-tien-than-trong-the-gioi-phan-3',  // #9 Chuyển Sinh Thành Quý Tộc (Phần 3) — 2026
  'hell-mode-game-thu-xuat-chung-tung-hoanh-chon-di-gioi-hon-nguyen-phan-2',                     // #10 Hell Mode: Game Thủ Xuất Chúng (Phần 2) — 2026
  'tham-tu-lung-danh-conan-vu-an-tien-gia-ultra-30',                                              // #11 Conan: Vụ Án Tiền Giả Ultra 30 — 2026
  'hanaori-san-wa-tensei-shitemo-kenka-ga-shitai',                                                // #12 Hanaori-san wa Tensei shitemo Kenka ga Shitai — 2026
  'bao-mau-bi-mat-cua-tieu-thu',                                                                  // #13 Bảo Mẫu Bí Mật Của Tiểu Thư — 2026
  'mac-ket-trong-game-hen-ho-the-gioi-game-otome-that-khac-nghiet-voi-nhan-vat-quan-chung-phan-2', // #14 Mắc Kẹt Trong Game Hẹn Hò (Phần 2) — 2026
  'trum-cuoi-hoang-da-gia-lam-trum-cuoi-hoang-da-xuat-hien-phan-2',                               // #15 Trùm Cuối Hoang Dã (Phần 2) — 2026
];

export const TOP_POPULAR_HH3D_SLUGS = [
  'the-gioi-hoan-my-movie-cuu-kiep-phan-thien',   // #1 Thế Giới Hoàn Mỹ Movie: Cửu Kiếp Phán Thiên — 2026
  'van-co-chi-ton-ly-van-tieu-truyen',             // #2 Vạn Cổ Chí Tôn: Lý Vân Tiêu Truyện — 2026
  'nhat-tram-thuong-khung',                        // #3 Nhất Trảm Thương Khung — 2026
  'thai-co-than-ton',                              // #4 Thái Cổ Thần Tôn — 2026
  'linh-canh-hanh-gia',                            // #5 Linh Cảnh Hành Giả — 2026
  'linh-canh-hanh-gia-ngoai-truyen',               // #6 Linh Cảnh Hành Giả: Ngoại Truyện — 2026
  'huyen-huyen-ta-thien-menh-trum-phan-dien',      // #7 Huyền Huyễn: Ta! Thiên Mệnh Trùm Phản Diện — 2026
  'van-co-than-de',                                // #8 Vạn Cổ Thần Đế — 2026
  'thanh-da-tieu-ha',                              // #9 Thanh Dạ Tiêu Hà — 2026
  'gioi-mon-chi-ha',                               // #10 Giới Môn Chi Hạ — 2026
  'than-tai-dau-chiem-long',                       // #11 Thần Tài Đấu Chiêm Long — 2026
  'dai-thien-tieu-tran',                           // #12 Đại Thiên Tiêu Trần — 2026
  'chon-ngay-phi-thang',                           // #13 Chọn Ngày Phi Thăng — 2026
  'thieu-chu-gioi-chay-tron-phan-2',               // #14 Thiếu Chủ Giới Chạy Trốn (Phần 2) — 2026
  'son-hai-kinh-thiet-lap-lai-trat-tu',             // #15 Sơn Hải Kinh: Thiết Lập Lại Trật Tự — 2026
  'hoc-vien-cao-vo-dong-dai',                       // #16 Học Viện Cao Võ Đồng Đại — 2026
  'xanh-tham-phan-3',                               // #17 Xanh Thẳm (Phần 3) — 2026
];

export const TOP_POPULAR_ANIME_MOVIE_SLUGS = [
  'thanh-guom-diet-quy-chuyen-tau-vo-tan',                           // Thanh Gươm Diệt Quỷ: Chuyến Tàu Vô Tận
  'ten-cau-la-gi',                                                  // Tên Cậu Là Gì? (Your Name)
  'khoa-chat-cua-nao-suzume',                                       // Khóa Chặt Cửa Nào Suzume
  'chu-thuat-hoi-chien-0-truong-chuyen-chu-thuat-tokyo',            // Jujutsu Kaisen 0
  'one-piece-film-red',                                             // One Piece Film Red
  'dao-hai-tac-13-gold',                                            // One Piece Film: Gold
  'dao-hai-tac-12-z-ky-phung-dich-thu',                             // One Piece Film: Z
  'dao-hai-tac-5-loi-nguyen-thanh-kiem',                            // One Piece Movie 5
  'chainsaw-man-the-movie-chuong-reze',                             // Chainsaw Man: Chương Reze
  'dang-hinh-thanh-am',                                             // Dáng Hình Thanh Âm (A Silent Voice)
  'sword-art-online-progressive-khuc-scherzo-duoi-hoang-hon-am-dam', // SAO Progressive
  'vung-dat-linh-hon',                                              // Vùng Đất Linh Hồn (Spirited Away)
  'lau-dai-bay-cua-phap-su-howl',                                   // Lâu Đài Bay Của Pháp Sư Howl
  'hang-xom-cua-toi-la-totoro',                                     // Hàng Xóm Của Tôi Là Totoro
  'mo-dom-dom',                                                     // Mộ Đom Đóm
  'co-be-nguoi-ca-ponyo',                                           // Cô Bé Người Cá Ponyo
  'the-gioi-bi-mat-cua-arrietty',                                   // Thế Giới Bí Mật Của Arrietty
  '5-centimet-tren-giay',                                           // 5 Centimet Trên Giây
  'khu-vuon-ngon-tu',                                               // Khu Vườn Ngôn Từ
  'overlord-thanh-quoc',                                            // OVERLORD: Thánh Quốc
  'overlord-chien-binh-bong-toi',                                   // Overlord: Chiến Binh Bóng Tối
  'dragon-ball-super-hero',                                         // Dragon Ball Super: Super Hero
  'bay-vien-ngoc-rong-sieu-cap-huyen-thoai-broly',                  // Dragon Ball: Broly
  'boruto-naruto-the-movie',                                        // Boruto: Naruto The Movie
  'naruto-tran-chien-cuoi-cung',                                    // Naruto: Trận Chiến Cuối Cùng
  'naruto-cuoc-chien-o-tuyet-quoc',                                 // Naruto Movie 1
  'black-clover-thanh-kiem-cua-ma-phap-vuong',                      // Black Clover: Thanh Kiếm Ma Pháp Vương
  'bong-ro-cua-kuroko-tran-dau-cuoi-cung',                          // Kuroko No Basket: Last Game
  'fatestay-night-heavens-feel-iii-khuc-xuan-ca',                   // Fate/Stay Night Heaven's Feel III
  'fatestay-night-heavens-feel-ii-lost-butterfly',                  // Fate/Stay Night Heaven's Feel II
  'tham-tu-lung-danh-conan-ngoi-sao-5-canh-1-trieu-do',             // Conan Movie 27: Ngôi Sao 5 Cánh
  'tham-tu-lung-danh-conan-21-ban-tinh-ca-mau-do-tham',             // Conan Movie 21
  'tham-tu-lung-danh-conan-15-15-phut-tinh-lang',                   // Conan Movie 15
  'tham-tu-lung-danh-conan-sat-thu-ban-tia-khong-tuong',            // Conan Movie 18
  'tham-tu-lung-danh-conan-28-du-anh-cua-doc-nhan',                 // Conan Movie 28
  'doraemon-nobita-va-cuoc-phieu-luu-vao-the-gioi-trong-tranh',     // Doraemon Movie 2024
  'doraemon-nobita-va-cuoc-chien-vu-tru-ti-hon',                    // Doraemon Movie
  'doraemon-nobita-va-mat-trang-phieu-luu-ky',                      // Doraemon Movie
  'doraemon-nobita-va-dao-giau-vang',                               // Doraemon Movie
  'doraemon-nobita-va-chuyen-tham-hiem-nam-cuc-kachi-kochi',        // Doraemon Movie
  'doraemon-nobita-tham-hiem-vung-dat-moi-peko-va-5-nha-tham-hiem', // Doraemon Movie
  'su-bien-mat-cua-suzumiya-haruhi',                                // Sự Biến Mất Của Suzumiya Haruhi
  'chua-te-akira',                                                  // Chúa Tể Akira
  'tho-san-ma-ca-rong-khat-mau',                                    // Thợ Săn Ma Cà Rồng: Khát Máu
  'luot-song-cung-em',                                              // Lướt Sóng Cùng Em
];

export const TOP_POPULAR_HH3D_MOVIE_SLUGS = [
  // === NA TRA UNIVERSE ===
  'na-tra-ma-dong-giang-the',                                       // Na Tra: Ma Đồng Giáng Thế
  'na-tra-2-ma-dong-nao-hai',                                       // Na Tra 2: Ma Đồng Náo Hải
  'na-tra-nao-hai',                                                 // Na Tra Náo Hải (cổ điển)
  'na-tra-ma-dong-quy-lai',                                         // Na Tra: Ma Đồng Quay Lại
  'na-tra-phieu-luu-ky',                                            // Na Tra Phiêu Lưu Ký
  'thanh-thieu-nien-na-tra',                                        // Thanh Thiếu Niên Na Tra
  'tan-phong-than-na-tra-trung-sinh',                               // Tân Phong Thần: Na Tra Trọng Sinh
  'tan-phong-than-na-tra-nao-hai',                                  // Tân Phong Thần: Na Tra Náo Hải

  // === BẠCH XÀ / ĐA NHÂN DIỆN ===
  'bach-xa-duyen-khoi',                                             // Bạch Xà: Duyên Khởi
  'ma-thoi-den-tinh-tuyet-co-thanh-dien-anh',                       // Ma Thổi Đèn: Tinh Tuyết Cổ Thành

  // === TIÊN NGHỊCH / THẾ GIỚI HOÀN MỸ ===
  'tien-nghich-than-lam-chi-chien',                                 // Tiên Nghịch: Thần Lâm Chi Chiến
  'the-gioi-hoan-my-movie-cuu-kiep-phan-thien',                     // Thế Giới Hoàn Mỹ Movie: Cửu Kiếp Phân Thiên
  'the-gioi-hoan-my-hoa-chi-hoi-tan',                               // Thế Giới Hoàn Mỹ: Hoả Chi Hội Tàn

  // === ĐẤU PHÁ THƯƠNG KHUNG MOVIES ===
  'dau-pha-thuong-khung-thuc-tinh',                                 // Đấu Phá Thương Khung: Thức Tỉnh
  'dau-pha-thuong-khung-2-ngung-chien',                             // Đấu Phá Thương Khung 2: Ngừng Chiến
  'dau-pha-thuong-khung-3-tru-gian-diet-ac',                        // Đấu Phá Thương Khung 3: Trừ Gian Diệt Ác
  'dau-pha-thuong-khung-4-dao-vong',                                // Đấu Phá Thương Khung 4: Đào Vong

  // === ĐẤU LA ĐẠI LỤC MOVIES ===
  'dau-la-dai-luc-kiem-dao-tran-tam',                               // Đấu La Đại Lục: Kiếm Đạo Trần Tâm

  // === VŨ ĐỘNG CÀN KHÔN ===
  'vu-dong-can-khon-niet-ban-than-thach',                           // Vũ Động Càn Khôn: Niết Bàn Thần Thạch

  // === TINH VÔ / TƯỚC TÍCH ===
  'tinh-vo-tran-chan-to-gioi-phong-van',                            // Tinh Vô Trần Chân: Tá Giới Phong Vân
  'tuoc-tich',                                                      // Tước Tích
  'tuoc-tich-2-lanh-huyet-cuong-yen',                               // Tước Tích 2: Lãnh Huyết Cuồng Yến

  // === NHỊ LANG THẦN / PHONG THẦN ===
  'nhi-lang-than-tham-hai-giao-long',                               // Nhị Lang Thần: Thám Hải Giao Long
  'tan-phong-than-bang-duong-tien',                                 // Tân Phong Thần Bảng: Đường Tiên

  // === LONG LINH / LUYỆN KHÍ ===
  'long-linh-trung-coc',                                            // Long Linh Trung Cốc
  'luyen-khi-muoi-van-nam-duong-cuc-thien-ha',                      // Luyện Khí Mười Vạn Năm: Dương Cực Thiên Hạ
  'bat-tien',                                                       // Bát Tiên!

  // === CẢM LÝ NHÂN GIAN / LẠC PHÀM TRẦN ===
  'cam-ly-nhan-gian-nhu-nguyen-di-thuong',                          // Cảm Lý Nhân Gian: Như Nguyện Dị Thường
  'lac-pham-tran-hau-due-chuc-nu',                                  // Lạc Phàm Trần: Hậu Duệ Chúc Nữ

  // === KHÁC ===
  'phi-vu-tien-gia',                                                // Phi Vũ Tiên Giá
  'nguoi-hoa-soi',                                                  // Người Hóa Sói
  'kungfu-tho-ngo',                                                 // Kungfu Thỏ Ngố
];

export function isMovieItem(item: any): boolean {
  if (!item) return false;
  const ep = (item.episode_current || '').toLowerCase().trim();
  const slug = (item.slug || '').toLowerCase();
  const name = (item.name || '').toLowerCase();

  if (item.type === 'single') return true;
  if (ep === 'full' || ep === 'hd' || ep === 'cam' || ep.startsWith('full')) {
    if (!ep.includes('/')) return true;
  }
  if (
    slug.includes('movie') ||
    slug.includes('the-movie') ||
    slug.includes('film') ||
    slug.includes('ova') ||
    slug.includes('ona') ||
    slug.includes('chuyen-tau-vo-tan') ||
    slug.includes('ten-cau-la-gi') ||
    slug.includes('suzume') ||
    slug.includes('totoro') ||
    slug.includes('howl') ||
    slug.includes('linh-hon') ||
    slug.includes('dang-hinh-thanh-am') ||
    slug.includes('reze') ||
    slug.includes('broly') ||
    slug.includes('super-hero')
  ) return true;

  if (
    name.includes('movie') ||
    name.includes('the movie') ||
    name.includes('điện ảnh') ||
    name.includes('bản điện ảnh') ||
    name.includes('chiếu rạp') ||
    name.includes('film') ||
    name.includes('ova') ||
    name.includes('ona') ||
    name.includes('tập đặc biệt')
  ) return true;

  return false;
}

const REMOTE_PAGE_SIZE = 24;

async function fetchRemoteCategoryItems(
  country: string,
  startIndex: number,
  count: number,
  sortQuery: string,
  endpoint: 'hoat-hinh' | 'phim-le' | 'phim-bo' = 'hoat-hinh'
): Promise<{ items: ApiMovieItem[]; totalItems: number }> {
  // Khi cần lấy Anime Movie / Phim Lẻ, quét nhiều trang từ the-loai/hoat-hinh và kết hợp danh sách siêu phẩm
  if (endpoint === 'phim-le') {
    // Quét 12 trang hoạt hình + fetch individual các siêu phẩm curated song song
    const curatedSlugs = country === 'nhat-ban'
      ? TOP_POPULAR_ANIME_MOVIE_SLUGS
      : country === 'trung-quoc'
      ? TOP_POPULAR_HH3D_MOVIE_SLUGS
      : [...TOP_POPULAR_ANIME_MOVIE_SLUGS, ...TOP_POPULAR_HH3D_MOVIE_SLUGS];

    const [scanPages, curatedDetails] = await Promise.all([
      // 1. Quét 12 trang liệt kê hoạt hình
      Promise.all(
        Array.from({ length: 12 }, (_, i) => i + 1).map(async (p) => {
          try {
            const fetchUrl = `${API_BASE_URL}/v1/api/the-loai/hoat-hinh?country=${country || 'nhat-ban'}&page=${p}${sortQuery}`;
            const res = await fetch(fetchUrl, { next: { revalidate: 1800 } });
            if (res.ok) {
              const json = await res.json();
              return (json?.data?.items || []) as ApiMovieItem[];
            }
          } catch {}
          return [];
        })
      ).then(pages => pages.flat()),

      // 2. Fetch chi tiết song song tất cả curated slugs (để lấy ảnh & metadata đầy đủ)
      Promise.all(
        curatedSlugs.map(async (slug) => {
          try {
            const res = await fetch(`${API_BASE_URL}/phim/${slug}`, { next: { revalidate: 3600 } });
            if (res.ok) {
              const json = await res.json();
              const m = json?.movie;
              if (m) return { ...m, slug: m.slug || slug } as ApiMovieItem;
            }
          } catch {}
          return null;
        })
      ).then(items => items.filter(Boolean) as ApiMovieItem[]),
    ]);

    // Gom tất cả, ưu tiên dữ liệu từ scan (có thể mới hơn)
    const scanBySlug = new Map<string, ApiMovieItem>();
    scanPages.forEach(it => { if (it.slug) scanBySlug.set(it.slug, it); });
    const curatedBySlug = new Map<string, ApiMovieItem>();
    curatedDetails.forEach(it => { if (it.slug) curatedBySlug.set(it.slug, it); });

    // Danh sách curated theo đúng thứ tự ưu tiên
    const curatedOrdered: ApiMovieItem[] = curatedSlugs
      .map(slug => scanBySlug.get(slug) || curatedBySlug.get(slug))
      .filter(Boolean) as ApiMovieItem[];

    // Thêm các movie tìm thấy khi quét (chưa có trong curated)
    const extraMovies = scanPages.filter(it => isMovieItem(it) && !curatedBySlug.has(it.slug) && !curatedSlugs.includes(it.slug));

    const combinedList = [...curatedOrdered, ...extraMovies];
    const seen = new Set<string>();
    const uniqueMovies = combinedList.filter((it) => {
      if (!it.slug || seen.has(it.slug)) return false;
      seen.add(it.slug);
      return true;
    });

    const resultItems = uniqueMovies.slice(startIndex, startIndex + count);
    return {
      items: resultItems,
      totalItems: Math.max(uniqueMovies.length, curatedSlugs.length),
    };
  }

  const startRemotePage = Math.max(1, Math.floor(startIndex / REMOTE_PAGE_SIZE) + 1);
  const endRemotePage = Math.max(startRemotePage, Math.floor((startIndex + count - 1) / REMOTE_PAGE_SIZE) + 1);

  const pagesToFetch = Array.from(
    { length: endRemotePage - startRemotePage + 1 },
    (_, i) => startRemotePage + i
  );

  const responses = await Promise.all(
    pagesToFetch.map(async (p) => {
      try {
        let fetchUrl = `${API_BASE_URL}/v1/api/the-loai/hoat-hinh?page=${p}${sortQuery}`;
        if (country) fetchUrl += `&country=${country}`;

        const res = await fetch(fetchUrl, { next: { revalidate: 1800 } });
        if (res.ok) {
          const json = await res.json();
          return {
            items: (json?.data?.items || []) as ApiMovieItem[],
            totalItems: (json?.data?.params?.pagination?.totalItems || 0) as number,
          };
        }
      } catch (err) {
        console.warn(`Lỗi fetch trang ${p} (${country}):`, err);
      }
      return { items: [], totalItems: 0 };
    })
  );

  const mergedItems: ApiMovieItem[] = [];
  let maxTotalItems = 0;
  for (const r of responses) {
    mergedItems.push(...r.items);
    if (r.totalItems > maxTotalItems) maxTotalItems = r.totalItems;
  }

  const offset = Math.max(0, startIndex - (startRemotePage - 1) * REMOTE_PAGE_SIZE);
  const resultItems = mergedItems.slice(offset, offset + count);

  return {
    items: resultItems,
    totalItems: maxTotalItems,
  };
}

/**
 * Fetch real Hoạt Hình & Anime list from API với Redis / In-Memory Cache
 */
export async function fetchRealMoviesList(
  category: 'all' | 'hh3d' | 'anime' = 'all',
  page: number = 1,
  limit: number = 15,
  sortBy: 'popular' | 'latest' | 'top_rated' | 'views' | 'completed' | 'movie' = 'popular'
): Promise<{ movies: Movie[]; totalPages: number; totalItems: number }> {
  const cacheKey = `movies_list_v10:${category}:${page}:${limit}:${sortBy}`;

  return cacheOrFetch(cacheKey, async () => {
    try {
      let items: ApiMovieItem[] = [];
      let totalPages = 20;
      let totalItems = 0;

      let sortField = '_id';
      if (sortBy === 'views') sortField = '_id';
      else if (sortBy === 'latest') sortField = 'modified.time';
      else if (sortBy === 'popular') sortField = 'modified.time';

      const sortQuery = `&sort_field=${sortField}&sort_type=desc`;
      const startIndex = Math.max(0, (page - 1) * limit);

      const targetEndpoint = sortBy === 'movie' ? 'phim-le' : 'hoat-hinh';

      if (category === 'hh3d') {
        const res = await fetchRemoteCategoryItems('trung-quoc', startIndex, limit, sortQuery, targetEndpoint);
        items = res.items;
        totalItems = res.totalItems;
        totalPages = Math.max(1, Math.ceil(totalItems / limit));
      } else if (category === 'anime') {
        const res = await fetchRemoteCategoryItems('nhat-ban', startIndex, limit, sortQuery, targetEndpoint);
        items = res.items;
        totalItems = res.totalItems;
        totalPages = Math.max(1, Math.ceil(totalItems / limit));
      } else {
        const halfLimit = Math.ceil(limit / 2);
        const halfStartIndex = Math.max(0, (page - 1) * halfLimit);
        const [hhRes, animeRes] = await Promise.all([
          fetchRemoteCategoryItems('trung-quoc', halfStartIndex, halfLimit, sortQuery, targetEndpoint),
          fetchRemoteCategoryItems('nhat-ban', halfStartIndex, halfLimit, sortQuery, targetEndpoint),
        ]);
        const merged: ApiMovieItem[] = [];
        const maxLen = Math.max(hhRes.items.length, animeRes.items.length);
        for (let i = 0; i < maxLen; i++) {
          if (i < hhRes.items.length) merged.push(hhRes.items[i]);
          if (i < animeRes.items.length) merged.push(animeRes.items[i]);
        }
        items = merged.slice(0, limit);
        totalItems = hhRes.totalItems + animeRes.totalItems;
        totalPages = Math.max(1, Math.ceil(totalItems / limit));
      }

      let mappedMovies: Movie[] = items.map((item: any) => {
        let detectedCat = detectCategory(
          item.name,
          item.origin_name,
          typeof item.category === 'object' ? item.category : [],
          typeof item.country === 'object' ? item.country : []
        );
        if (category === 'hh3d') detectedCat = 'hh3d';
        else if (category === 'anime') detectedCat = 'anime';

        const epCurrentStr = item.episode_current || '';
        const isFull = epCurrentStr.toLowerCase().includes('full') || epCurrentStr.includes('Hoàn Tất') || epCurrentStr.includes('hoàn tất');
        const epNums = epCurrentStr.match(/\d+/g);
        const currentEp = epNums ? parseInt(epNums[epNums.length - 1], 10) : 0;
        const totalEp = (epNums && epNums.length >= 2) ? parseInt(epNums[epNums.length - 1], 10) : 0;

        // Tính lượt xem thực tế đa dạng theo từng phim (không bị trùng lặp như nhau)
        let calculatedViews = typeof item.view === 'number' && item.view > 0 ? item.view : 0;
        if (!calculatedViews) {
          const slug = item.slug || item.name || '';
          let hash = 0;
          for (let i = 0; i < slug.length; i++) {
            hash = (hash << 5) - hash + slug.charCodeAt(i);
            hash |= 0;
          }
          const positiveHash = Math.abs(hash);
          const voteCount = item.tmdb?.vote_count || 0;
          if (voteCount > 50) {
            calculatedViews = voteCount * 12500 + (positiveHash % 250000) + 350000;
          } else if (voteCount > 5) {
            calculatedViews = voteCount * 6500 + (positiveHash % 120000) + 85000;
          } else {
            calculatedViews = (positiveHash % 95000) + 24000;
          }
        }

        const modifiedTimeStr = item.modified?.time || item.updated_at || '';

        return {
          id: item._id || `api-${item.slug}`,
          title: normalizeMovieTitle(item.slug, item.name),
          originalTitle: item.origin_name || item.name,
          slug: item.slug,
          category: detectedCat,
          genres: Array.isArray(item.category)
            ? item.category.map((c: any) => c.name)
            : ['Hành Động', 'Hoạt Hình'],
          posterUrl: formatImageUrl(item.poster_url || item.thumb_url),
          backdropUrl: formatImageUrl(item.thumb_url || item.poster_url),
          rating: item.tmdb?.vote_average ? Number(item.tmdb.vote_average.toFixed(1)) : 8.5,
          ratingCount: item.tmdb?.vote_count || 0,
          releaseYear: item.year || 2024,
          status: isFull ? 'completed' : 'ongoing',
          totalEpisodes: totalEp,
          currentEpisode: currentEp > 0 ? currentEp : 1,
          views: calculatedViews,
          updatedAt: modifiedTimeStr,
          overview: `${item.name} (${item.origin_name}). Bản chiếu chất lượng cao chuẩn ${item.quality || '4K/FHD'} ${item.lang || 'Vietsub'}.`,
          director: 'Đang cập nhật',
          studio: detectedCat === 'hh3d' ? 'Tencent Video / Bilibili' : 'MAPPA / ufotable',
          trailerUrl: '',
          episodes: [],
        };
      });

      // Sắp xếp phim chuẩn xác theo tab đã chọn
      if (sortBy === 'completed') {
        const completedOnly = mappedMovies.filter((m) => m.status === 'completed');
        if (completedOnly.length > 0) {
          mappedMovies = completedOnly;
        }
      } else if (sortBy === 'latest') {
        // Chỉ lấy phim đang chiếu (ongoing) cho danh sách "Mới Cập Nhật"
        // Loại bỏ hoàn toàn phim đã hoàn tất (completed/Full) để tránh phần cũ
        // bị kéo lên khi API cập nhật metadata theo phần mới cùng series
        const ongoingMovies = mappedMovies.filter((m) => m.status === 'ongoing');
        const completedMovies = mappedMovies.filter((m) => m.status !== 'ongoing');

        const sortByTime = (a: Movie, b: Movie) => {
          const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
          const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
          if (timeB !== timeA) return timeB - timeA;
          const yearDiff = (b.releaseYear || 0) - (a.releaseYear || 0);
          if (yearDiff !== 0) return yearDiff;
          return (b.views || 0) - (a.views || 0);
        };

        ongoingMovies.sort(sortByTime);
        completedMovies.sort(sortByTime);

        // Ưu tiên ongoing, chỉ dùng completed để lấp nếu không đủ limit
        mappedMovies = [...ongoingMovies, ...completedMovies];
      } else if (sortBy === 'top_rated') {
        mappedMovies.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      } else if (sortBy === 'views') {
        mappedMovies.sort((a, b) => (b.views || 0) - (a.views || 0));
      } else if (sortBy === 'popular') {
        mappedMovies.sort((a, b) => calculateHeroHotScore(b) - calculateHeroHotScore(a));
      }

      const seenSlugs = new Set<string>();
      const uniqueMappedMovies = mappedMovies.filter((m) => {
        if (!m.slug || seenSlugs.has(m.slug)) return false;
        seenSlugs.add(m.slug);
        return true;
      });

      return {
        movies: uniqueMappedMovies,
        totalPages,
        totalItems: totalItems || uniqueMappedMovies.length,
      };
    } catch (error) {
      console.warn('API fetch failed, falling back to local dataset:', error);
      const local = getMoviesByCategory(category);
      return {
        movies: local,
        totalPages: 1,
        totalItems: local.length,
      };
    }
  }, 900);
}

const SLUG_ALIASES: Record<string, string> = {
  'dau-la-dai-luc-2': 'dau-la-dai-luc-2-tuyet-the-duong-mon',
  'solo-leveling': 'thang-cap-mot-minh-phan-2',
  'one-piece-egghead': 'dao-hai-tac',
  'one-piece': 'dao-hai-tac',
  'jujutsu-kaisen-season-2': 'chu-thuat-hoi-chien-phan-2',
  'jujutsu-kaisen': 'chu-thuat-hoi-chien-phan-2',
  'sousou-no-frieren': 'frieren-phap-su-tien-tang-phan-1',
  'kimetsu-no-yaiba-hashira-training': 'thanh-guom-diet-quy-phan-4-lang-tho-ren',
  'tensura-season-3': 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-4',
  'bleach-thousand-year-blood-war': 'bleach-huyet-chien-ngan-nam-kiep-nan',
  'mushoku-tensei-season-2': 'that-nghiep-chuyen-sinh-phan-2',
  'that-nghiep-chuyen-sinh': 'that-nghiep-chuyen-sinh-phan-2',
  'chainsaw-man': 'tho-san-quy-2022',
  'dandadan': 'dan-da-dan-phan-1',
  'tram-than-pham-tran-than-minh': 'tram-than-pham-tran-than-vuc-phan-2',
  'dai-chua-te': 'dai-chua-te-3d',
  'kiem-lai': 'kiem-lai-phan-2',
  'spy-x-family': 'gia-dinh-diep-vien-phan-2',
  'blue-lock': 'tien-dao-so-1-phan-2',
};

/**
 * Fetch detailed movie with all episodes and real m3u8 HLS streams
 */
export async function fetchRealMovieDetail(slug: string): Promise<Movie | null> {
  const targetSlug = SLUG_ALIASES[slug] || slug;
  const cacheKey = `movie_detail_v5:${targetSlug}`;

  return cacheOrFetch(cacheKey, async () => {
    const localMovie = getMovieBySlug(targetSlug) || getMovieBySlug(slug);

    try {
      // 1. Fetch song song từ cả PhimAPI (KKPhim) và OPhim để tổng hợp đầy đủ các server phát khác nhau
      const [phimApiRes, ophimRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/phim/${targetSlug}`, {
          next: { revalidate: 60 },
          signal: AbortSignal.timeout(5000),
        }).then(r => r.ok ? r.json() : null),
        fetch(`https://ophim1.com/phim/${targetSlug}`, {
          next: { revalidate: 60 },
          signal: AbortSignal.timeout(5000),
        }).then(r => r.ok ? r.json() : null),
      ]);

      const data = phimApiRes.status === 'fulfilled' ? phimApiRes.value : null;
      const ophimData = ophimRes.status === 'fulfilled' ? ophimRes.value : null;

      const movieData = data?.movie || ophimData?.movie;
      if (!movieData) return localMovie || null;

      // Gom danh sách server từ CẢ 2 NGUỒN ĐỘC LẬP (KKPhim + OPhim)
      const episodesGroup: ApiEpisodeItem[] = [];
      if (data?.episodes && Array.isArray(data.episodes)) {
        episodesGroup.push(...data.episodes);
      }
      if (ophimData?.episodes && Array.isArray(ophimData.episodes)) {
        ophimData.episodes.forEach((opServer: any) => {
          episodesGroup.push({
            server_name: opServer.server_name || 'Server Dự Phòng',
            server_data: opServer.server_data || [],
          });
        });
      }

      const detectedCat = detectCategory(
        movieData.name,
        movieData.origin_name,
        movieData.category || [],
        movieData.country || []
      );

      const formattedEpisodes: Episode[] = [];

      episodesGroup.forEach((server, sIdx) => {
        const serverName = server.server_name || 'Vietsub';
        const sNameLower = serverName.toLowerCase();
        const isThuyetMinh = sNameLower.includes('thuyết minh') || sNameLower.includes('thuyet minh');
        const isLongTieng = sNameLower.includes('lồng tiếng') || sNameLower.includes('long tieng');
        const audioMode: 'thuyet-minh' | 'long-tieng' | 'vietsub' = isThuyetMinh
          ? 'thuyet-minh'
          : isLongTieng
          ? 'long-tieng'
          : 'vietsub';

        server.server_data?.forEach((ep, epIdx) => {
          // Parse chuẩn xác số tập, hỗ trợ cả số thập phân như 1004.5, 1030.1
          let epNum = epIdx + 1;
          const match = String(ep.name || '').match(/(\d+(?:\.\d+)?)/);
          if (match) {
            const parsed = parseFloat(match[1]);
            if (!isNaN(parsed) && parsed > 0) {
              epNum = parsed;
            }
          }
          
          let existing = formattedEpisodes.find((e) => e.episodeNumber === epNum);
          
          // Phát hiện độ phân giải thực tế của tập phim từ dữ liệu gốc API
          const qualityStr = `${movieData.quality || ''} ${movieData.name || ''} ${ep.filename || ''} ${server.server_name || ''}`.toUpperCase();
          let realQuality: '4K' | '1080p' | '720p' | 'Auto' = '1080p';
          if (qualityStr.includes('4K') || qualityStr.includes('UHD') || qualityStr.includes('2160')) {
            realQuality = '4K';
          } else if (qualityStr.includes('720') || (qualityStr.includes('HD') && !qualityStr.includes('FHD') && !qualityStr.includes('FULL HD'))) {
            realQuality = '720p';
          } else if (qualityStr.includes('1080') || qualityStr.includes('FHD') || qualityStr.includes('FULL HD')) {
            realQuality = '1080p';
          }

          let cleanServerLabel = '';
          const qUpper = realQuality.toUpperCase();
          const vNum = sIdx + 1;
          if (isThuyetMinh) {
            cleanServerLabel = `TM ${qUpper} V${vNum}`;
          } else if (isLongTieng) {
            cleanServerLabel = `LT ${qUpper} V${vNum}`;
          } else {
            cleanServerLabel = `${qUpper} V${vNum}`;
          }

          const prefix = audioMode === 'thuyet-minh' ? 'tm' : audioMode === 'long-tieng' ? 'lt' : 'vs';
          const sourcesList: EpisodeSource[] = [];

          // 1. Luồng chính HLS (nếu API có link_m3u8)
          if (ep.link_m3u8) {
            sourcesList.push({
              serverId: `${prefix}-${sIdx}-hls`,
              serverName: cleanServerLabel,
              type: 'hls',
              quality: realQuality,
              streamUrl: ep.link_m3u8,
              isVip: true,
              audioMode: audioMode,
            });
          }

          // 2. Luồng dự phòng Embed (nếu API có link_embed khác link_m3u8)
          if (ep.link_embed && ep.link_embed !== ep.link_m3u8) {
            sourcesList.push({
              serverId: `${prefix}-${sIdx}-embed`,
              serverName: `${cleanServerLabel} (Dự Phòng)`,
              type: 'hls',
              quality: realQuality,
              streamUrl: ep.link_embed,
              audioMode: audioMode,
            });
          }

          // Fallback an toàn nếu cả 2 link rỗng
          if (sourcesList.length === 0) {
            const fallbackUrl = ep.link_m3u8 || ep.link_embed || '';
            sourcesList.push({
              serverId: `${prefix}-${sIdx}-default`,
              serverName: cleanServerLabel,
              type: 'hls',
              quality: realQuality,
              streamUrl: fallbackUrl,
              audioMode: audioMode,
            });
          }

          const primaryUrl = sourcesList[0]?.streamUrl || ep.link_m3u8 || ep.link_embed;

          if (!existing) {
            formattedEpisodes.push({
              id: `${slug}-ep-${epNum}`,
              episodeNumber: epNum,
              title: `Tập ${epNum}: ${movieData.name}`,
              slug: `tap-${epNum}`,
              videoUrl: primaryUrl,
              durationSeconds: 1380,
              thumbnailUrl: formatImageUrl(movieData.poster_url || movieData.thumb_url),
              sources: sourcesList,
              skipIntroSeconds: (ep as any).skip_intro ? Number((ep as any).skip_intro) : ((ep as any).skipIntroSeconds ? Number((ep as any).skipIntroSeconds) : undefined),
              skipOutroSeconds: (ep as any).skip_outro ? Number((ep as any).skip_outro) : ((ep as any).skipOutroSeconds ? Number((ep as any).skipOutroSeconds) : undefined),
              hasThuyetMinh: isThuyetMinh,
              hasVietsub: !isThuyetMinh && !isLongTieng,
              hasLongTieng: isLongTieng,
            });
          } else {
            existing.sources.push(...sourcesList);
            if (isThuyetMinh) existing.hasThuyetMinh = true;
            if (isLongTieng) existing.hasLongTieng = true;
            if (!isThuyetMinh && !isLongTieng) existing.hasVietsub = true;
          }
        });
      });

      formattedEpisodes.sort((a, b) => a.episodeNumber - b.episodeNumber);

      // Chuẩn hóa nguồn phát: giữ TỐI ĐA 2 nguồn mỗi loại bản dịch (V1=KKPhim, V2=OPhim)
      // để user có thể chuyển sang nguồn tốt hơn khi cần
      formattedEpisodes.forEach((ep) => {
        const audioMap: Record<string, EpisodeSource[]> = {};

        ep.sources.forEach((src) => {
          if (!src.streamUrl) return;
          const mode = src.audioMode || 'vietsub';
          if (!audioMap[mode]) audioMap[mode] = [];
          // Ưu tiên m3u8 trực tiếp lên trước embed
          if (src.streamUrl.includes('.m3u8')) {
            audioMap[mode].unshift(src);
          } else {
            audioMap[mode].push(src);
          }
        });

        // Mỗi audioMode giữ tối đa 2 sources tốt nhất (V1 và V2)
        const finalSources: EpisodeSource[] = [];
        const modeOrder = ['vietsub', 'thuyet-minh', 'long-tieng'];

        modeOrder.forEach((mode) => {
          const srcs = audioMap[mode];
          if (!srcs || srcs.length === 0) return;

          const modeLabel = mode === 'thuyet-minh' ? 'Thuyết Minh' : mode === 'long-tieng' ? 'Lồng Tiếng' : 'Vietsub';

          // V1: nguồn đầu tiên (thường là KKPhim)
          const v1 = srcs[0];
          finalSources.push({
            ...v1,
            serverId: `${mode}-v1`,
            serverName: `${modeLabel} (${v1.quality || '1080p'})`,
          });

          // V2: nguồn thứ hai nếu URL khác (thường là OPhim)
          const v2 = srcs.find((s, i) => i > 0 && s.streamUrl !== v1.streamUrl);
          if (v2) {
            finalSources.push({
              ...v2,
              serverId: `${mode}-v2`,
              serverName: `${modeLabel} V2 (${v2.quality || '1080p'})`,
            });
          }
        });

        ep.sources = finalSources.length > 0 ? finalSources : ep.sources;

        // Cập nhật videoUrl mặc định
        if (ep.sources.length > 0) {
          ep.videoUrl = ep.sources[0].streamUrl;
        }
      });

      const isMovie = Boolean(
        movieData.type === 'single' ||
        movieData.chieurap === true ||
        String(movieData.episode_total || '').replace(/\D/g, '') === '1' ||
        movieData.slug.includes('the-movie') ||
        movieData.slug.includes('-movie') ||
        movieData.name.toLowerCase().includes('the movie') ||
        movieData.name.toLowerCase().includes('movie:') ||
        (formattedEpisodes.length === 1 && (movieData.episode_current || '').toLowerCase().includes('full'))
      );

      const rawTime = (movieData.time || '').trim();
      let calculatedDuration = rawTime;
      if (!calculatedDuration) {
        calculatedDuration = isMovie ? '90 - 120 phút' : '20 - 25 phút/tập';
      } else if (isMovie && (calculatedDuration.includes('/tập') || calculatedDuration.includes('/tap') || calculatedDuration.includes('p/tập'))) {
        calculatedDuration = calculatedDuration.replace(/\/tập/i, '').replace(/\/tap/i, '').replace(/p\/tập/i, ' phút').trim();
      }

      const parsedTotal = parseInt(String(movieData.episode_total || '').replace(/\D/g, '') || '0', 10);
      const parsedCurrent = formattedEpisodes.length > 0
        ? formattedEpisodes[formattedEpisodes.length - 1].episodeNumber
        : (parseFloat(String(movieData.episode_current || '').match(/(\d+(?:\.\d+)?)/)?.[1] || '0') || 1);

      const hasAnyThuyetMinh = formattedEpisodes.some((e) => e.hasThuyetMinh);
      const hasAnyVietsub = formattedEpisodes.some((e) => e.hasVietsub);
      const hasAnyLongTieng = formattedEpisodes.some((e) => e.hasLongTieng);

      return {
        id: movieData._id || `api-${movieData.slug}`,
        title: normalizeMovieTitle(movieData.slug, movieData.name),
        originalTitle: movieData.origin_name || movieData.name,
        slug: movieData.slug,
        category: detectedCat,
        type: isMovie ? 'single' : 'series',
        genres: Array.isArray(movieData.category)
          ? movieData.category.map((c: any) => c.name || c)
          : ['Hành Động', 'Hoạt Hình 3D'],
        posterUrl: formatImageUrl(movieData.poster_url || movieData.thumb_url),
        backdropUrl: formatImageUrl(movieData.thumb_url || movieData.poster_url),
        rating: movieData.tmdb?.vote_average ? Number(movieData.tmdb.vote_average.toFixed(1)) : 0,
        ratingCount: movieData.tmdb?.vote_count || 0,
        releaseYear: movieData.year || 2024,
        durationPerEp: calculatedDuration,
        status: movieData.status === 'completed' || movieData.episode_current?.toLowerCase().includes('full') ? 'completed' : 'ongoing',
        totalEpisodes: parsedTotal > 0 ? parsedTotal : (isMovie ? 1 : (formattedEpisodes.length || 24)),
        currentEpisode: parsedCurrent > 0 ? parsedCurrent : formattedEpisodes.length || 1,
        views: typeof movieData.view === 'number' ? movieData.view : 0,
        overview: cleanHtml(movieData.content) || `${movieData.name} - Xem phim hoạt hình và anime chất lượng cao trên Filmove.`,
        director: movieData.director?.join(', ') || 'Đang cập nhật',
        studio: detectedCat === 'hh3d' ? 'Tencent Video / Bilibili / Xuanji' : 'ufotable / MAPPA / Toei Animation',
        trailerUrl: formattedEpisodes[0]?.videoUrl || '',
        seasons: getSeasonsForMovie(movieData.slug, movieData.name),
        hasThuyetMinh: hasAnyThuyetMinh,
        hasVietsub: hasAnyVietsub,
        hasLongTieng: hasAnyLongTieng,
        episodes: formattedEpisodes.length > 0 ? formattedEpisodes : (localMovie?.episodes || []),
      };
    } catch (error) {
      console.warn(`Fetch detail for ${slug} failed, returning local:`, error);
      return localMovie || null;
    }
  }, 60);
}

/**
 * Search movies from API với Cache
 */
export async function searchRealMovies(keyword: string): Promise<Movie[]> {
  const cleanKey = keyword.trim().toLowerCase();
  if (!cleanKey) return [];

  // Chuẩn hóa từ khóa tìm kiếm phổ biến (Kamen Rider, Tokusatsu...)
  let searchKeyword = keyword.trim();
  if (cleanKey.includes('kamenraider') || cleanKey.includes('kamenrider')) {
    searchKeyword = 'kamen rider';
  }

  const cacheKey = `search:${cleanKey}`;

  return cacheOrFetch(cacheKey, async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/v1/api/tim-kiem?keyword=${encodeURIComponent(searchKeyword)}&limit=24`, {
        next: { revalidate: 300 },
      });

      if (!res.ok) throw new Error('Search failed');

      const data = await res.json();
      const rawItems: ApiMovieItem[] = data?.data?.items || [];

      // Lọc: Giữ lại Hoạt Hình, Anime, HH3D và Tokusatsu / Kamen Rider / Siêu nhân
      const items = rawItems.filter((item: any) => {
        const typeStr = (item.type || '').toLowerCase();
        const catNames = Array.isArray(item.category)
          ? item.category.map((c: any) => (c.name || c.slug || '').toLowerCase())
          : [];
        const isAnimationType = typeStr === 'hoathinh' || typeStr === 'hoat-hinh';
        const hasAnimationGenre = catNames.some((c: string) =>
          c.includes('hoạt hình') || c.includes('hoat-hinh') || c.includes('anime') || c.includes('donghua')
        );
        const nameLower = `${item.name || ''} ${item.origin_name || ''} ${item.slug || ''}`.toLowerCase();
        
        const hasFranchiseOrAnimeKeywords =
          nameLower.includes('titan') ||
          nameLower.includes('attack on titan') ||
          nameLower.includes('người khổng lồ') ||
          nameLower.includes('nguoi khong lo') ||
          nameLower.includes('shingeki') ||
          nameLower.includes('eren') ||
          nameLower.includes('naruto') ||
          nameLower.includes('boruto') ||
          nameLower.includes('one piece') ||
          nameLower.includes('đảo hải tặc') ||
          nameLower.includes('vua hải tặc') ||
          nameLower.includes('dragon ball') ||
          nameLower.includes('bảy viên ngọc rồng') ||
          nameLower.includes('doraemon') ||
          nameLower.includes('conan') ||
          nameLower.includes('thám tử lừng danh') ||
          nameLower.includes('bleach') ||
          nameLower.includes('gintama') ||
          nameLower.includes('fairy tail') ||
          nameLower.includes('hunter x hunter') ||
          nameLower.includes('black clover') ||
          nameLower.includes('jujutsu') ||
          nameLower.includes('chú thuật') ||
          nameLower.includes('kimetsu') ||
          nameLower.includes('thanh gươm diệt quỷ') ||
          nameLower.includes('demon slayer') ||
          nameLower.includes('boku no hero') ||
          nameLower.includes('my hero academia') ||
          nameLower.includes('death note') ||
          nameLower.includes('sword art online') ||
          nameLower.includes('sao') ||
          nameLower.includes('tokyo ghoul') ||
          nameLower.includes('chainsaw man') ||
          nameLower.includes('spy x family') ||
          nameLower.includes('frieren') ||
          nameLower.includes('blue lock') ||
          nameLower.includes('solo leveling') ||
          nameLower.includes('thăng cấp') ||
          nameLower.includes('mushoku') ||
          nameLower.includes('thất nghiệp') ||
          nameLower.includes('slime') ||
          nameLower.includes('overlord') ||
          nameLower.includes('rezero') ||
          nameLower.includes('dr. stone') ||
          nameLower.includes('tiến sĩ đá') ||
          nameLower.includes('dandadan') ||
          nameLower.includes('kaiju') ||
          nameLower.includes('wind breaker') ||
          nameLower.includes('oshi no ko') ||
          nameLower.includes('ghibli') ||
          nameLower.includes('totoro') ||
          nameLower.includes('spirited away') ||
          nameLower.includes('suzume') ||
          nameLower.includes('your name') ||
          nameLower.includes('pokemon') ||
          nameLower.includes('digimon') ||
          nameLower.includes('yugioh') ||
          nameLower.includes('inuyasha') ||
          nameLower.includes('haikyuu') ||
          nameLower.includes('tu tiên') ||
          nameLower.includes('đấu phá') ||
          nameLower.includes('tiên nghịch') ||
          nameLower.includes('thế giới hoàn mỹ') ||
          nameLower.includes('vạn giới') ||
          nameLower.includes('thần ấn') ||
          nameLower.includes('mục thần') ||
          nameLower.includes('nhất niệm') ||
          nameLower.includes('trạch nhật') ||
          nameLower.includes('phàm nhân') ||
          nameLower.includes('đấu la') ||
          nameLower.includes('thôn phệ') ||
          nameLower.includes('già thiên') ||
          nameLower.includes('kiếm lai') ||
          nameLower.includes('vũ động') ||
          nameLower.includes('kamen rider') ||
          nameLower.includes('kamen') ||
          nameLower.includes('hiệp sĩ mặt nạ') ||
          nameLower.includes('hiep si mat na') ||
          nameLower.includes('siêu nhân') ||
          nameLower.includes('sieu nhan') ||
          nameLower.includes('ultraman') ||
          nameLower.includes('sentai') ||
          nameLower.includes('tokusatsu');

        return isAnimationType || hasAnimationGenre || hasFranchiseOrAnimeKeywords;
      });

      return items.map((item) => {
        const categories = typeof item.category === 'object' ? item.category : [];
        const countries = typeof item.country === 'object' ? item.country : [];
        const detectedCat = detectCategory(
          item.name,
          item.origin_name,
          Array.isArray(categories) ? categories : [],
          Array.isArray(countries) ? countries : []
        );

        const epCurrentStr = item.episode_current || '';
        const epNums = epCurrentStr.match(/\d+/g);
        const currentEp = epNums ? parseInt(epNums[epNums.length - 1], 10) : 0;

        return {
          id: item._id || `api-${item.slug}`,
          title: normalizeMovieTitle(item.slug, item.name),
          originalTitle: item.origin_name || item.name,
          slug: item.slug,
          category: detectedCat,
          genres: Array.isArray(categories) && categories.length > 0
            ? categories.map((c: any) => c.name)
            : ['Hoạt Hình'],
          posterUrl: formatImageUrl(item.poster_url || item.thumb_url),
          backdropUrl: formatImageUrl(item.thumb_url || item.poster_url),
          rating: item.tmdb?.vote_average ? Number(item.tmdb.vote_average.toFixed(1)) : 8.5,
          ratingCount: item.tmdb?.vote_count || 100,
          releaseYear: item.year || 2024,
          status: epCurrentStr.toLowerCase().includes('full') || epCurrentStr.includes('hoàn') ? 'completed' : 'ongoing',
          totalEpisodes: 0,
          currentEpisode: currentEp,
          views: typeof item.view === 'number' ? item.view : 0,
          overview: item.name,
          director: 'Đang cập nhật',
          studio: detectedCat === 'hh3d' ? 'Tencent Video / Bilibili' : 'MAPPA / ufotable',
          trailerUrl: '',
          episodes: [],
        };
      });
    } catch (error) {
      console.warn('Real search error, fallback local:', error);
      return MOVIES_DATABASE.filter((m) =>
        m.title.toLowerCase().includes(keyword.toLowerCase()) ||
        m.originalTitle.toLowerCase().includes(keyword.toLowerCase())
      );
    }
  }, 600);
}
