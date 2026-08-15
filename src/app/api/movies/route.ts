import { NextRequest, NextResponse } from 'next/server';
import { fetchRealMoviesList } from '@/services/movieApi';
import { Movie } from '@/types/movie';

const API_BASE_URL = 'https://phimapi.com';
const IMAGE_CDN_URL = 'https://phimimg.com';

// ════════════════════════════════════════════════════════════
// Danh sách curated các siêu phẩm HH3D & Anime hot nhất
// Fetch dữ liệu thật (ảnh + view) từ phimapi.com/phim/{slug}
// ════════════════════════════════════════════════════════════
const FEATURED_HH3D_SLUGS = [
  'tien-nghich',              // #1
  'the-gioi-hoan-my',        // #2
  'pham-nhan-tu-tien',       // #3
  'dau-pha-thuong-khung-phan-5', // #4
  'thon-phe-tinh-khong',     // #5
  'thuong-nguyen-do',        // #6
  'nghich-thien-ta-than',    // #7
  'dai-chua-te-3d',          // #8
  'gia-thien',               // #9
  'kiem-lai-phan-2',         // #10
  'dau-la-dai-luc-2-tuyet-the-duong-mon',
  'dau-la-dai-luc',
  'van-gioi-doc-ton',
  'vu-dong-can-khon',
];

const FEATURED_ANIME_SLUGS = [
  'chu-thuat-hoi-chien-phan-2',
  'bleach-huyet-chien-ngan-nam-kiep-nan',
  'that-nghiep-chuyen-sinh-phan-2',
  'luc-do-toi-da-chuyen-sinh-thanh-slime-phan-4',
  'dao-hai-tac',
  'thieu-chu-gioi-chay-tron-phan-2',
  'lanh-chua-vung-dat-khong-cu-dan',
  'toi-tro-thanh-huyen-thoai-sau-tran-chien-cuoi-cung-keo-dai-10-nam',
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

    const isChinese =
      countryText.includes('trung quốc') ||
      countryText.includes('china') ||
      catText.includes('hoạt hình') ||
      nameText.includes('đấu phá') ||
      nameText.includes('tiên nghịch') ||
      nameText.includes('phàm nhân') ||
      nameText.includes('thế giới hoàn mỹ') ||
      nameText.includes('thương nguyên') ||
      nameText.includes('thôn phệ') ||
      nameText.includes('già thiên') ||
      nameText.includes('kiếm lai') ||
      nameText.includes('đấu la');

    return {
      id: m._id || slug,
      title: m.name,
      originalTitle: m.origin_name || m.name,
      slug: m.slug || slug,
      category: isChinese ? 'hh3d' : 'anime',
      genres: categories,
      posterUrl: formatImg(m.poster_url || m.thumb_url),
      backdropUrl: formatImg(m.thumb_url || m.poster_url),
      rating: m.tmdb?.vote_average ? Number(m.tmdb.vote_average.toFixed(1)) : 8.5,
      ratingCount: m.tmdb?.vote_count || 0,
      releaseYear: m.year || 2024,
      status: epStr.toLowerCase().includes('hoàn') ? 'completed' : 'ongoing',
      totalEpisodes: 0,
      currentEpisode: currentEp,
      views: m.view || 0,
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
    // ── FEATURED MODE: Danh sách curated phim hot nhất ──
    if (isFeatured) {
      let slugsToFetch: string[];
      if (category === 'hh3d') {
        slugsToFetch = FEATURED_HH3D_SLUGS;
      } else if (category === 'anime') {
        slugsToFetch = FEATURED_ANIME_SLUGS;
      } else {
        // Xen kẽ HH3D và Anime
        const maxEach = Math.ceil(limit / 2);
        slugsToFetch = [
          ...FEATURED_HH3D_SLUGS.slice(0, maxEach + 2),
          ...FEATURED_ANIME_SLUGS.slice(0, maxEach + 2),
        ];
      }

      // Fetch song song tất cả chi tiết phim
      const results = await Promise.allSettled(
        slugsToFetch.map((slug) => fetchMovieDetail(slug))
      );

      const movies = results
        .filter((r): r is PromiseFulfilledResult<Movie> =>
          r.status === 'fulfilled' && r.value !== null
        )
        .map((r) => r.value)
        .filter((m): m is Movie => m !== null);

      // Lọc theo category nếu cần
      const filtered = category === 'all' ? movies : movies.filter((m) => m.category === category);

      // Xếp theo lượt xem thật (views) từ phimapi — view nhiều nhất lên #1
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

    // ── NORMAL MODE ──
    const data = await fetchRealMoviesList(category, page, limit);
    const viewResults = await Promise.allSettled(
      data.movies.map((m) => fetchViewCount(m.slug))
    );
    const moviesWithViews = data.movies.map((movie, idx) => {
      const result = viewResults[idx];
      const view = result.status === 'fulfilled' ? result.value : 0;
      return { ...movie, views: view };
    });

    return NextResponse.json({
      success: true,
      movies: moviesWithViews,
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
