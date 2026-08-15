import { Movie } from '@/types/movie';

export interface ScheduleItem {
  slug: string;
  title: string;
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0: Chủ Nhật, 1: Thứ 2, ..., 6: Thứ 7
  time: string;
  dayName: string;
  category: 'hh3d' | 'anime';
  studio: string;
  platform: string; // e.g. "Tencent Video", "Bilibili", "iQIYI", "Tokyo MX", "Fuji TV"
  expectedEpisodeOffset?: number;
}

export const REAL_SCHEDULE_DATABASE: ScheduleItem[] = [
  // ==================== THỨ HAI (1) ====================
  {
    slug: 'van-gioi-doc-ton',
    title: 'Vạn Giới Độc Tôn',
    dayOfWeek: 1,
    time: '10:00',
    dayName: 'Thứ Hai',
    category: 'hh3d',
    studio: 'Ruo Hong Culture',
    platform: 'Tencent Video',
  },
  {
    slug: 'nhat-niem-vinh-hang',
    title: 'Nhất Niệm Vĩnh Hằng',
    dayOfWeek: 1,
    time: '10:00',
    dayName: 'Thứ Hai',
    category: 'hh3d',
    studio: 'B.CMAY PICTURES',
    platform: 'Tencent Video',
  },
  {
    slug: 'bach-luyen-thanh-than',
    title: 'Bách Luyện Thành Thần',
    dayOfWeek: 1,
    time: '10:00',
    dayName: 'Thứ Hai',
    category: 'hh3d',
    studio: 'Sparkly Key Animation',
    platform: 'Youku',
  },
  {
    slug: 'kiem-dao-de-nhat-tien',
    title: 'Kiếm Đạo Đệ Nhất Tiên',
    dayOfWeek: 1,
    time: '10:00',
    dayName: 'Thứ Hai',
    category: 'hh3d',
    studio: 'Foch Film',
    platform: 'Tencent Video',
  },
  {
    slug: 'vinland-saga-season-2',
    title: 'Vinland Saga (Phần 2)',
    dayOfWeek: 1,
    time: '23:30',
    dayName: 'Thứ Hai',
    category: 'anime',
    studio: 'MAPPA',
    platform: 'Tokyo MX',
  },

  // ==================== THỨ BA (2) ====================
  {
    slug: 'vu-dong-can-khon',
    title: 'Vũ Động Càn Khôn',
    dayOfWeek: 2,
    time: '10:00',
    dayName: 'Thứ Ba',
    category: 'hh3d',
    studio: 'Motion Magic',
    platform: 'Tencent Video',
  },
  {
    slug: 'nghich-thien-ta-than',
    title: 'Nghịch Thiên Tà Thần',
    dayOfWeek: 2,
    time: '10:00',
    dayName: 'Thứ Ba',
    category: 'hh3d',
    studio: 'Foch Film',
    platform: 'iQIYI',
  },
  {
    slug: 'van-gioi-tien-tong',
    title: 'Vạn Giới Tiên Tông',
    dayOfWeek: 2,
    time: '10:00',
    dayName: 'Thứ Ba',
    category: 'hh3d',
    studio: 'Ruo Hong Culture',
    platform: 'Tencent Video',
  },
  {
    slug: 'doc-bo-tieu-dao',
    title: 'Độc Bộ Tiêu Dao',
    dayOfWeek: 2,
    time: '10:00',
    dayName: 'Thứ Ba',
    category: 'hh3d',
    studio: 'Suoyi Technology',
    platform: 'Tencent Video',
  },
  {
    slug: 'chainsaw-man',
    title: 'Chainsaw Man (Người Cưa)',
    dayOfWeek: 2,
    time: '23:00',
    dayName: 'Thứ Ba',
    category: 'anime',
    studio: 'MAPPA',
    platform: 'TV Tokyo',
  },

  // ==================== THỨ TƯ (3) ====================
  {
    slug: 'gia-thien',
    title: 'Già Thiên',
    dayOfWeek: 3,
    time: '10:00',
    dayName: 'Thứ Tư',
    category: 'hh3d',
    studio: 'Sparkly Key Animation',
    platform: 'Tencent Video',
  },
  {
    slug: 'tram-than',
    title: 'Trảm Thần',
    dayOfWeek: 3,
    time: '10:00',
    dayName: 'Thứ Tư',
    category: 'hh3d',
    studio: 'Foch Film',
    platform: 'Tencent Video',
  },
  {
    slug: 'luyen-khi-muoi-van-nam',
    title: 'Luyện Khí Mười Vạn Năm',
    dayOfWeek: 3,
    time: '10:00',
    dayName: 'Thứ Tư',
    category: 'hh3d',
    studio: 'Suoyi Technology',
    platform: 'Tencent Video',
  },
  {
    slug: 'tai-sinh-thanh-slime-phan-3',
    title: 'Tái Sinh Thành Slime (Phần 3)',
    dayOfWeek: 3,
    time: '22:00',
    dayName: 'Thứ Tư',
    category: 'anime',
    studio: 'Eight Bit',
    platform: 'Tokyo MX',
  },

  // ==================== THỨ NĂM (4) ====================
  {
    slug: 'than-an-vuong-toa',
    title: 'Thần Ấn Vương Tọa',
    dayOfWeek: 4,
    time: '10:00',
    dayName: 'Thứ Năm',
    category: 'hh3d',
    studio: 'Shenman Culture',
    platform: 'Tencent Video',
  },
  {
    slug: 'thon-phe-tinh-khong',
    title: 'Thôn Phệ Tinh Không',
    dayOfWeek: 4,
    time: '10:00',
    dayName: 'Thứ Năm',
    category: 'hh3d',
    studio: 'Sparkly Key Animation',
    platform: 'Tencent Video',
  },
  {
    slug: 'thuong-nguyen-do',
    title: 'Thương Nguyên Đồ',
    dayOfWeek: 4,
    time: '10:00',
    dayName: 'Thứ Năm',
    category: 'hh3d',
    studio: 'Shenman Culture',
    platform: 'Youku',
  },
  {
    slug: 'tien-vo-de-ton',
    title: 'Tiên Võ Đế Tôn',
    dayOfWeek: 4,
    time: '10:00',
    dayName: 'Thứ Năm',
    category: 'hh3d',
    studio: 'Foch Film',
    platform: 'Tencent Video',
  },
  {
    slug: 'chu-thuat-hoi-chien-phan-2',
    title: 'Chú Thuật Hồi Chiến (Phần 2)',
    dayOfWeek: 4,
    time: '23:56',
    dayName: 'Thứ Năm',
    category: 'anime',
    studio: 'MAPPA',
    platform: 'MBS / TBS',
  },
  {
    slug: 'dr-stone-new-world',
    title: 'Dr. Stone: New World',
    dayOfWeek: 4,
    time: '21:30',
    dayName: 'Thứ Năm',
    category: 'anime',
    studio: 'TMS Entertainment',
    platform: 'Tokyo MX',
  },

  // ==================== THỨ SÁU (5) ====================
  {
    slug: 'the-gioi-hoan-my',
    title: 'Thế Giới Hoàn Mỹ',
    dayOfWeek: 5,
    time: '10:00',
    dayName: 'Thứ Sáu',
    category: 'hh3d',
    studio: 'Foch Film',
    platform: 'Tencent Video',
  },
  {
    slug: 'kiem-lai',
    title: 'Kiếm Lai',
    dayOfWeek: 5,
    time: '10:00',
    dayName: 'Thứ Sáu',
    category: 'hh3d',
    studio: 'Sparkly Key Animation',
    platform: 'Tencent Video',
  },
  {
    slug: 'dai-chua-te-3d',
    title: 'Đại Chúa Tể 3D',
    dayOfWeek: 5,
    time: '10:00',
    dayName: 'Thứ Sáu',
    category: 'hh3d',
    studio: 'Foch Film',
    platform: 'iQIYI',
  },
  {
    slug: 'frieren-phap-su-tien-tri',
    title: 'Frieren: Pháp Sư Tiễn Táng',
    dayOfWeek: 5,
    time: '22:00',
    dayName: 'Thứ Sáu',
    category: 'anime',
    studio: 'Madhouse',
    platform: 'Nippon TV',
  },

  // ==================== THỨ BẢY (6) ====================
  {
    slug: 'dau-la-dai-luc-2-tuyet-the-duong-mon',
    title: 'Đấu La Đại Lục 2: Tuyệt Thế Đường Môn',
    dayOfWeek: 6,
    time: '10:00',
    dayName: 'Thứ Bảy',
    category: 'hh3d',
    studio: 'Sparkly Key Animation',
    platform: 'Tencent Video',
  },
  {
    slug: 'pham-nhan-tu-tien',
    title: 'Phàm Nhân Tu Tiên',
    dayOfWeek: 6,
    time: '11:00',
    dayName: 'Thứ Bảy',
    category: 'hh3d',
    studio: 'Original Force',
    platform: 'Bilibili',
  },
  {
    slug: 'tien-nghich',
    title: 'Tiên Nghịch',
    dayOfWeek: 6,
    time: '10:00',
    dayName: 'Thứ Bảy',
    category: 'hh3d',
    studio: 'Build Dream Animation',
    platform: 'Tencent Video',
  },
  {
    slug: 'kiem-dao-doc-ton',
    title: 'Kiếm Đạo Độc Tôn',
    dayOfWeek: 6,
    time: '10:00',
    dayName: 'Thứ Bảy',
    category: 'hh3d',
    studio: 'Ruo Hong Culture',
    platform: 'Tencent Video',
  },
  {
    slug: 'spy-x-family-season-2',
    title: 'Spy x Family (Phần 2)',
    dayOfWeek: 6,
    time: '21:00',
    dayName: 'Thứ Bảy',
    category: 'anime',
    studio: 'Wit Studio / CloverWorks',
    platform: 'TV Tokyo',
  },
  {
    slug: 'bleach-huyet-chien-ngan-nam',
    title: 'Bleach: Huyết Chiến Ngàn Năm',
    dayOfWeek: 6,
    time: '22:00',
    dayName: 'Thứ Bảy',
    category: 'anime',
    studio: 'Pierrot',
    platform: 'TV Tokyo',
  },

  // ==================== CHỦ NHẬT (0) ====================
  {
    slug: 'muc-than-ky',
    title: 'Mục Thần Ký',
    dayOfWeek: 0,
    time: '10:00',
    dayName: 'Chủ Nhật',
    category: 'hh3d',
    studio: 'Sparkly Key Animation',
    platform: 'Tencent Video',
  },
  {
    slug: 'dau-pha-thuong-khung-phan-5',
    title: 'Đấu Phá Thương Khung: Niên Phiên (Phần 5)',
    dayOfWeek: 0,
    time: '10:00',
    dayName: 'Chủ Nhật',
    category: 'hh3d',
    studio: 'Motion Magic',
    platform: 'Tencent Video',
  },
  {
    slug: 'than-lan-ky-vuc-vo-song-chau',
    title: 'Thần Lan Kỳ Vực Vô Song Châu',
    dayOfWeek: 0,
    time: '10:00',
    dayName: 'Chủ Nhật',
    category: 'hh3d',
    studio: 'Sparkly Key Animation',
    platform: 'iQIYI',
  },
  {
    slug: 'one-piece',
    title: 'Đảo Hải Tặc (One Piece)',
    dayOfWeek: 0,
    time: '09:30',
    dayName: 'Chủ Nhật',
    category: 'anime',
    studio: 'Toei Animation',
    platform: 'Fuji TV',
  },
  {
    slug: 'solo-leveling',
    title: 'Tôi Thăng Cấp Một Mình (Solo Leveling)',
    dayOfWeek: 0,
    time: '23:30',
    dayName: 'Chủ Nhật',
    category: 'anime',
    studio: 'A-1 Pictures',
    platform: 'Tokyo MX',
  },
  {
    slug: 'kimetsu-no-yaiba-tru-cot-huan-luyen',
    title: 'Thanh Gươm Diệt Quỷ: Trụ Cột Huấn Luyện',
    dayOfWeek: 0,
    time: '22:15',
    dayName: 'Chủ Nhật',
    category: 'anime',
    studio: 'ufotable',
    platform: 'Fuji TV',
  },
];

export function getScheduleInfo(slug: string, title?: string): ScheduleItem | undefined {
  const normalizedSlug = slug.toLowerCase().trim();
  
  // 1. Khớp theo slug chính xác
  const directMatch = REAL_SCHEDULE_DATABASE.find((item) => 
    item.slug === normalizedSlug || 
    normalizedSlug.includes(item.slug) ||
    item.slug.includes(normalizedSlug)
  );
  if (directMatch) return directMatch;

  // 2. Khớp theo title nếu có
  if (title) {
    const tLower = title.toLowerCase();
    return REAL_SCHEDULE_DATABASE.find((item) => 
      tLower.includes(item.title.toLowerCase()) || 
      item.title.toLowerCase().includes(tLower)
    );
  }

  return undefined;
}
