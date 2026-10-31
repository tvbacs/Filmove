import { MovieSeasonPart } from '@/types/movie';

export interface FranchiseGroup {
  id: string;
  name: string;
  keywords: string[];
  parts: MovieSeasonPart[];
}

export const FRANCHISE_GROUPS: FranchiseGroup[] = [
  // 1. Lúc Đó Tôi Đã Chuyển Sinh Thành Slime
  {
    id: 'franchise-slime',
    name: 'Chuyển Sinh Thành Slime',
    keywords: ['slime', 'tensei shitara slime', 'chuyen-sinh-thanh-slime', 'luc-do-toi-da-chuyen-sinh-thanh-slime'],
    parts: [
      { id: 'slime-s1', name: 'Phần 1', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-1', releaseYear: 2018 },
      { id: 'slime-s2', name: 'Phần 2', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-2', releaseYear: 2021 },
      { id: 'slime-s3', name: 'Phần 3', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-3', releaseYear: 2024 },
      { id: 'slime-s4', name: 'Phần 4', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-4', releaseYear: 2026 },
      { id: 'slime-movie', name: 'Movie: Nước Mắt Đại Dương', slug: 'luc-do-toi-chuyen-sinh-thanh-slime-nuoc-mat-dai-duong', releaseYear: 2024 },
    ],
  },

  // 2. Thất Nghiệp Chuyển Sinh (Mushoku Tensei)
  {
    id: 'franchise-mushoku-tensei',
    name: 'Thất Nghiệp Chuyển Sinh',
    keywords: ['that-nghiep-chuyen-sinh', 'that nghiep chuyen sinh', 'mushoku tensei', 'mushoku-tensei', 'rudeus'],
    parts: [
      { id: 'mushoku-s1', name: 'Phần 1', slug: 'that-nghiep-chuyen-sinh-phan-1', releaseYear: 2021 },
      { id: 'mushoku-s2', name: 'Phần 2', slug: 'that-nghiep-chuyen-sinh-phan-2', releaseYear: 2023 },
      { id: 'mushoku-s3', name: 'Phần 3', slug: 'that-nghiep-chuyen-sinh-phan-3', releaseYear: 2026 },
    ],
  },

  // 3. Nàng Búp Bê Thử Đồ Của Tôi Biết Yêu (My Dress-Up Darling)
  {
    id: 'franchise-bup-be',
    name: 'Nàng Búp Bê Thử Đồ Của Tôi Biết Yêu',
    keywords: ['nang-bup-be-thu-do-cua-toi-biet-yeu', 'bup be thu do', 'my dress-up darling', 'marin kitagawa', 'sono bisque doll'],
    parts: [
      { id: 'bup-be-s1', name: 'Phần 1', slug: 'nang-bup-be-thu-do-cua-toi-biet-yeu-phan-1', releaseYear: 2022 },
      { id: 'bup-be-s2', name: 'Phần 2', slug: 'nang-bup-be-thu-do-cua-toi-biet-yeu-phan-2', releaseYear: 2024 },
    ],
  },

  // 4. Ma Búp Bê Chucky (Chucky Series)
  {
    id: 'franchise-chucky',
    name: 'Ma Búp Bê Chucky',
    keywords: ['ma-bup-be-chucky', 'chucky', 'bup be chucky'],
    parts: [
      { id: 'chucky-s1', name: 'Phần 1', slug: 'ma-bup-be-chucky-phan-1', releaseYear: 2021 },
      { id: 'chucky-s2', name: 'Phần 2', slug: 'ma-bup-be-chucky-phan-2', releaseYear: 2022 },
      { id: 'chucky-s3', name: 'Phần 3', slug: 'ma-bup-be-chucky-phan-3', releaseYear: 2023 },
    ],
  },

  // 5. Thanh Gươm Diệt Quỷ (Kimetsu no Yaiba / Demon Slayer)
  {
    id: 'franchise-kny',
    name: 'Thanh Gươm Diệt Quỷ',
    keywords: ['kimetsu', 'thanh-guom-diet-quy', 'demon slayer', 'tanjiro'],
    parts: [
      { id: 'kny-s1', name: 'Mùa 1: Lập Chí', slug: 'thanh-guom-diet-quy-phan-1-kamado-tanjiro-lap-chi', releaseYear: 2019 },
      { id: 'kny-s2', name: 'Mùa 2: Chuyến Tàu Vô Tận', slug: 'thanh-guom-diet-quy-phan-2-chuyen-tau-vo-tan', releaseYear: 2020 },
      { id: 'kny-s3', name: 'Mùa 3: Kỹ Viện Trấn', slug: 'thanh-guom-diet-quy-phan-3-ky-vien-tran', releaseYear: 2021 },
      { id: 'kny-s4', name: 'Mùa 4: Làng Thợ Rèn', slug: 'thanh-guom-diet-quy-phan-4-lang-tho-ren', releaseYear: 2023 },
      { id: 'kny-s5', name: 'Mùa 5: Đại Trụ Huấn Luyện', slug: 'thanh-guom-diet-quy-phan-5-dai-tru-dac-huan', releaseYear: 2024 },
      { id: 'kny-movie', name: 'Movie: Vô Hạn Thành', slug: 'thanh-guom-diet-quy-vo-han-thanh', releaseYear: 2025 },
    ],
  },

  // 6. Chú Thuật Hồi Chiến (Jujutsu Kaisen)
  {
    id: 'franchise-jjk',
    name: 'Chú Thuật Hồi Chiến',
    keywords: ['jujutsu', 'chu-thuat-hoi-chien', 'jujutsu kaisen', 'gojo'],
    parts: [
      { id: 'jjk-s1', name: 'Mùa 1', slug: 'chu-thuat-hoi-chien-phan-1', releaseYear: 2020 },
      { id: 'jjk-m0', name: 'Movie 0: Chú Thuật Tokyo', slug: 'chu-thuat-hoi-chien-0-truong-chuyen-chu-thuat-tokyo', releaseYear: 2021 },
      { id: 'jjk-s2', name: 'Mùa 2: Biến Cố Shibuya', slug: 'chu-thuat-hoi-chien-phan-2', releaseYear: 2023 },
      { id: 'jjk-s3', name: 'Mùa 3', slug: 'chu-thuat-hoi-chien-phan-3', releaseYear: 2025 },
    ],
  },

  // 7. Tôi Thăng Cấp Một Mình (Solo Leveling)
  {
    id: 'franchise-solo',
    name: 'Tôi Thăng Cấp Một Mình',
    keywords: ['solo-leveling', 'solo leveling', 'thang-cap-mot-minh', 'sung jin woo'],
    parts: [
      { id: 'solo-s1', name: 'Mùa 1', slug: 'thang-cap-mot-minh', releaseYear: 2024 },
      { id: 'solo-s2', name: 'Mùa 2: Arise from Shadow', slug: 'thang-cap-mot-minh-phan-2', releaseYear: 2025 },
    ],
  },

  // 8. Đấu La Đại Lục (Soul Land)
  {
    id: 'franchise-dldl',
    name: 'Đấu La Đại Lục',
    keywords: ['dau-la-dai-luc', 'dau la dai luc', 'soul land', 'duong tam'],
    parts: [
      { id: 'dldl-1', name: 'Phần 1 (Tập 1 - 263)', slug: 'dau-la-dai-luc', releaseYear: 2018 },
      { id: 'dldl-movie', name: 'Movie: Nhiên Hồn Chiến', slug: 'dau-la-dai-luc-nhien-hon-chien', releaseYear: 2023 },
      { id: 'dldl-2', name: 'Phần 2: Tuyệt Thế Đường Môn', slug: 'dau-la-dai-luc-2-tuyet-the-duong-mon', releaseYear: 2023 },
    ],
  },

  // 9. Phàm Nhân Tu Tiên
  {
    id: 'franchise-pntt',
    name: 'Phàm Nhân Tu Tiên',
    keywords: ['pham-nhan-tu-tien', 'pham nhan tu tien', 'han lap'],
    parts: [
      { id: 'pntt-1', name: 'Phần 1', slug: 'pham-nhan-tu-tien-phan-1', releaseYear: 2020 },
      { id: 'pntt-2', name: 'Phần 2', slug: 'pham-nhan-tu-tien-phan-2', releaseYear: 2021 },
      { id: 'pntt-full', name: 'Niên Phiên', slug: 'pham-nhan-tu-tien', releaseYear: 2023 },
    ],
  },

  // 10. Thế Giới Hoàn Mỹ (Perfect World)
  {
    id: 'franchise-tghm',
    name: 'Thế Giới Hoàn Mỹ',
    keywords: ['the-gioi-hoan-my', 'the gioi hoan my', 'perfect world', 'thach hao'],
    parts: [
      { id: 'tghm-series', name: 'Bản Truyền Hình', slug: 'the-gioi-hoan-my', releaseYear: 2021 },
      { id: 'tghm-movie-1', name: 'Movie: Hoả Chi Hôi Tẫn', slug: 'the-gioi-hoan-my-hoa-chi-hoi-tan', releaseYear: 2024 },
      { id: 'tghm-movie-2', name: 'Movie: Cửu Kiếp Phần Thiên', slug: 'the-gioi-hoan-my-movie-cuu-kiep-phan-thien', releaseYear: 2024 },
    ],
  },

  // 11. Gia Đình Điệp Viên (Spy x Family)
  {
    id: 'franchise-spy-family',
    name: 'Gia Đình Điệp Viên',
    keywords: ['spy-x-family', 'spy x family', 'gia-dinh-diep-vien', 'anya forger'],
    parts: [
      { id: 'spy-s1', name: 'Mùa 1', slug: 'gia-dinh-diep-vien-phan-1', releaseYear: 2022 },
      { id: 'spy-movie', name: 'Movie: Mã Trắng', slug: 'gia-dinh-x-diep-vien-ma-trang', releaseYear: 2023 },
      { id: 'spy-s2', name: 'Mùa 2', slug: 'gia-dinh-diep-vien-phan-2', releaseYear: 2023 },
      { id: 'spy-s3', name: 'Mùa 3', slug: 'gia-dinh-diep-vien-phan-3', releaseYear: 2025 },
    ],
  },

  // 12. Tiền Đạo Số 1 (Blue Lock)
  {
    id: 'franchise-blue-lock',
    name: 'Tiền Đạo Số 1',
    keywords: ['blue-lock', 'blue lock', 'tien-dao-so-1', 'isagi'],
    parts: [
      { id: 'bl-s1', name: 'Phần 1', slug: 'tien-dao-so-1-phan-1', releaseYear: 2022 },
      { id: 'bl-s2', name: 'Phần 2: Đại Chiến U20', slug: 'tien-dao-so-1-phan-2', releaseYear: 2024 },
    ],
  },

  // 13. Tiến Sĩ Đá (Dr. Stone)
  {
    id: 'franchise-dr-stone',
    name: 'Tiến Sĩ Đá',
    keywords: ['dr-stone', 'dr stone', 'tien-si-da', 'senku'],
    parts: [
      { id: 'drs-s1', name: 'Phần 1', slug: 'tien-si-da-hoi-sinh-the-gioi-phan-1', releaseYear: 2019 },
      { id: 'drs-s2', name: 'Phần 2: Stone Wars', slug: 'tien-si-da-hoi-sinh-the-gioi-phan-2', releaseYear: 2021 },
      { id: 'drs-s3', name: 'Phần 3: New World', slug: 'tien-si-da-hoi-sinh-the-gioi-phan-3', releaseYear: 2023 },
      { id: 'drs-s4', name: 'Phần 4: Science Future', slug: 'tien-si-da-hoi-sinh-the-gioi-phan-4', releaseYear: 2025 },
    ],
  },

  // 14. Frieren: Pháp Sư Tiễn Táng
  {
    id: 'franchise-frieren',
    name: 'Frieren: Pháp Sư Tiễn Táng',
    keywords: ['frieren', 'phap su tien tang', 'sousou no frieren'],
    parts: [
      { id: 'frieren-s1', name: 'Mùa 1', slug: 'frieren-phap-su-tien-tang-phan-1', releaseYear: 2023 },
      { id: 'frieren-s2', name: 'Mùa 2', slug: 'frieren-phap-su-tien-tang-phan-2', releaseYear: 2026 },
    ],
  },

  // 15. Dan Da Dan
  {
    id: 'franchise-dandadan',
    name: 'Dan Da Dan',
    keywords: ['dan-da-dan', 'dandadan', 'okarun', 'momo'],
    parts: [
      { id: 'dandadan-s1', name: 'Mùa 1', slug: 'dan-da-dan-phan-1', releaseYear: 2024 },
      { id: 'dandadan-s2', name: 'Mùa 2', slug: 'dan-da-dan-phan-2', releaseYear: 2025 },
    ],
  },

  // 16. Overlord
  {
    id: 'franchise-overlord',
    name: 'Overlord',
    keywords: ['overlord', 'ainz ooal gown', 'momonga'],
    parts: [
      { id: 'overlord-m1', name: 'Vị Vua Bất Tử', slug: 'overlord-vi-vua-bat-tu', releaseYear: 2017 },
      { id: 'overlord-m2', name: 'Chiến Binh Bóng Tối', slug: 'overlord-chien-binh-bong-toi', releaseYear: 2017 },
      { id: 'overlord-m3', name: 'Thánh Quốc', slug: 'overlord-thanh-quoc', releaseYear: 2024 },
    ],
  },

  // 17. Đại Chiến Titan (Attack on Titan)
  {
    id: 'franchise-aot',
    name: 'Đại Chiến Titan',
    keywords: ['titan', 'attack-on-titan', 'attack on titan', 'dai-chien-titan', 'dai chien titan', 'dai-chien-nguoi-khong-lo', 'dai chien nguoi khong lo', 'nguoi khong lo', 'người khổng lồ', 'eren', 'shingeki no kyojin', 'shingeki'],
    parts: [
      { id: 'aot-s1', name: 'Phần 1', slug: 'dai-chien-nguoi-khong-lo-phan-1', releaseYear: 2013 },
      { id: 'aot-s2', name: 'Phần 2', slug: 'dai-chien-nguoi-khong-lo-phan-2', releaseYear: 2017 },
      { id: 'aot-s3', name: 'Phần 3', slug: 'dai-chien-nguoi-khong-lo-phan-3', releaseYear: 2018 },
      { id: 'aot-s4', name: 'Phần 4', slug: 'dai-chien-nguoi-khong-lo-phan-4', releaseYear: 2020 },
      { id: 'aot-s5', name: 'Phần 5', slug: 'dai-chien-nguoi-khong-lo-phan-5', releaseYear: 2022 },
      { id: 'aot-s6', name: 'Phần 6', slug: 'dai-chien-nguoi-khong-lo-phan-6', releaseYear: 2022 },
      { id: 'aot-final', name: 'Hồi Kết', slug: 'dai-chien-nguoi-khong-lo-lan-tan-cong-cuoi-cung-dai-chien-titan', releaseYear: 2024 },
      { id: 'aot-movie-crimson', name: 'Cung Tên Đỏ Thẫm', slug: 'dai-chien-titan-cung-ten-do-tham', releaseYear: 2014 },
      { id: 'aot-oad', name: 'OAD', slug: 'dai-chien-titan-oad', releaseYear: 2014 },
      { id: 'aot-guest', name: 'Vị Khách Bất Ngờ', slug: 'dai-chien-titan-vi-khach-bat-ngo', releaseYear: 2014 },
      { id: 'aot-live-1', name: 'Live Action 1', slug: 'dai-chien-titan-phan-1', releaseYear: 2015 },
      { id: 'aot-live-2', name: 'Live Action 2', slug: 'dai-chien-titan-phan-2', releaseYear: 2015 },
    ],
  },

  // 18. Tiên Nghịch (Renegade Immortal)
  // 18. Tiên Nghịch (Renegade Immortal)
  {
    id: 'franchise-tn',
    name: 'Tiên Nghịch',
    keywords: ['tien-nghich', 'tien nghich', 'vuong lam', 'renegade immortal', 'than lam chi chien', 'thi tien chi chien', 'tien-nghich-movie-thi-tien-chi-chien'],
    parts: [
      { id: 'tn-s1', name: 'Niên Phiên (Tập 1-160+)', slug: 'tien-nghich', releaseYear: 2023 },
      { id: 'tn-movie1', name: 'Movie 1: Thần Lâm Chi Chiến', slug: 'tien-nghich-than-lam-chi-chien', releaseYear: 2024 },
      { id: 'tn-movie2', name: 'Movie 2: Thí Tiên Chi Chiến', slug: 'tien-nghich-movie-thi-tien-chi-chien', releaseYear: 2026 },
    ],
  },

  // 19. Đấu Phá Thương Khung (Battle Through The Heavens)
  {
    id: 'franchise-dptk',
    name: 'Đấu Phá Thương Khung',
    keywords: ['dau-pha-thuong-khung', 'dau pha thuong khung', 'tieu viem', 'battle through the heavens', 'btth'],
    parts: [
      { id: 'dptk-s1', name: 'Phần 1', slug: 'dau-pha-thuong-khung-phan-1', releaseYear: 2017 },
      { id: 'dptk-s2', name: 'Phần 2', slug: 'dau-pha-thuong-khung-phan-2', releaseYear: 2018 },
      { id: 'dptk-s3', name: 'Phần 3', slug: 'dau-pha-thuong-khung-phan-3', releaseYear: 2019 },
      { id: 'dptk-s4', name: 'Phần 4', slug: 'dau-pha-thuong-khung-phan-4', releaseYear: 2021 },
      { id: 'dptk-special2', name: 'Ước Hẹn 3 Năm', slug: 'dau-pha-thuong-khung-uoc-hen-3-nam', releaseYear: 2021 },
      { id: 'dptk-s5', name: 'Niên Phiên (Phần 5)', slug: 'dau-pha-thuong-khung-phan-5', releaseYear: 2022 },
      { id: 'dptk-movie1', name: 'Quyết Chiến Hồn Điện', slug: 'dau-pha-thuong-khung-quyet-chien-hon-dien', releaseYear: 2025 },
    ],
  },

  // 20. Vũ Động Càn Khôn (Martial Universe)
  {
    id: 'franchise-vdck',
    name: 'Vũ Động Càn Khôn',
    keywords: ['vu-dong-can-khon', 'vu dong can khon', 'lam dong', 'martial universe'],
    parts: [
      { id: 'vdck-s1', name: 'Phần 1', slug: 'vu-dong-can-khon-phan-1', releaseYear: 2019 },
      { id: 'vdck-s2', name: 'Phần 2', slug: 'vu-dong-can-khon-phan-2', releaseYear: 2020 },
      { id: 'vdck-s3', name: 'Phần 3', slug: 'vu-dong-can-khon-phan-3', releaseYear: 2022 },
      { id: 'vdck-s4', name: 'Phần 4', slug: 'vu-dong-can-khon-phan-4', releaseYear: 2023 },
      { id: 'vdck-s5', name: 'Phần 5', slug: 'vu-dong-can-khon-phan-5', releaseYear: 2025 },
    ],
  },

  // 21. Thôn Phệ Tinh Không (Swallowed Star)
  {
    id: 'franchise-tptk',
    name: 'Thôn Phệ Tinh Không',
    keywords: ['thon-phe-tinh-khong', 'thon phe tinh khong', 'la phong', 'swallowed star'],
    parts: [
      { id: 'tptk-s1', name: 'Niên Phiên (Tập 1-170+)', slug: 'thon-phe-tinh-khong', releaseYear: 2020 },
      { id: 'tptk-movie1', name: 'Movie: Huyết Lạc Đại Lục', slug: 'thon-phe-tinh-khong-huyet-lac-dai-luc', releaseYear: 2024 },
    ],
  },

  // 22. Nhất Niệm Vĩnh Hằng (A Will Eternal)
  {
    id: 'franchise-nnvh',
    name: 'Nhất Niệm Vĩnh Hằng',
    keywords: ['nhat-niem-vinh-hang', 'nhat niem vinh hang', 'bach tieu thuan', 'a will eternal'],
    parts: [
      { id: 'nnvh-s1', name: 'Phần 1', slug: 'nhat-niem-vinh-hang-phan-1', releaseYear: 2020 },
      { id: 'nnvh-s2', name: 'Phần 2', slug: 'nhat-niem-vinh-hang-phan-2', releaseYear: 2022 },
      { id: 'nnvh-s3', name: 'Phần 3', slug: 'nhat-niem-vinh-hang-phan-3', releaseYear: 2024 },
    ],
  },
];

/**
 * Tự động phân tích và tạo danh sách phần phim nếu chưa có trong danh sách curated
 */
function autoDetectFranchiseParts(slug: string, title?: string): MovieSeasonPart[] | undefined {
  // Regex nhận diện các mẫu slug như: "ten-phim-phan-1", "ten-phim-season-2", "ten-phim-phan-3"
  const match = slug.match(/^(.*?)-(?:phan|season|part|ss)-(\d+)(.*)$/i);
  if (!match) return undefined;

  const baseSlug = match[1];
  const currentPartNum = parseInt(match[2], 10);
  const suffix = match[3] || '';

  // Giữ cố định số phần đã biết từ 1 đến currentPartNum (tối thiểu 2 phần nếu là phần 1)
  const totalParts = Math.max(currentPartNum, 2);
  const parts: MovieSeasonPart[] = [];

  for (let i = 1; i <= totalParts; i++) {
    parts.push({
      id: `${baseSlug}-p${i}`,
      name: `Phần ${i}`,
      slug: `${baseSlug}-phan-${i}${suffix}`,
      isCurrent: i === currentPartNum,
    });
  }

  return parts;
}

/**
 * Tìm kiếm danh sách các phần/mùa phim tương ứng dựa theo slug hoặc tên phim
 */
export function getSeasonsForMovie(slug: string, title?: string): MovieSeasonPart[] | undefined {
  const searchStr = `${slug} ${title || ''}`.toLowerCase();

  // 1. Kiểm tra danh sách Curated Franchises trước
  for (const franchise of FRANCHISE_GROUPS) {
    const isMatch = franchise.keywords.some((kw) => searchStr.includes(kw)) ||
      franchise.parts.some((p) => p.slug === slug);

    if (isMatch) {
      return franchise.parts.map((part) => ({
        ...part,
        isCurrent: part.slug === slug,
      }));
    }
  }

  // 2. Nếu chưa có trong danh sách tĩnh, kích hoạt thuật toán nhận diện tự động thông minh
  return autoDetectFranchiseParts(slug, title);
}
