import { MovieSeasonPart } from '@/types/movie';

export interface FranchiseGroup {
  id: string;
  name: string;
  keywords: string[];
  parts: MovieSeasonPart[];
}

export const FRANCHISE_GROUPS: FranchiseGroup[] = [
  // 1. Lúc Đó Tôi Đã Chuyển Sinh Thành Slime (That Time I Got Reincarnated As A Slime)
  {
    id: 'franchise-slime',
    name: 'Chuyển Sinh Thành Slime',
    keywords: ['slime', 'tensei shitara slime', 'chuyen-sinh-thanh-slime'],
    parts: [
      { id: 'slime-s1', name: 'Phần 1', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime', releaseYear: 2018 },
      { id: 'slime-ova', name: 'Phần OVA', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-ova', releaseYear: 2019 },
      { id: 'slime-s2-p1', name: 'Phần 2 – Part 1', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-2', releaseYear: 2021 },
      { id: 'slime-s2-p2', name: 'Phần 2 – Part 2', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-2-part-2', releaseYear: 2021 },
      { id: 'slime-spinoff', name: 'Phần Ngoại Truyện', slug: 'tensura-nikki-nhat-ky-slime', releaseYear: 2021 },
      { id: 'slime-movie', name: 'Phần Movie: Scarlet Bond', slug: 'chuyen-sinh-thanh-slime-movie-scarlet-bond', releaseYear: 2022 },
      { id: 'slime-s3', name: 'Phần 3', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-3', releaseYear: 2024 },
      { id: 'slime-s4', name: 'Phần 4', slug: 'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-4', releaseYear: 2026 },
    ],
  },

  // 2. Đấu Phá Thương Khung (Fights Break Sphere)
  {
    id: 'franchise-dptk',
    name: 'Đấu Phá Thương Khung',
    keywords: ['dau-pha-thuong-khung', 'dau pha thuong khung', 'fights break sphere'],
    parts: [
      { id: 'dptk-s1', name: 'Phần 1', slug: 'dau-pha-thuong-khung', releaseYear: 2017 },
      { id: 'dptk-sp1', name: 'Đặc Biệt 1', slug: 'dau-pha-thuong-khung-dac-biet-1', releaseYear: 2017 },
      { id: 'dptk-s2', name: 'Phần 2', slug: 'dau-pha-thuong-khung-phan-2', releaseYear: 2018 },
      { id: 'dptk-sp2', name: 'Đặc Biệt: Sa Mạc', slug: 'dau-pha-thuong-khung-dac-biet-sa-mac', releaseYear: 2019 },
      { id: 'dptk-s3', name: 'Phần 3', slug: 'dau-pha-thuong-khung-phan-3', releaseYear: 2019 },
      { id: 'dptk-s4', name: 'Phần 4', slug: 'dau-pha-thuong-khung-phan-4', releaseYear: 2021 },
      { id: 'dptk-hen-uoc', name: 'Hẹn Ước 3 Năm', slug: 'dau-pha-thuong-khung-hen-uoc-3-nam', releaseYear: 2021 },
      { id: 'dptk-nien-phien', name: 'Niên Phiên (Gia Nam Viện)', slug: 'dau-pha-thuong-khung-nien-phien', releaseYear: 2022 },
      { id: 'dptk-hon-dien', name: 'Quyết Chiến Hồn Điện', slug: 'dau-pha-thuong-khung-quyet-chien-hon-dien', releaseYear: 2024 },
    ],
  },

  // 3. Thế Giới Hoàn Mỹ (Perfect World)
  {
    id: 'franchise-tghm',
    name: 'Thế Giới Hoàn Mỹ',
    keywords: ['the-gioi-hoan-my', 'the gioi hoan my', 'perfect world'],
    parts: [
      { id: 'tghm-series', name: 'Bản Truyền Hình (Niên Phiên)', slug: 'the-gioi-hoan-my', releaseYear: 2021 },
      { id: 'tghm-movie-1', name: 'Movie: Hỏa Chi Hồi Tàn', slug: 'the-gioi-hoan-my-hoa-chi-hoi-tan', releaseYear: 2024 },
      { id: 'tghm-movie-2', name: 'Movie: Cửu Kiếp Phán Thiên', slug: 'the-gioi-hoan-my-movie-cuu-kiep-phan-thien', releaseYear: 2024 },
      { id: 'tghm-movie-3', name: 'Movie: Song Trọng Đồng', slug: 'the-gioi-hoan-my-song-trong-dong-movie', releaseYear: 2025 },
    ],
  },

  // 4. Tiên Nghịch (Renegade Immortal)
  {
    id: 'franchise-tn',
    name: 'Tiên Nghịch',
    keywords: ['tien-nghich', 'tien nghich', 'renegade immortal'],
    parts: [
      { id: 'tn-s1', name: 'Phần 1 (Tập 1 - 24)', slug: 'tien-nghich', releaseYear: 2023 },
      { id: 'tn-nien-phien', name: 'Niên Phiên (Vực Ngoại Chiến Trường)', slug: 'tien-nghich-nien-phien', releaseYear: 2024 },
      { id: 'tn-movie', name: 'Movie: Hóa Thần Xuất Thế', slug: 'tien-nghich-movie-hoa-than', releaseYear: 2025 },
    ],
  },

  // 5. Kimetsu no Yaiba (Demon Slayer)
  {
    id: 'franchise-kny',
    name: 'Thanh Gươm Diệt Quỷ',
    keywords: ['kimetsu', 'thanh-guom-diet-quy', 'demon slayer', 'tanjiro'],
    parts: [
      { id: 'kny-s1', name: 'Mùa 1: Đồng Bào Cùng Em Gái', slug: 'kimetsu-no-yaiba', releaseYear: 2019 },
      { id: 'kny-movie-mugen', name: 'Movie: Chuyến Tàu Vô Tận', slug: 'kimetsu-no-yaiba-movie-mugen-train', releaseYear: 2020 },
      { id: 'kny-s2', name: 'Mùa 2: Phố Đèn Đỏ (Kỹ Viện)', slug: 'kimetsu-no-yaiba-yuukaku-hen', releaseYear: 2021 },
      { id: 'kny-s3', name: 'Mùa 3: Làng Thợ Rèn', slug: 'kimetsu-no-yaiba-katanakaji-no-sato-hen', releaseYear: 2023 },
      { id: 'kny-s4', name: 'Mùa 4: Đại Trụ Huấn Luyện', slug: 'kimetsu-no-yaiba-hashira-geiko-hen', releaseYear: 2024 },
      { id: 'kny-trilogy', name: 'Trilogy Movie: Pháo Đài Vô Cực', slug: 'kimetsu-no-yaiba-infinity-castle-movie', releaseYear: 2025 },
    ],
  },

  // 6. Jujutsu Kaisen (Chú Thuật Hồi Chiến)
  {
    id: 'franchise-jjk',
    name: 'Chú Thuật Hồi Chiến',
    keywords: ['jujutsu', 'chu-thuat-hoi-chien', 'jujutsu kaisen', 'gojo'],
    parts: [
      { id: 'jjk-s1', name: 'Mùa 1', slug: 'jujutsu-kaisen', releaseYear: 2020 },
      { id: 'jjk-m0', name: 'Movie 0: Nguyền Hồn Rika', slug: 'jujutsu-kaisen-0', releaseYear: 2021 },
      { id: 'jjk-s2', name: 'Mùa 2: Biến Cố Shibuya', slug: 'jujutsu-kaisen-season-2', releaseYear: 2023 },
      { id: 'jjk-s3', name: 'Mùa 3: Tử Diệt Hồi Du (Culling Game)', slug: 'jujutsu-kaisen-culling-game', releaseYear: 2025 },
    ],
  },

  // 7. Solo Leveling (Tôi Thăng Cấp Một Mình)
  {
    id: 'franchise-solo',
    name: 'Tôi Thăng Cấp Một Mình',
    keywords: ['solo-leveling', 'solo leveling', 'thang-cap-mot-minh', 'sung jin woo'],
    parts: [
      { id: 'solo-s1', name: 'Mùa 1: Thợ Săn Yếu Nhất', slug: 'solo-leveling', releaseYear: 2024 },
      { id: 'solo-movie', name: 'Movie: ReAwakening', slug: 'solo-leveling-reawakening', releaseYear: 2024 },
      { id: 'solo-s2', name: 'Mùa 2: Arise from the Shadow', slug: 'solo-leveling-season-2', releaseYear: 2025 },
    ],
  },

  // 8. Đấu La Đại Lục (Soul Land)
  {
    id: 'franchise-dldl',
    name: 'Đấu La Đại Lục',
    keywords: ['dau-la-dai-luc', 'dau la dai luc', 'soul land', 'duong tam'],
    parts: [
      { id: 'dldl-1', name: 'Phần 1: Đường Tam & Sử Lai Khắc', slug: 'dau-la-dai-luc', releaseYear: 2018 },
      { id: 'dldl-movie', name: 'Movie: Song Thần Chiến', slug: 'dau-la-dai-luc-movie-song-than-chien', releaseYear: 2023 },
      { id: 'dldl-2', name: 'Phần 2: Tuyệt Thế Đường Môn', slug: 'dau-la-dai-luc-2', releaseYear: 2023 },
    ],
  },

  // 9. Phàm Nhân Tu Tiên (A Will Eternal / Record of a Mortal's Journey)
  {
    id: 'franchise-pntt',
    name: 'Phàm Nhân Tu Tiên',
    keywords: ['pham-nhan-tu-tien', 'pham nhan tu tien', 'han lap'],
    parts: [
      { id: 'pntt-1', name: 'Phần 1: Phong Khởi Thái Huyền', slug: 'pham-nhan-tu-tien', releaseYear: 2020 },
      { id: 'pntt-sp', name: 'Đặc Biệt: Yến Bảo Bảo', slug: 'pham-nhan-tu-tien-dac-biet', releaseYear: 2021 },
      { id: 'pntt-2', name: 'Phần 2: Ma Đạo Tranh Vanh', slug: 'pham-nhan-tu-tien-phan-2', releaseYear: 2021 },
      { id: 'pntt-nien', name: 'Niên Phiên: Tái Xuất Giang Hồ', slug: 'pham-nhan-tu-tien-nien-phien', releaseYear: 2023 },
      { id: 'pntt-tien-gioi', name: 'Tiên Giới Thiên', slug: 'pham-nhan-tu-tien-tien-gioi', releaseYear: 2025 },
    ],
  },

  // 10. One Punch Man
  {
    id: 'franchise-opm',
    name: 'Thánh Phồng Tôm',
    keywords: ['one-punch-man', 'one punch man', 'saitama'],
    parts: [
      { id: 'opm-s1', name: 'Mùa 1', slug: 'one-punch-man-s1', releaseYear: 2015 },
      { id: 'opm-ova', name: 'Bộ OVA', slug: 'one-punch-man-ova', releaseYear: 2016 },
      { id: 'opm-s2', name: 'Mùa 2', slug: 'one-punch-man-s2', releaseYear: 2019 },
      { id: 'opm-s3', name: 'Mùa 3: Saitama vs Garou', slug: 'one-punch-man-season-3', releaseYear: 2025 },
    ],
  },
];

/**
 * Tìm kiếm danh sách các phần/mùa phim tương ứng dựa theo slug hoặc tên phim
 */
export function getSeasonsForMovie(slug: string, title?: string): MovieSeasonPart[] | undefined {
  const searchStr = `${slug} ${title || ''}`.toLowerCase();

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

  return undefined;
}
