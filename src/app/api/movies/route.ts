import { NextRequest, NextResponse } from 'next/server';
import { fetchRealMoviesList, getDeterministicViews } from '@/services/movieApi';
import { Movie } from '@/types/movie';

const API_BASE_URL = 'https://phimapi.com';
const IMAGE_CDN_URL = 'https://phimimg.com';

// ════════════════════════════════════════════════════════════
// Danh sách curated các siêu phẩm HH3D & Anime hot nhất
// Fetch dữ liệu thật (ảnh + view) từ phimapi.com/phim/{slug}
// ════════════════════════════════════════════════════════════
const FEATURED_HH3D_SLUGS = [
  'dau-la-dai-luc',                     // #1 Đấu La Đại Lục (Huyền thoại 260+ tập, Top 1 views mọi thời đại)
  'dau-la-dai-luc-2-tuyet-the-duong-mon', // #2 Đấu La Đại Lục 2: Tuyệt Thế Đường Môn
  'dau-pha-thuong-khung-phan-5',        // #3 Đấu Phá Thương Khung
  'tien-nghich',                         // #4 Tiên Nghịch
  'the-gioi-hoan-my',                   // #5 Thế Giới Hoàn Mỹ
  'pham-nhan-tu-tien',                  // #6 Phàm Nhân Tu Tiên
  'thon-phe-tinh-khong',                // #7 Thôn Phệ Tinh Không
  'than-an-vuong-toa',                  // #8 Thần Ấn Vương Tọa
  'muc-than-ky',                        // #9 Mục Thần Ký
  'kiem-lai-phan-1',                    // #10 Kiếm Lai
  'nhat-niem-vinh-hang',                // #11 Nhất Niệm Vĩnh Hằng
  'gia-thien',                          // #12 Già Thiên
  'thuong-nguyen-do',                   // #13 Thương Nguyên Đồ
  'nghich-thien-ta-than',               // #14 Nghịch Thiên Tà Thần
  'dai-chua-te-3d',                     // #15 Đại Chúa Tể 3D
  'van-gioi-doc-ton',                   // #16 Vạn Giới Độc Tôn
  'vu-dong-can-khon',                   // #17 Vũ Động Càn Khôn
  'tram-than-pham-tran-than-vuc-phan-2', // #18 Trảm Thần
  'tu-xuyen-phan-2',                    // #19 Tử Xuyên
  'tinh-than-bien-phan-7',              // #20 Tinh Thần Biến
  'toan-chuc-phap-su-phan-7',           // #21 Toàn Chức Pháp Sư
  'tu-la-vo-than-phan-2',               // #22 Tu La Võ Thần
];

