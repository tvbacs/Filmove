import { NextRequest, NextResponse } from 'next/server';
import { fetchRealMoviesList, TOP_POPULAR_ANIME_SLUGS, TOP_POPULAR_HH3D_SLUGS, calculateHeroHotScore } from '@/services/movieApi';
import { Movie } from '@/types/movie';
import { getMovieBySlug, getMoviesByCategory } from '@/data/movies';

const API_BASE_URL = 'https://phimapi.com';
const IMAGE_CDN_URL = 'https://phimimg.com';

// ════════════════════════════════════════════════════════════
// Danh sách curated các siêu phẩm HH3D & Anime hot nhất
// Fetch dữ liệu thật (ảnh + view) từ phimapi.com/phim/{slug}
// ════════════════════════════════════════════════════════════
const FEATURED_HH3D_SLUGS = [
  'tien-nghich',                          // #1 Tiên Nghịch
  'muc-than-ky',                         // #2 Mục Thần Ký
  'pham-nhan-tu-tien',                   // #3 Phàm Nhân Tu Tiên
  'dau-pha-thuong-khung-phan-5',         // #4 Đấu Phá Thương Khung
  'the-gioi-hoan-my',                    // #5 Thế Giới Hoàn Mỹ
  'gia-thien',                           // #6 Già Thiên
  'thuong-nguyen-do',                    // #7 Thương Nguyên Đồ
  'dau-la-dai-luc-2-tuyet-the-duong-mon', // #8 Đấu La Đại Lục 2
  'thon-phe-tinh-khong',                 // #9 Thôn Phệ Tinh Không
  'quang-am-chi-ngoai',                  // #10 Quang Âm Chi Ngoại
];

const FEATURED_ANIME_SLUGS = [
  'dau-si-lbx',                                         // #1 Đấu Sĩ LBX (Danball Senki)
  'thanh-guom-diet-quy-phan-4-lang-tho-ren',             // #2 Thanh Gươm Diệt Quỷ (Kimetsu no Yaiba)
  'thang-cap-mot-minh-phan-2',                           // #3 Solo Leveling (Tôi Thăng Cấp Một Mình)
  'chu-thuat-hoi-chien-phan-2',                          // #4 Chú Thuật Hồi Chiến (Jujutsu Kaisen)
  'tho-san-quy-2022',                                    // #5 Thợ Săn Quỷ (Chainsaw Man)
  'dao-hai-tac',                                         // #6 One Piece (Đảo Hải Tặc)
  'naruto',                                              // #7 Naruto
  'ta-muon-tro-thanh-chua-te-bong-toi-phan-2',           // #8 Chúa Tể Bóng Tối (The Eminence in Shadow)
  'the-gioi-phep-thuat-hac-tam',                         // #9 Black Clover (Thế Giới Phép Thuật)
  'bleach-huyet-chien-ngan-nam-kiep-nan',                // #10 Bleach: Huyết Chiến Ngàn Năm
  'frieren-phap-su-tien-tang-phan-1',                    // #11 Pháp Sư Tiễn Táng Frieren
];

// ════════════════════════════════════════════════════════════
// Danh sách 4 siêu phẩm Anime Mới Nhất ghim ở Top Phim Đang Hot (Hero)
// ════════════════════════════════════════════════════════════
const HERO_PINNED_ANIME_SLUGS = [
  'cau-va-to-la-hai-thai-cuc-doi-lap-seihantai-na-kimi-to-boku-phan-2', // #1 Cậu Và Tớ Là Hai Thái Cực Đối Lập (Phần 2)
  'oi-troi-toi-da-sai-lam-ve-co-ay',                                   // #2 Ôi Trời, Tôi Đã Sai Lầm Về Cô Ấy
  'tinh-yeu-vo-hinh-noi-man-dem-trong-vat',                            // #3 Tình Yêu Vô Hình Nơi Màn Đêm Trong Vắt
  'bao-mau-bi-mat-cua-tieu-thu',                                       // #4 Bảo Mẫu Bí Mật Của Tiểu Thư
];

