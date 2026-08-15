import { NextRequest, NextResponse } from 'next/server';
import { fetchRealMoviesList, fetchRealMovieDetail } from '@/services/movieApi';
import { Movie } from '@/types/movie';

export const dynamic = 'force-dynamic';

const DAY_NAMES: Record<number, string> = {
  0: 'Chủ Nhật',
  1: 'Thứ Hai',
  2: 'Thứ Ba',
  3: 'Thứ Tư',
  4: 'Thứ Năm',
  5: 'Thứ Sáu',
  6: 'Thứ Bảy',
};

// Danh sách các siêu phẩm Top 10 luôn luôn ưu tiên xuất hiện trong lịch chiếu nếu ĐANG CHIẾU
const TOP_GUARANTEED_SLUGS = [
  'dau-pha-thuong-khung-phan-5',
  'the-gioi-hoan-my',
  'tien-nghich',
  'thon-phe-tinh-khong',
  'gia-thien',
  'than-an-vuong-toa',
  'dai-chua-te-3d',
  'dau-la-dai-luc-2-tuyet-the-duong-mon',
  'quang-am-chi-ngoai',
  'nhat-niem-vinh-hang',
  'van-gioi-doc-ton',
  'luyen-khi-muoi-van-nam',
  'nghich-thien-chi-ton',
  'thuong-nguyen-do',
  'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-4',
  'that-nghiep-chuyen-sinh-phan-3',
  'ban-long',
  'tuong-da-3d',
  'nghich-thien-ta-than',
];