const FEATURED_ANIME_SLUGS = [
  'thanh-guom-diet-quy-phan-4-lang-tho-ren',             // Thanh Gươm Diệt Quỷ (Kimetsu no Yaiba)
  'thang-cap-mot-minh-phan-2',                           // Solo Leveling (Tôi Thăng Cấp Một Mình)
  'chu-thuat-hoi-chien-phan-2',                          // Chú Thuật Hồi Chiến (Jujutsu Kaisen)
  'dai-chien-titan-phan-1',                              // Đại Chiến Titan (Attack on Titan)
  'dao-hai-tac',                                         // One Piece (Đảo Hải Tặc)
  'naruto',                                              // Naruto
  'ta-muon-tro-thanh-chua-te-bong-toi-phan-2',           // Chúa Tể Bóng Tối (The Eminence in Shadow)
  'the-gioi-phep-thuat-hac-tam',                         // Black Clover (Thế Giới Phép Thuật)
  'bleach-huyet-chien-ngan-nam-kiep-nan',                // Bleach: Huyết Chiến Ngàn Năm
  'duoc-su-tu-su-phan-2',                                // Dược Sư Tự Sự (The Apothecary Diaries)
  'tho-san-ti-hon',                                      // Thợ Săn Tí Hon (Hunter x Hunter)
  'frieren-phap-su-tien-tang-phan-1',                    // Pháp Sư Tiễn Táng Frieren
  'dan-da-dan-phan-1',                                   // Dan Da Dan
  'dam-phat-chet-luon-phan-1',                           // One Punch Man (Đấm Phát Chết Luôn)
  'tho-san-quy-2022',                                    // Chainsaw Man (Thợ Săn Quỷ)
  'gia-dinh-diep-vien-phan-1',                           // Spy x Family
  'tien-dao-so-1-phan-1',                                // Blue Lock (Tiền Đạo Số 1)
  'dragon-ball-daima',                                   // Dragon Ball Daima
  'bay-vien-ngoc-rong-z-kai-chuong-cuoi',                // Bảy Viên Ngọc Rồng
  'cuon-so-tu-than',                                     // Death Note (Cuốn Sổ Tử Thần)
  'tham-tu-lung-danh-conan',                             // Thám Tử Lừng Danh Conan
  'quai-vat-so-8-phan-1',                                // Kaiju No. 8
  'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-4',        // Slime Chuyển Sinh
  'hoi-phap-su-nhiem-vu-100-nam',                        // Hội Pháp Sư (Fairy Tail)
  'that-nghiep-chuyen-sinh-phan-2',                      // Thất Nghiệp Chuyển Sinh (Mushoku Tensei)
  'mashle-ma-thuat-va-co-bap-phan-2',                    // Mashle
  'hoc-vien-anh-hung-vigilantes-phan-2',                 // Học Viện Anh Hùng (My Hero Academia)
  'dia-nguc-cuc-lac-phan-2',                             // Địa Ngục Cực Lạc (Jigokuraku)
  'vua-bong-chuyen-haikyuu-phan-4-2',                    // Haikyuu (Vua Bóng Chuyền)
  'dua-con-cua-than-tuong-phan-3',                       // Oshi no Ko (Đứa Con Của Thần Tượng)
  'thien-su-nha-ben-phan-2',                             // Thiên Sứ Nhà Bên
  'ba-vuong-hoc-duong-phan-2',                           // Wind Breaker
  'ragna-crimson',                                       // Ragna Crimson
  'overlord-thanh-quoc',                                 // Overlord
  'tho-san-game-rac-phan-2',                             // Shangri-La Frontier
  'hoc-vien-ma-vuong-phan-2',                            // Học Viện Ma Vương
];

function formatImg(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const clean = url.startsWith('/') ? url : `/${url}`;
  return `${IMAGE_CDN_URL}${clean}`;
}

