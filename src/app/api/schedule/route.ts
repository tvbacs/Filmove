import { NextRequest, NextResponse } from 'next/server';
import { fetchRealMoviesList, fetchRealMovieDetail, normalizeMovieTitle } from '@/services/movieApi';
import { MOVIES_DATABASE } from '@/data/movies';
import { Movie } from '@/types/movie';
import { cacheOrFetch } from '@/lib/redis';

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

// Danh sách các siêu phẩm Top luôn luôn ưu tiên xuất hiện trong lịch chiếu nếu ĐANG CHIẾU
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
  'su-huynh-a-su-huynh',
  'trach-nhat-phi-thang',
  'chon-ngay-phi-thang',
  'muc-than-ky',
  'tuyet-the-chien-hon-3d',
  'vo-than-chua-te',
  'nhat-tram-thuong-khung',
  'son-hai-kinh',
  'dao-yeu-hanh',
  'bach-luyen-thanh-than',
  'kiem-lai',
  'kiem-dao-de-nhat-tien',
  'nghich-thien-ta-than',
  'tuong-da-3d',
  'ban-long',
  'tram-than',
  'pham-nhan-tu-tien',
  'that-nghiep-chuyen-sinh-phan-2',
  'that-nghiep-chuyen-sinh',
  'one-piece',
  'dao-hai-tac',
  'jujutsu-kaisen',
  'chu-thuat-hoi-chien-phan-2',
  'spy-x-family',
  'solo-leveling',
  'thang-cap-mot-minh-phan-2',
  'blue-lock',
  'chuyen-sinh-thanh-slime-phan-3',
  'frieren-phap-su-tien-tang-phan-1',
  'thanh-guom-diet-quy-phan-4-lang-tho-ren',
  'dandadan',
];

