import { NextRequest, NextResponse } from 'next/server';
import { fetchRealMoviesList } from '@/services/movieApi';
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

const KNOWN_SCHEDULE: Record<string, { day: number; time: string; studio: string; platform: string }> = {
  'dau-pha': { day: 0, time: '10:00', studio: 'Motion Magic', platform: 'Tencent Video' },
  'thang-cap': { day: 0, time: '23:30', studio: 'A-1 Pictures', platform: 'Tokyo MX' },
  'solo-leveling': { day: 0, time: '23:30', studio: 'A-1 Pictures', platform: 'Tokyo MX' },
  'tru-tien': { day: 0, time: '10:00', studio: 'Cloud Art', platform: 'Tencent Video' },
  'slime': { day: 0, time: '22:00', studio: '8bit', platform: 'Tokyo MX' },
  'tien-nghich': { day: 1, time: '10:00', studio: 'Cast Studio', platform: 'Tencent Video' },
  'van-gioi-doc-ton': { day: 1, time: '10:00', studio: 'Ruo Hong Culture', platform: 'Tencent Video' },
  'kiem-dao-de-nhat': { day: 1, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'bach-luyen': { day: 1, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Youku' },
  'vu-dong': { day: 2, time: '10:00', studio: 'Motion Magic', platform: 'Tencent Video' },
  'nghich-thien': { day: 2, time: '10:00', studio: 'Foch Film', platform: 'iQIYI' },
  'van-gioi-tien-tong': { day: 2, time: '10:00', studio: 'Ruo Hong Culture', platform: 'Tencent Video' },
  'doc-bo': { day: 2, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'gia-thien': { day: 3, time: '10:00', studio: 'Original Force', platform: 'Tencent Video' },
  'thon-phe': { day: 3, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'that-nghiep': { day: 3, time: '23:00', studio: 'Studio Bind', platform: 'Tokyo MX' },
  'chu-thuat': { day: 3, time: '23:56', studio: 'MAPPA', platform: 'MBS/TBS' },
  'jujutsu': { day: 3, time: '23:56', studio: 'MAPPA', platform: 'MBS/TBS' },
  'than-an': { day: 4, time: '10:00', studio: 'Shenman Culture', platform: 'Tencent Video' },
  'luyen-khi': { day: 4, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'tuyet-the-duong-mon': { day: 4, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'dr-stone': { day: 4, time: '22:30', studio: 'TMS Entertainment', platform: 'Tokyo MX' },
  'tien-si-da': { day: 4, time: '22:30', studio: 'TMS Entertainment', platform: 'Tokyo MX' },
  'the-gioi-hoan-my': { day: 5, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'nhat-niem': { day: 5, time: '10:00', studio: 'B.CMAY PICTURES', platform: 'Tencent Video' },
  'quang-am': { day: 5, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'frieren': { day: 5, time: '22:00', studio: 'Madhouse', platform: 'NTV' },
  'dai-chua-te': { day: 6, time: '10:00', studio: 'Foch Film', platform: 'iQIYI' },
  'dau-la': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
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
    // 1. Fetch 60 real movies across categories from live API
    const [hh3dRes, animeRes] = await Promise.all([
      fetchRealMoviesList('hh3d', 1, 30),
      fetchRealMoviesList('anime', 1, 30),
    ]);

    const allMovies = [...hh3dRes.movies, ...animeRes.movies];

    // 2. Filter ONLY ongoing movies (loại bỏ 100% phim đã hoàn thành / full)
    const ongoingMovies = allMovies.filter((m) => m.status === 'ongoing');

    // 3. Attach releaseSchedule & accurate metadata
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

    // 4. Filter by category
    const filteredByCategory = scheduledList.filter((m) => 
      category === 'all' || m.category === category
    );

    // 5. If specific day requested
    if (dayStr !== null && !isNaN(Number(dayStr))) {
      const day = Number(dayStr);
      const dayMovies = filteredByCategory.filter((m) => m.releaseSchedule?.dayOfWeek === day);
      return NextResponse.json({ success: true, day, total: dayMovies.length, data: dayMovies });
    }

    // 6. Group by full 7 days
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