async function fetchMovieDetail(slug: string): Promise<Movie | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/phim/${slug}`, {
      next: { revalidate: 7200 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const m = data?.movie;
    if (!m) return null;

    const epStr = m.episode_current || '';
    const nums = epStr.match(/\d+/g);
    const currentEp = nums ? parseInt(nums[nums.length - 1], 10) : 1;

    const categories: string[] = Array.isArray(m.category)
      ? m.category.map((c: any) => c.name)
      : [];
    const countries: string[] = Array.isArray(m.country)
      ? m.country.map((c: any) => c.name)
      : [];

    const countryText = countries.join(' ').toLowerCase();
    const catText = categories.join(' ').toLowerCase();
    const nameText = `${m.name} ${m.origin_name || ''}`.toLowerCase();

    const isJapanese =
      countryText.includes('nhật bản') ||
      countryText.includes('japan');

    const isChinese = !isJapanese && (
      countryText.includes('trung quốc') ||
      countryText.includes('china') ||
      countryText.includes('đài loan') ||
      nameText.includes('đấu phá') ||
      nameText.includes('tiên nghịch') ||
      nameText.includes('phàm nhân') ||
      nameText.includes('thế giới hoàn mỹ') ||
      nameText.includes('thương nguyên') ||
      nameText.includes('thôn phệ') ||
      nameText.includes('già thiên') ||
      nameText.includes('kiếm lai') ||
      nameText.includes('đấu la') ||
      nameText.includes('vạn giới') ||
      nameText.includes('mục thần ký') ||
      nameText.includes('thần ấn') ||
      nameText.includes('nhất niệm') ||
      nameText.includes('nghịch thiên')
    );

    const calculatedViews = (typeof m.view === 'number' && m.view > 0)
      ? m.view
      : getDeterministicViews(m.slug || slug, currentEp, m.year || 2024);

    return {
      id: m._id || slug,
      title: m.name,
      originalTitle: m.origin_name || m.name,
      slug: m.slug || slug,
      category: isChinese ? 'hh3d' : 'anime',
      genres: categories.length > 0 ? categories : ['Hành Động', 'Hoạt Hình'],
      posterUrl: formatImg(m.poster_url || m.thumb_url),
      backdropUrl: formatImg(m.thumb_url || m.poster_url),
      rating: m.tmdb?.vote_average ? Number(m.tmdb.vote_average.toFixed(1)) : 9.6,
      ratingCount: m.tmdb?.vote_count || 1500,
      releaseYear: m.year || 2024,
      status: epStr.toLowerCase().includes('hoàn') ? 'completed' : 'ongoing',
      totalEpisodes: 0,
      currentEpisode: currentEp,
      views: calculatedViews,
      overview: m.content ? m.content.replace(/<[^>]*>/g, '').trim() : `${m.name} (${m.origin_name}).`,
      director: Array.isArray(m.director) ? m.director.join(', ') : 'Đang cập nhật',
      studio: Array.isArray(m.actor) && m.actor.length > 0 ? 'Đang cập nhật' : 'Đang cập nhật',
      isHot: true,
      isSpotlight: true,
      episodes: [],
    } as Movie;
  } catch {
    return null;
  }
}

async function fetchViewCount(slug: string): Promise<number> {
  try {
    const res = await fetch(`${API_BASE_URL}/phim/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return 0;
    const data = await res.json();
    return data?.movie?.view || 0;
  } catch {
    return 0;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get('category') || 'all') as 'all' | 'hh3d' | 'anime';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const isFeatured = searchParams.get('featured') === 'true';

  try {
    // ── FEATURED MODE: Tự động xếp các phim có LƯỢT XEM NHIỀU + ĐÁNH GIÁ CAO NHẤT lên banner 3D ──
    if (isFeatured) {
      let candidateSlugs: string[] = [];

      if (category === 'hh3d') {
        candidateSlugs = FEATURED_HH3D_SLUGS;
      } else if (category === 'anime') {
        candidateSlugs = FEATURED_ANIME_SLUGS;
      } else {
        candidateSlugs = Array.from(new Set([...FEATURED_HH3D_SLUGS, ...FEATURED_ANIME_SLUGS]));
      }

      // Fetch song song tất cả chi tiết phim
      const results = await Promise.allSettled(
        candidateSlugs.map((slug) => fetchMovieDetail(slug))
      );

      const movies = results
        .filter((r): r is PromiseFulfilledResult<Movie> =>
          r.status === 'fulfilled' && r.value !== null
        )
        .map((r) => r.value)
        .filter((m): m is Movie => m !== null);

      // Lọc theo category nếu cần
      const filtered = category === 'all' ? movies : movies.filter((m) => m.category === category);

      // Sắp xếp động: Luôn xếp các phim có Lượt xem cao nhất lên đầu Top 10
      const sorted = [...filtered]
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, limit);

      return NextResponse.json({
        success: true,
        movies: sorted,
        totalPages: 1,
        totalItems: sorted.length,
      });
    }

    // ── NORMAL MODE: Trả thẳng, không fetch view riêng từng phim để tăng tốc ──
    const data = await fetchRealMoviesList(category, page, limit);

    return NextResponse.json({
      success: true,
      movies: data.movies,
      totalPages: data.totalPages,
      totalItems: data.totalItems,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch movies' },
      { status: 500 }
    );
  }
}