const KNOWN_SCHEDULE: Record<string, { day: number; time: string; studio: string; platform: string }> = {
  // Chủ Nhật (Day 0)
  'dau-pha': { day: 0, time: '10:00', studio: 'Motion Magic', platform: 'Tencent Video' },
  'vu-canh': { day: 0, time: '10:00', studio: 'Sparkly Key', platform: 'Tencent Video' },
  'one-piece': { day: 0, time: '09:30', studio: 'Toei Animation', platform: 'Fuji TV / Crunchyroll' },
  'dao-hai-tac': { day: 0, time: '09:30', studio: 'Toei Animation', platform: 'Fuji TV / Crunchyroll' },
  'thanh-guom': { day: 0, time: '23:15', studio: 'ufotable', platform: 'Fuji TV' },
  'kimetsu': { day: 0, time: '23:15', studio: 'ufotable', platform: 'Fuji TV' },
  'that-nghiep': { day: 0, time: '23:30', studio: 'Studio Bind', platform: 'Tokyo MX / Muse VN' },
  'mushoku': { day: 0, time: '23:30', studio: 'Studio Bind', platform: 'Tokyo MX / Muse VN' },

  // Thứ Hai (Day 1)
  'tien-nghich': { day: 1, time: '10:00', studio: 'Cast Studio', platform: 'Tencent Video' },
  'muc-than': { day: 1, time: '10:00', studio: 'Tencent Video', platform: 'Tencent Video' },
  'trach-nhat': { day: 1, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'chon-ngay': { day: 1, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'van-gioi-doc-ton': { day: 1, time: '10:00', studio: 'Ruo Hong Culture', platform: 'Tencent Video' },
  'nghich-thien-chi-ton': { day: 1, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'kiem-dao-de-nhat': { day: 1, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'bach-luyen': { day: 1, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Youku' },
  'bleach': { day: 1, time: '23:00', studio: 'Pierrot', platform: 'TV Tokyo' },
  'vinland': { day: 1, time: '23:30', studio: 'MAPPA', platform: 'Tokyo MX' },

  // Thứ Ba (Day 2)
  'gia-thien': { day: 2, time: '10:00', studio: 'Original Force', platform: 'Tencent Video' },
  'zhe-tian': { day: 2, time: '10:00', studio: 'Original Force', platform: 'Tencent Video' },
  'nhat-niem': { day: 2, time: '10:00', studio: 'B.CMAY PICTURES', platform: 'Tencent Video' },
  'a-will-eternal': { day: 2, time: '10:00', studio: 'B.CMAY PICTURES', platform: 'Tencent Video' },
  'vo-than-chua-te': { day: 2, time: '10:00', studio: 'Ruo Hong Culture', platform: 'Tencent Video' },
  'wu-shen': { day: 2, time: '10:00', studio: 'Ruo Hong Culture', platform: 'Tencent Video' },
  'nhat-tram-thuong-khung': { day: 2, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'son-hai-kinh': { day: 2, time: '10:00', studio: 'Tencent Video', platform: 'Tencent Video' },
  'tuyet-the-chien-hon': { day: 2, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'dao-yeu-hanh': { day: 2, time: '10:00', studio: 'Tencent Video', platform: 'Tencent Video' },
  'van-gioi-tien-tong': { day: 2, time: '10:00', studio: 'Ruo Hong Culture', platform: 'Tencent Video' },
  'doc-bo': { day: 2, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'classroom': { day: 2, time: '23:00', studio: 'Lerche', platform: 'AT-X' },
  'lop-hoc': { day: 2, time: '23:00', studio: 'Lerche', platform: 'AT-X' },

  // Thứ Tư (Day 3)
  'thon-phe': { day: 3, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'swallowed-star': { day: 3, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'tram-than': { day: 3, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'van-co-toi-cuong': { day: 3, time: '10:00', studio: 'Tencent Video', platform: 'Tencent Video' },
  'tay-du': { day: 3, time: '10:00', studio: 'Bilibili', platform: 'Bilibili' },
  're-zero': { day: 3, time: '23:00', studio: 'White Fox', platform: 'Tokyo MX' },
  'oshi-no-ko': { day: 3, time: '23:00', studio: 'Doga Kobo', platform: 'Tokyo MX' },
  'eminence': { day: 3, time: '23:30', studio: 'Nexus', platform: 'AT-X' },
  'chua-te-bong-toi': { day: 3, time: '23:30', studio: 'Nexus', platform: 'AT-X' },

  // Thứ Năm (Day 4)
  'than-an': { day: 4, time: '10:00', studio: 'Shenman Culture', platform: 'Tencent Video' },
  'throne-of-seal': { day: 4, time: '10:00', studio: 'Shenman Culture', platform: 'Tencent Video' },
  'thuong-nguyen-do': { day: 4, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Youku' },
  'su-huynh': { day: 4, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Youku' },
  'luyen-khi': { day: 4, time: '10:00', studio: 'Suo Yi Tech', platform: 'Tencent Video' },
  'chu-thuat': { day: 4, time: '23:56', studio: 'MAPPA', platform: 'MBS/TBS' },
  'jujutsu': { day: 4, time: '23:56', studio: 'MAPPA', platform: 'MBS/TBS' },
  'dr-stone': { day: 4, time: '22:30', studio: 'TMS Entertainment', platform: 'Tokyo MX' },
  'tien-si-da': { day: 4, time: '22:30', studio: 'TMS Entertainment', platform: 'Tokyo MX' },
  'dan-da-dan': { day: 4, time: '24:26', studio: 'Science SARU', platform: 'MBS/TBS' },
  'dandadan': { day: 4, time: '24:26', studio: 'Science SARU', platform: 'MBS/TBS' },

  // Thứ Sáu (Day 5)
  'the-gioi-hoan-my': { day: 5, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'perfect-world': { day: 5, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'quang-am': { day: 5, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'beyond-the-timescape': { day: 5, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'nghich-thien-ta-than': { day: 5, time: '10:00', studio: 'Foch Film', platform: 'iQIYI' },
  'tuong-da': { day: 5, time: '10:00', studio: 'Foch Film', platform: 'Tencent Video' },
  'slime': { day: 5, time: '23:00', studio: '8bit', platform: 'Tokyo MX / Muse VN' },
  'chuyen-sinh-thanh-slime': { day: 5, time: '23:00', studio: '8bit', platform: 'Tokyo MX / Muse VN' },
  'frieren': { day: 5, time: '23:00', studio: 'Madhouse', platform: 'NTV' },

  // Thứ Bảy (Day 6)
  'tuyet-the-duong-mon': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'dau-la': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'soul-land': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'pham-nhan': { day: 6, time: '11:00', studio: 'Original Force', platform: 'Bilibili' },
  'fan-ren': { day: 6, time: '11:00', studio: 'Original Force', platform: 'Bilibili' },
  'dai-chua-te': { day: 6, time: '10:00', studio: 'Foch Film', platform: 'iQIYI' },
  'the-great-ruler': { day: 6, time: '10:00', studio: 'Foch Film', platform: 'iQIYI' },
  'kiem-lai': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'ban-long': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'coiling-dragon': { day: 6, time: '10:00', studio: 'Sparkly Key Animation', platform: 'Tencent Video' },
  'thang-cap': { day: 6, time: '23:30', studio: 'A-1 Pictures', platform: 'Tokyo MX' },
  'solo-leveling': { day: 6, time: '23:30', studio: 'A-1 Pictures', platform: 'Tokyo MX' },
  'spy-x': { day: 6, time: '23:00', studio: 'WIT Studio & CloverWorks', platform: 'TV Tokyo' },
  'gia-dinh-diep-vien': { day: 6, time: '23:00', studio: 'WIT Studio & CloverWorks', platform: 'TV Tokyo' },
  'blue-lock': { day: 6, time: '23:30', studio: 'Eight Bit', platform: 'TV Asahi' },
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
    const fullWeekSchedule = await cacheOrFetch<Record<number, Movie[]>>(
      `schedule_week_data_${category}`,
      async () => {
        // 1. Fetch song song các phim Top Blockbuster đảm bảo luôn có trong lịch chiếu
        const topPromises = TOP_GUARANTEED_SLUGS.map(async (slug) => {
          const liveMovie = await fetchRealMovieDetail(slug);
          if (liveMovie) return liveMovie;
          const local = MOVIES_DATABASE.find((m) => m.slug === slug);
          return local || null;
        });

        // 2. Fetch thêm danh sách phong phú từ API (nhiều trang)
        const listPromises = [
          fetchRealMoviesList('hh3d', 1, 50),
          fetchRealMoviesList('hh3d', 2, 50),
          fetchRealMoviesList('anime', 1, 50),
          fetchRealMoviesList('anime', 2, 50),
        ];

        const [topResults, [hh3dRes1, hh3dRes2, animeRes1, animeRes2]] = await Promise.all([
          Promise.allSettled(topPromises),
          Promise.all(listPromises),
        ]);

        const topMovies: Movie[] = [];
        topResults.forEach((res) => {
          if (res.status === 'fulfilled' && res.value) {
            topMovies.push(res.value);
          }
        });

        // Nạp toàn bộ kho phim nội bộ MOVIES_DATABASE + API
        const combinedList = [
          ...topMovies,
          ...MOVIES_DATABASE,
          ...hh3dRes1.movies,
          ...hh3dRes2.movies,
          ...animeRes1.movies,
          ...animeRes2.movies,
        ];

        // 3. De-duplicate theo slug
        const seen = new Set<string>();
        const uniqueMovies: Movie[] = [];
        combinedList.forEach((m) => {
          if (m && m.slug && !seen.has(m.slug)) {
            seen.add(m.slug);
            uniqueMovies.push(m);
          }
        });

        // 4. LỌC: CHỈ LẤY PHIM ĐANG CHIẾU (ONGOING)
        const ongoingMovies = uniqueMovies.filter((m) => {
          if (m.status === 'completed') return false;
          if (m.type === 'single' || m.totalEpisodes === 1 || m.slug === 'tru-tien') return false;
          if (m.totalEpisodes > 1 && m.currentEpisode >= m.totalEpisodes && m.totalEpisodes < 100) return false;
          const badge = (m.badgeLabel || '').toLowerCase();
          if (badge.includes('hoàn tất') || badge.includes('full') || badge.includes('trọn bộ 1')) return false;
          return true;
        });

        // 5. Gán releaseSchedule & chuẩn hóa metadata
        const scheduledList = ongoingMovies.map((movie) => {
          if (movie.releaseSchedule && movie.releaseSchedule.dayOfWeek !== undefined) {
            return {
              ...movie,
              title: normalizeMovieTitle(movie.slug, movie.title),
              releaseSchedule: {
                ...movie.releaseSchedule,
                dayName: DAY_NAMES[movie.releaseSchedule.dayOfWeek],
              },
            };
          }
          const meta = getScheduleMeta(movie.slug, movie.category);
          return {
            ...movie,
            title: normalizeMovieTitle(movie.slug, movie.title),
            studio: movie.studio && !movie.studio.includes('Đang cập nhật') ? movie.studio : meta.studio,
            releaseSchedule: {
              dayOfWeek: meta.day,
              time: meta.time,
              dayName: DAY_NAMES[meta.day],
            },
          };
        });

        // 6. Sắp xếp theo độ hot (Lượt xem + Rating)
        scheduledList.sort((a, b) => {
          const scoreA = (a.views || 0) * (a.rating || 8.0);
          const scoreB = (b.views || 0) * (b.rating || 8.0);
          return scoreB - scoreA;
        });

        // 7. Lọc theo danh mục
        const filteredByCategory = scheduledList.filter((m) => 
          category === 'all' || m.category === category
        );

        // 8. Nhóm theo toàn bộ 7 ngày trong tuần
        const weekMap: Record<number, Movie[]> = {};
        for (let d = 0; d <= 6; d++) {
          weekMap[d] = filteredByCategory.filter((m) => m.releaseSchedule?.dayOfWeek === d);
        }

        return weekMap;
      },
      1800 // Cache 30 phút
    );

    // Nếu yêu cầu ngày cụ thể
    if (dayStr !== null && !isNaN(Number(dayStr))) {
      const day = Number(dayStr);
      const dayMovies = fullWeekSchedule[day] || [];
      return NextResponse.json(
        { success: true, day, total: dayMovies.length, data: dayMovies },
        { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400' } }
      );
    }

    return NextResponse.json(
      { success: true, data: fullWeekSchedule },
      { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400' } }
    );
  } catch (error) {
    console.error('Schedule API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch schedule' }, { status: 500 });
  }
}