function formatImg(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const clean = url.startsWith('/') ? url : `/${url}`;
  return `${IMAGE_CDN_URL}${clean}`;
}

async function fetchMovieDetail(slug: string): Promise<Movie | null> {
  const localMovie = getMovieBySlug(slug);
  try {
    const res = await fetch(`${API_BASE_URL}/phim/${slug}`, {
      next: { revalidate: 7200 },
    });
    if (!res.ok) {
      if (localMovie) return localMovie;
      if (slug === 'quang-am-chi-ngoai') {
        return {
          id: 'quang-am-chi-ngoai',
          title: 'Quang Âm Chi Ngoại',
          originalTitle: 'Beyond the Timescape - Nhĩ Căn',
          slug: 'quang-am-chi-ngoai',
          category: 'hh3d',
          genres: ['Tu Tiên', 'Huyền Huyễn', 'Hành Động'],
          posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
          backdropUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80',
          rating: 9.8,
          ratingCount: 16500,
          releaseYear: 2024,
          status: 'ongoing',
          totalEpisodes: 52,
          currentEpisode: 26,
          views: 7650000,
          overview: 'Thiên đạo sụp đổ, Thần Linh mở mắt nhìn nhân gian. Hứa Thanh bước ra từ tận cùng tuyệt vọng, nghịch thiên cải mệnh vượt qua dòng chảy quang âm!',
          director: 'Tencent Penguin Pictures',
          studio: 'Foch Film',
          isHot: true,
          isSpotlight: true,
          episodes: [],
        } as Movie;
      }
      return null;
    }
    const data = await res.json();
    const m = data?.movie;
    if (!m) return localMovie || null;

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
      nameText.includes('nghịch thiên') ||
      nameText.includes('quang âm')
    );

    const calculatedViews = typeof m.view === 'number' ? m.view : 0;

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
  const isHero = searchParams.get('hero') === 'true';
  const sort = (searchParams.get('sort') || 'popular') as 'popular' | 'latest' | 'top_rated' | 'views' | 'completed' | 'movie';

  try {
    // ── HERO SPOTLIGHT MODE: Top Phim Đang Hot (Hero Section) ──
    // Đánh giá cao + Lượt xem nhiều + Mới nhất
    if (isHero) {
      let heroSlugs: string[] = [];

      if (category === 'hh3d') {
        heroSlugs = [...TOP_POPULAR_HH3D_SLUGS];
      } else if (category === 'anime') {
        heroSlugs = [...TOP_POPULAR_ANIME_SLUGS];
      } else {
        // all: Kết hợp đan xen siêu phẩm cả HH3D và Anime
        const maxLen = Math.max(TOP_POPULAR_ANIME_SLUGS.length, TOP_POPULAR_HH3D_SLUGS.length);
        for (let i = 0; i < maxLen; i++) {
          if (i < TOP_POPULAR_ANIME_SLUGS.length) heroSlugs.push(TOP_POPULAR_ANIME_SLUGS[i]);
          if (i < TOP_POPULAR_HH3D_SLUGS.length) heroSlugs.push(TOP_POPULAR_HH3D_SLUGS[i]);
        }
      }

      // 1. Fetch song song chi tiết các siêu phẩm hàng đầu & dynamic list
      const [curatedDetails, dynamicData] = await Promise.all([
        Promise.allSettled(heroSlugs.slice(0, 30).map((slug) => fetchMovieDetail(slug))),
        fetchRealMoviesList(category, 1, 24, 'popular').catch(() => ({ movies: [] })),
      ]);

      const moviesMap = new Map<string, Movie>();

      // 2. Nạp phim từ local dataset làm nền tảng
      const localCandidates = getMoviesByCategory(category);
      localCandidates.forEach((m) => {
        if (m.slug) moviesMap.set(m.slug, m);
      });

      // 3. Nạp chi tiết curated đã fetch
      curatedDetails.forEach((r) => {
        if (r.status === 'fulfilled' && r.value) {
          moviesMap.set(r.value.slug, r.value);
        }
      });

      // 4. Merge với danh sách dynamic từ API (cập nhật views, tập mới nhất)
      if (dynamicData?.movies && Array.isArray(dynamicData.movies)) {
        dynamicData.movies.forEach((m) => {
          if (m.slug) {
            const existing = moviesMap.get(m.slug);
            if (existing) {
              moviesMap.set(m.slug, {
                ...existing,
                currentEpisode: m.currentEpisode || existing.currentEpisode,
                updatedAt: m.updatedAt || existing.updatedAt,
                views: Math.max(m.views || 0, existing.views || 0),
              });
            } else {
              moviesMap.set(m.slug, m);
            }
          }
        });
      }

      const allCandidates = Array.from(moviesMap.values());

      // Lọc theo category nếu có
      const filtered = category === 'all'
        ? allCandidates
        : allCandidates.filter((m) => m.category === category);

      // Lọc nghiêm ngặt: Đánh giá >= 8.0 và Năm phát hành 2025-2026
      const strictFiltered = filtered.filter((m) => {
        const rating = typeof m.rating === 'number' && !isNaN(m.rating) ? m.rating : 8.5;
        const year = typeof m.releaseYear === 'number' && !isNaN(m.releaseYear) ? m.releaseYear : 2026;
        return rating >= 8.0 && year >= 2025;
      });

      const finalCandidates = strictFiltered.length >= 6
        ? strictFiltered
        : filtered.filter((m) => (typeof m.rating === 'number' && !isNaN(m.rating) ? m.rating : 8.5) >= 8.0);

      // Sắp xếp chuẩn theo Điểm Hot: Đánh giá cao (>=8.0) + Lượt xem nhiều + Mới nhất (2025-2026)
      const sorted = finalCandidates.sort((a, b) => calculateHeroHotScore(b) - calculateHeroHotScore(a));

      return NextResponse.json({
        success: true,
        movies: sorted.slice(0, limit),
        totalPages: 1,
        totalItems: sorted.length,
      });
    }

    // ── FEATURED MODE: Thứ tự cố định chuẩn xác theo danh sách đề cử ──
    if (isFeatured) {
      let candidateSlugs: string[] = [];

      if (category === 'hh3d') {
        candidateSlugs = FEATURED_HH3D_SLUGS;
      } else if (category === 'anime') {
        candidateSlugs = FEATURED_ANIME_SLUGS;
      } else {
        // Tất cả: Lấy đan xen các siêu phẩm hàng đầu
        const maxLen = Math.max(FEATURED_HH3D_SLUGS.length, FEATURED_ANIME_SLUGS.length);
        const combined: string[] = [];
        for (let i = 0; i < maxLen; i++) {
          if (i < FEATURED_HH3D_SLUGS.length) combined.push(FEATURED_HH3D_SLUGS[i]);
          if (i < FEATURED_ANIME_SLUGS.length) combined.push(FEATURED_ANIME_SLUGS[i]);
        }
        candidateSlugs = combined.slice(0, limit);
      }

      // Fetch song song tất cả chi tiết phim
      const results = await Promise.allSettled(
        candidateSlugs.map((slug) => fetchMovieDetail(slug))
      );

      const moviesMap = new Map<string, Movie>();
      results.forEach((r) => {
        if (r.status === 'fulfilled' && r.value !== null) {
          moviesMap.set(r.value.slug, r.value);
        }
      });

      // Giữ đúng thứ tự set cứng theo candidateSlugs
      const orderedList: Movie[] = [];
      for (const slug of candidateSlugs) {
        const found = moviesMap.get(slug);
        if (found) {
          orderedList.push(found);
        }
      }

      const sorted = orderedList.slice(0, limit);

      return NextResponse.json({
        success: true,
        movies: sorted,
        totalPages: 1,
        totalItems: sorted.length,
      });
    }

    // ── NORMAL MODE: Trả thẳng, hỗ trợ các tab Phổ Biến / Mới Nhất / Đánh Giá Cao / Xem Nhiều ──
    const data = await fetchRealMoviesList(category, page, limit, sort);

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