const KNOWN_SCHEDULE: Record<string, { day: number; time: string; studio: string; platform: string }> = {
  // Chủ Nhật (Day 0)
  'dau-pha': { day: 0, time: '10:00', studio: 'Motion Magic', platform: 'Tencent Video' },
  'tru-tien': { day: 0, time: '10:00', studio: 'Cloud Art', platform: 'Tencent Video' },
  'that-nghiep': { day: 0, time: '23:30', studio: 'Studio Bind', platform: 'Tokyo MX / Muse VN' },
  'mushoku': { day: 0, time: '23:30', studio: 'Studio Bind', platform: 'Tokyo MX / Muse VN' },
  'thanh-guom': { day: 0, time: '23:15', studio: 'ufotable', platform: 'Fuji TV' },
  'kimetsu': { day: 0, time: '23:15', studio: 'ufotable', platform: 'Fuji TV' },
  'thang-cap': { day: 0, time: '23:30', studio: 'A-1 Pictures', platform: 'Tokyo MX' },
  'solo-leveling': { day: 0, time: '23:30', studio: 'A-1 Pictures', platform: 'Tokyo MX' },

  // Thứ Hai (Day 1)
  'tien-nghich': { day: 1, time: '10:00', studio: 'Cast Studio', platform: 'Tencent Video' },
  'van-gioi-doc-ton': { day: 1, time: '10:00', studio: 'Ruo Hong Culture', platform: 'Tencent Video' },
  'nghich-thien-chi-ton': { day: 1, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'kiem-dao-de-nhat': { day: 1, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'bach-luyen': { day: 1, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Youku' },
  'vinland': { day: 1, time: '23:30', studio: 'MAPPA', platform: 'Tokyo MX' },

  // Thứ Ba (Day 2)
  'vu-dong': { day: 2, time: '10:00', studio: 'Motion Magic', platform: 'Tencent Video' },
  'nghich-thien-ta-than': { day: 2, time: '10:00', studio: 'Foch Film', platform: 'iQIYI' },
  'van-gioi-tien-tong': { day: 2, time: '10:00', studio: 'Ruo Hong Culture', platform: 'Tencent Video' },
  'doc-bo': { day: 2, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'tuong-da': { day: 2, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },

  // Thứ Tư (Day 3)
  'gia-thien': { day: 3, time: '10:00', studio: 'Original Force', platform: 'Tencent Video' },
  'thon-phe': { day: 3, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'tram-than': { day: 3, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },

  // Thứ Năm (Day 4)
  'than-an': { day: 4, time: '10:00', studio: 'Shenman Culture', platform: 'Tencent Video' },
  'luyen-khi': { day: 4, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'thuong-nguyen-do': { day: 4, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Youku' },
  'chu-thuat': { day: 4, time: '23:56', studio: 'MAPPA', platform: 'MBS/TBS' },
  'jujutsu': { day: 4, time: '23:56', studio: 'MAPPA', platform: 'MBS/TBS' },
  'dr-stone': { day: 4, time: '22:30', studio: 'TMS Entertainment', platform: 'Tokyo MX' },
  'tien-si-da': { day: 4, time: '22:30', studio: 'TMS Entertainment', platform: 'Tokyo MX' },
  'dan-da-dan': { day: 4, time: '24:26', studio: 'Science SARU', platform: 'MBS/TBS' },
  'dandadan': { day: 4, time: '24:26', studio: 'Science SARU', platform: 'MBS/TBS' },

  // Thứ Sáu (Day 5)
  'the-gioi-hoan-my': { day: 5, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'nhat-niem': { day: 5, time: '10:00', studio: 'B.CMAY PICTURES', platform: 'Tencent Video' },
  'quang-am': { day: 5, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'slime': { day: 5, time: '23:00', studio: '8bit', platform: 'Tokyo MX / Muse VN' },
  'chuyen-sinh-thanh-slime': { day: 5, time: '23:00', studio: '8bit', platform: 'Tokyo MX / Muse VN' },
  'frieren': { day: 5, time: '23:00', studio: 'Madhouse', platform: 'NTV' },

  // Thứ Bảy (Day 6)
  'tuyet-the-duong-mon': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'dau-la': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'dai-chua-te': { day: 6, time: '10:00', studio: 'Foch Film', platform: 'iQIYI' },
  'ban-long': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'linh-kiem': { day: 6, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'kiem-lai': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'spy-x': { day: 6, time: '23:00', studio: 'WIT Studio & CloverWorks', platform: 'TV Tokyo' },
  'gia-dinh-diep-vien': { day: 6, time: '23:00', studio: 'WIT Studio & CloverWorks', platform: 'TV Tokyo' },
  'blue-lock': { day: 6, time: '23:30', studio: 'Eight Bit', platform: 'TV Asahi' },
  'tien-dao-so-1': { day: 6, time: '23:30', studio: 'Eight Bit', platform: 'TV Asahi' },
};

function getScheduleMeta(slug: string, category: 'hh3d' | 'anime'): { day: 0 | 1 | 2 | 3 | 4 | 5 | 6; time: string; studio: string; platform: string } {
  for (const [key, meta] of Object.entries(KNOWN_SCHEDULE)) {
    if (slug.includes(key)) return { ...meta, day: meta.day as 0 | 1 | 2 | 3 | 4 | 5 | 6 };
  }
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = ((hash << 5) - hash) + slug.charCodeAt(i);
  }
  const day = (Math.abs(hash) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
  const time = category === 'hh3d' ? '10:00' : '23:00';
  const studio = category === 'hh3d' ? 'Tencent / Bilibili' : 'MAPPA / ufotable / Toei';
  const platform = category === 'hh3d' ? 'Tencent Video / Youku' : 'Tokyo MX / Crunchyroll';
  return { day, time, studio, platform };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const dayStr = searchParams.get('day');
  const category = (searchParams.get('category') || 'all') as 'all' | 'hh3d' | 'anime';

  try {
    // 1. Fetch song song các phim Top Blockbuster đảm bảo luôn luôn có trong lịch chiếu
    const topPromises = TOP_GUARANTEED_SLUGS.map((slug) => fetchRealMovieDetail(slug));

    // 2. Fetch thêm danh sách phim mới từ API
    const listPromises = [
      fetchRealMoviesList('hh3d', 1, 30),
      fetchRealMoviesList('anime', 1, 30),
    ];

    const [topResults, [hh3dRes, animeRes]] = await Promise.all([
      Promise.allSettled(topPromises),
      Promise.all(listPromises),
    ]);

    const topMovies: Movie[] = [];
    topResults.forEach((res) => {
      if (res.status === 'fulfilled' && res.value) {
        topMovies.push(res.value);
      }
    });

    const combinedList = [...topMovies, ...hh3dRes.movies, ...animeRes.movies];

    // 3. De-duplicate theo slug
    const seen = new Set<string>();
    const uniqueMovies: Movie[] = [];
    combinedList.forEach((m) => {
      if (m && m.slug && !seen.has(m.slug)) {
        seen.add(m.slug);
        uniqueMovies.push(m);
      }
    });

    // 4. LỌC NGHIÊM NGẶT: Chỉ lấy phim ĐANG CHIẾU (status === 'ongoing'), loại bỏ 100% phim đã hoàn thành
    const ongoingMovies = uniqueMovies.filter((m) => m.status === 'ongoing');

    // 5. Gán releaseSchedule & chuẩn hóa metadata
    const scheduledList = ongoingMovies.map((movie) => {
      const meta = getScheduleMeta(movie.slug, movie.category);
      return {
        ...movie,
        studio: movie.studio && !movie.studio.includes('Đang cập nhật') ? movie.studio : meta.studio,
        releaseSchedule: {
          dayOfWeek: meta.day,
          time: meta.time,
          dayName: DAY_NAMES[meta.day],
        },
      };
    });

    // 6. Sắp xếp theo độ hot (Lượt xem + Rating) để các phim Top luôn đứng đầu mỗi ngày
    scheduledList.sort((a, b) => {
      const scoreA = (a.views || 0) * (a.rating || 8.0);
      const scoreB = (b.views || 0) * (b.rating || 8.0);
      return scoreB - scoreA;
    });

    // 7. Lọc theo danh mục
    const filteredByCategory = scheduledList.filter((m) => 
      category === 'all' || m.category === category
    );

    // 8. Nếu yêu cầu ngày cụ thể
    if (dayStr !== null && !isNaN(Number(dayStr))) {
      const day = Number(dayStr);
      const dayMovies = filteredByCategory.filter((m) => m.releaseSchedule?.dayOfWeek === day);
      return NextResponse.json({ success: true, day, total: dayMovies.length, data: dayMovies });
    }

    // 9. Nhóm theo toàn bộ 7 ngày trong tuần
    const fullWeekSchedule: Record<number, Movie[]> = {};
    for (let d = 0; d <= 6; d++) {
      fullWeekSchedule[d] = filteredByCategory.filter((m) => m.releaseSchedule?.dayOfWeek === d);
    }

    return NextResponse.json({ success: true, data: fullWeekSchedule, total: filteredByCategory.length });
  } catch (error) {
    console.error('Schedule API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch schedule' }, { status: 500 });
  }
}
