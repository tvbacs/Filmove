'use client';

import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';
import { Filter, RotateCcw, ChevronLeft, ChevronRight, ArrowUpDown, Calendar, Star, Eye } from 'lucide-react';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle, isMovieItem, TOP_POPULAR_ANIME_MOVIE_SLUGS, TOP_POPULAR_HH3D_MOVIE_SLUGS } from '@/services/movieApi';

// ════════════════════════════════════════════════════════════════════════════
// DANH SÁCH THỂ LOẠI RIÊNG BIỆT CHO HOẠT HÌNH 3D & ANIME NHẬT BẢN
// ════════════════════════════════════════════════════════════════════════════
const HH3D_GENRES = [
  { name: 'Võ Thuật (Tu Tiên)', slug: 'vo-thuat', keywords: ['tu tiên', 'võ thuật', 'tiên hiệp', 'tu chân'] },
  { name: 'Viễn Tưởng (Huyền Huyễn)', slug: 'vien-tuong', keywords: ['huyền huyễn', 'viễn tưởng', 'dị giới'] },
  { name: 'Kiếm Hiệp', slug: 'kiem-hiep', keywords: ['kiếm hiệp', 'giang hồ', 'kiếm'] },
  { name: 'Cổ Trang', slug: 'co-trang', keywords: ['cổ trang', 'hoàng gia', 'cung đình'] },
  { name: 'Trùng Sinh / Tái Sinh', slug: 'trung-sinh', keywords: ['trùng sinh', 'tái sinh', 'trọng sinh'] },
  { name: 'Hành Động', slug: 'hanh-dong', keywords: ['hành động', 'action'] },
  { name: 'Phiêu Lưu', slug: 'phieu-luu', keywords: ['phiêu lưu', 'adventure'] },
  { name: 'Hài Hước', slug: 'hai-huoc', keywords: ['hài hước', 'comedy'] },
  { name: 'Thần Thoại', slug: 'than-thoai', keywords: ['thần thoại', 'thần linh', 'yêu ma'] },
];

const ANIME_GENRES = [
  { name: 'Isekai (Chuyển Sinh)', slug: 'isekai', keywords: ['isekai', 'chuyển sinh', 'trọng sinh', 'thế giới khác', 'tái sinh'] },
  { name: 'Hành Động (Shounen)', slug: 'hanh-dong', keywords: ['hành động', 'shounen', 'action'] },
  { name: 'Phép Thuật (Fantasy)', slug: 'phep-thuat', keywords: ['phép thuật', 'fantasy', 'ma pháp', 'ma thuật'] },
  { name: 'Học Đường', slug: 'hoc-duong', keywords: ['học đường', 'school', 'học sinh'] },
  { name: 'Tình Cảm (Romance)', slug: 'tinh-cam', keywords: ['tình cảm', 'romance', 'lãng mạn', 'hẹn hò'] },
  { name: 'Trinh Thám / Bí Ẩn', slug: 'trinh-tham', keywords: ['trinh thám', 'bí ẩn', 'mystery', 'thám tử'] },
  { name: 'Đời Thường (Slice of Life)', slug: 'doi-thuong', keywords: ['đời thường', 'slice of life', 'hài hước'] },
  { name: 'Kinh Dị (Horror)', slug: 'kinh-di', keywords: ['kinh dị', 'horror', 'rùng rợn', 'quái vật'] },
  { name: 'Khoa Học Viễn Tưởng (Sci-Fi)', slug: 'khoa-hoc', keywords: ['khoa học', 'sci-fi', 'viễn tưởng', 'robot', 'mecha'] },
  { name: 'Thể Thao', slug: 'the-thao', keywords: ['thể thao', 'sports', 'bóng đá', 'bóng chuyền', 'bóng rổ'] },
  { name: 'Phiêu Lưu', slug: 'phieu-luu', keywords: ['phiêu lưu', 'adventure'] },
  { name: 'Hài Hước', slug: 'hai-huoc', keywords: ['hài hước', 'comedy'] },
];

const ALL_GENRES = [
  { name: 'Isekai (Chuyển Sinh)', slug: 'isekai', keywords: ['isekai', 'chuyển sinh', 'trọng sinh', 'thế giới khác'] },
  { name: 'Võ Thuật (Tu Tiên)', slug: 'vo-thuat', keywords: ['tu tiên', 'võ thuật', 'tiên hiệp'] },
  { name: 'Hành Động (Shounen)', slug: 'hanh-dong', keywords: ['hành động', 'shounen', 'action'] },
  { name: 'Phép Thuật (Fantasy)', slug: 'phep-thuat', keywords: ['phép thuật', 'fantasy', 'ma pháp'] },
  { name: 'Viễn Tưởng (Huyền Huyễn)', slug: 'vien-tuong', keywords: ['huyền huyễn', 'viễn tưởng'] },
  { name: 'Kiếm Hiệp', slug: 'kiem-hiep', keywords: ['kiếm hiệp', 'giang hồ'] },
  { name: 'Cổ Trang', slug: 'co-trang', keywords: ['cổ trang'] },
  { name: 'Học Đường', slug: 'hoc-duong', keywords: ['học đường', 'school'] },
  { name: 'Tình Cảm (Romance)', slug: 'tinh-cam', keywords: ['tình cảm', 'romance'] },
  { name: 'Trinh Thám / Bí Ẩn', slug: 'trinh-tham', keywords: ['trinh thám', 'bí ẩn'] },
  { name: 'Hài Hước', slug: 'hai-huoc', keywords: ['hài hước', 'comedy'] },
  { name: 'Phiêu Lưu', slug: 'phieu-luu', keywords: ['phiêu lưu', 'adventure'] },
  { name: 'Kinh Dị (Horror)', slug: 'kinh-di', keywords: ['kinh dị', 'horror'] },
  { name: 'Khoa Học', slug: 'khoa-hoc', keywords: ['khoa học', 'sci-fi'] },
  { name: 'Thần Thoại', slug: 'than-thoai', keywords: ['thần thoại'] },
  { name: 'Thể Thao', slug: 'the-thao', keywords: ['thể thao', 'sports'] },
];

const YEAR_LIST = [
  { id: 'all', label: 'Tất Cả Năm' },
  { id: '2026', label: '2026' },
  { id: '2025', label: '2025' },
  { id: '2024', label: '2024' },
  { id: '2023', label: '2023' },
  { id: '2022', label: '2022' },
  { id: '2021', label: '2021' },
  { id: '2020', label: '2020' },
  { id: 'before_2020', label: 'Cũ Hơn' },
];

const IMAGE_CDN = 'https://phimimg.com';
const API_BASE = 'https://phimapi.com';

function formatImg(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${IMAGE_CDN}${url.startsWith('/') ? url : '/' + url}`;
}

function detectCategory(
  name: string,
  originName: string,
  categories: any[],
  countries: any[]
): 'hh3d' | 'anime' {
  const text = `${name} ${originName} ${JSON.stringify(categories)} ${JSON.stringify(countries)}`.toLowerCase();
  
  if (text.includes('nhật bản') || text.includes('japan') || text.includes('nhat-ban')) {
    return 'anime';
  }

  if (
    text.includes('trung quốc') ||
    text.includes('china') ||
    text.includes('trung-quoc') ||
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

function mapApiItem(item: any, selectedCategory?: 'all' | 'hh3d' | 'anime'): Movie {
  const epStr = item.episode_current || '';
  const isCompleted = epStr.toLowerCase().includes('hoàn') || epStr.toLowerCase().includes('full');
  const nums = epStr.match(/\d+/g);
  const currentEp = nums ? parseInt(nums[nums.length - 1], 10) : 1;
  const genres: string[] = Array.isArray(item.category) ? item.category.map((c: any) => c.name) : [];
  const countries: string[] = Array.isArray(item.country) ? item.country.map((c: any) => c.name) : [];

  let finalCategory: 'hh3d' | 'anime';
  if (selectedCategory === 'hh3d') {
    finalCategory = 'hh3d';
  } else if (selectedCategory === 'anime') {
    finalCategory = 'anime';
  } else {
    finalCategory = detectCategory(item.name || '', item.origin_name || '', item.category || [], item.country || []);
  }

  const finalTitle = normalizeMovieTitle(item.slug, item.name);

  return {
    id: item._id || item.slug,
    slug: item.slug,
    title: finalTitle,
    originalTitle: item.origin_name || item.name,
    posterUrl: formatImg(item.poster_url || item.thumb_url || ''),
    backdropUrl: formatImg(item.thumb_url || item.poster_url || ''),
    rating: item.tmdb?.vote_average || 8.5,
    ratingCount: item.tmdb?.vote_count || 120,
    releaseYear: item.year || 2024,
    genres,
    overview: `${finalTitle} (${item.origin_name || ''}).`,
    category: finalCategory,
    status: isCompleted ? 'completed' : 'ongoing',
    totalEpisodes: 0,
    currentEpisode: currentEp,
    views: typeof item.view === 'number' ? item.view : (item.tmdb?.vote_count ? item.tmdb.vote_count * 150 : 25000),
    director: '',
    studio: '',
    isHot: false,
    isSpotlight: false,
    episodes: [],
  } as Movie;
}

function FilterContent() {
  const searchParams = useSearchParams();
  const { activeCategory } = useUser();

  const urlCategory = searchParams.get('category') as 'all' | 'hh3d' | 'anime' | null;
  const urlGenre = searchParams.get('genre');

  const [category, setCategory] = useState<'all' | 'hh3d' | 'anime'>(urlCategory || activeCategory || 'all');
  const [movieFormat, setMovieFormat] = useState<'all' | 'series' | 'movie'>('all');
  const [genreSlug, setGenreSlug] = useState<string>(urlGenre || 'all');
  const [status, setStatus] = useState<'all' | 'ongoing' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'modified' | 'views' | 'rating' | 'name_asc' | 'name_desc' | 'year_desc'>('modified');
  const [releaseYear, setReleaseYear] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Đồng bộ searchParams URL khi người dùng vào từ link Header hoặc link ngoài
  useEffect(() => {
    if (urlCategory) {
      setCategory(urlCategory);
    }
    if (urlGenre) {
      setGenreSlug(urlGenre);
    }
  }, [urlCategory, urlGenre]);

  // Lấy danh sách thể loại hiển thị tương ứng với Category đang chọn
  const activeGenreList = category === 'hh3d' ? HH3D_GENRES : category === 'anime' ? ANIME_GENRES : ALL_GENRES;

  // Reset trang khi đổi filter
  useEffect(() => {
    setCurrentPage(1);
  }, [category, movieFormat, genreSlug, status, sortBy, releaseYear]);

  // Fetch phim từ API chuẩn xác theo phân loại HH3D Trung / Anime Nhật Bản & Định dạng
  const fetchMovies = useCallback(async () => {
    setIsLoading(true);
    try {
      let url = '';
      let sortParam = 'modified.time';
      if (sortBy === 'year_desc') sortParam = 'year';
      else if (sortBy === 'views') sortParam = '_id';

      const countryParam = category === 'hh3d' ? 'trung-quoc' : category === 'anime' ? 'nhat-ban' : '';

      // Kiểm tra xem genreSlug có phải là thể loại đặc thù (Isekai, Phép thuật, Kiếm hiệp, Trùng sinh)
      const specialKeywords: Record<string, string[]> = {
        'isekai': ['isekai', 'chuyển sinh', 'trọng sinh', 'thế giới khác', 'tái sinh'],
        'phep-thuat': ['phép thuật', 'fantasy', 'ma pháp', 'ma thuật'],
        'trung-sinh': ['trùng sinh', 'tái sinh', 'trọng sinh'],
        'kiem-hiep': ['kiếm hiệp', 'giang hồ', 'võ hiệp'],
        'trinh-tham': ['trinh thám', 'thám tử', 'bí ẩn'],
        'doi-thuong': ['đời thường', 'slice of life'],
      };

      const isSpecialGenre = Boolean(specialKeywords[genreSlug]);

      if (genreSlug !== 'all' && !isSpecialGenre) {
        url = `${API_BASE}/v1/api/the-loai/${genreSlug}?page=${currentPage}&limit=36&sort_field=${sortParam}`;
        if (countryParam) {
          url += `&country=${countryParam}`;
        }
      } else {
        url = `${API_BASE}/v1/api/the-loai/hoat-hinh?page=${currentPage}&limit=36&sort_field=${sortParam}`;
        if (countryParam) {
          url += `&country=${countryParam}`;
        }
      }

      let rawItems: any[] = [];
      let totalPagesFromApi = 1;
      let totalItemsFromApi = 0;

      if (movieFormat === 'movie') {
        // Lấy danh sách curated slugs tương ứng với phân loại
        const curatedSlugs = category === 'anime'
          ? TOP_POPULAR_ANIME_MOVIE_SLUGS
          : category === 'hh3d'
          ? TOP_POPULAR_HH3D_MOVIE_SLUGS
          : [...TOP_POPULAR_ANIME_MOVIE_SLUGS, ...TOP_POPULAR_HH3D_MOVIE_SLUGS];

        // Quét nhiều trang hoạt hình để lọc toàn bộ Anime Movie / HH3D Movie / OVA / Phim lẻ
        const startP = Math.max(1, (currentPage - 1) * 2 + 1);
        const pagesToFetch = [startP, startP + 1, startP + 2, startP + 3];

        const [resList, curatedDetails] = await Promise.all([
          Promise.all(
            pagesToFetch.map((p) => {
              let pUrl = `${API_BASE}/v1/api/the-loai/hoat-hinh?page=${p}&limit=24&sort_field=${sortParam}`;
              if (countryParam) pUrl += `&country=${countryParam}`;
              return fetch(pUrl)
                .then((r) => r.json())
                .then((d) => d?.data?.items || [])
                .catch(() => []);
            })
          ),
          currentPage === 1
            ? Promise.all(
                curatedSlugs.map(async (slug) => {
                  try {
                    const res = await fetch(`${API_BASE}/phim/${slug}`);
                    if (res.ok) {
                      const json = await res.json();
                      const m = json?.movie;
                      if (m) return { ...m, slug: m.slug || slug };
                    }
                  } catch {}
                  return null;
                })
              ).then((items) => items.filter(Boolean))
            : Promise.resolve([]),
        ]);

        const merged = resList.flat().filter(isMovieItem);
        const scanBySlug = new Map<string, any>();
        merged.forEach((it) => { if (it.slug) scanBySlug.set(it.slug, it); });
        const curatedBySlug = new Map<string, any>();
        curatedDetails.forEach((it: any) => { if (it.slug) curatedBySlug.set(it.slug, it); });

        const curatedOrdered = curatedSlugs
          .map((slug) => scanBySlug.get(slug) || curatedBySlug.get(slug))
          .filter(Boolean);

        const extraMovies = merged.filter(
          (it) => !curatedBySlug.has(it.slug) && !curatedSlugs.includes(it.slug)
        );

        const combined = currentPage === 1 ? [...curatedOrdered, ...extraMovies] : merged;
        const seen = new Set<string>();
        rawItems = combined.filter((it) => {
          if (!it.slug || seen.has(it.slug)) return false;
          seen.add(it.slug);
          return true;
        });

        totalPagesFromApi = 10;
        totalItemsFromApi = Math.max(rawItems.length, curatedSlugs.length);
      } else {
        const res = await fetch(url);
        const json = await res.json();

        if (json.status && Array.isArray(json.data?.items)) {
          rawItems = json.data.items;
          const pagination = json.data?.params?.pagination;
          if (pagination) {
            totalPagesFromApi = Math.min(50, Math.ceil(pagination.totalItems / pagination.totalItemsPerPage));
            totalItemsFromApi = pagination.totalItems || rawItems.length;
          }
        }
      }

      if (rawItems.length > 0) {
        // Nếu là format Series, loại bỏ các phim lẻ thuần túy
        if (movieFormat === 'series') {
          rawItems = rawItems.filter((it) => !isMovieItem(it));
        }

        // Nếu là thể loại đặc thù như Isekai / Tu Tiên / Phép thuật, lọc thông minh theo keywords
        if (isSpecialGenre && specialKeywords[genreSlug]) {
          const kwList = specialKeywords[genreSlug];
          rawItems = rawItems.filter((it: any) => {
            const fullText = `${it.name || ''} ${it.origin_name || ''} ${JSON.stringify(it.category || [])}`.toLowerCase();
            return kwList.some((kw) => fullText.includes(kw));
          });
        } else if (genreSlug !== 'all') {
          rawItems = rawItems.filter((it: any) => {
            const isHoatHinh = it.type === 'hoathinh' || 
              (Array.isArray(it.category) && it.category.some((c: any) => c.slug === 'hoat-hinh' || c.name?.toLowerCase().includes('hoạt hình'))) ||
              it.slug?.includes('3d') ||
              it.name?.toLowerCase().includes('3d');
            return isHoatHinh;
          });
        }

        let items: Movie[] = rawItems.map((it: any) => mapApiItem(it, category));

        // 1. Lọc status (Đang Chiếu / Hoàn Thành)
        if (status === 'ongoing') {
          items = items.filter(m => m.status === 'ongoing');
        } else if (status === 'completed') {
          items = items.filter(m => m.status === 'completed');
        }

        // 2. Lọc theo Năm Phát Hành
        if (releaseYear !== 'all') {
          if (releaseYear === 'before_2020') {
            items = items.filter(m => (m.releaseYear || 2024) < 2020);
          } else {
            const yNum = parseInt(releaseYear, 10);
            items = items.filter(m => m.releaseYear === yNum);
          }
        }

        // 3. Sắp xếp thông minh (Tên A-Z, Tên Z-A, Đánh giá, Lượt xem, Năm)
        if (sortBy === 'name_asc') {
          items.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
        } else if (sortBy === 'name_desc') {
          items.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
        } else if (sortBy === 'rating') {
          items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        } else if (sortBy === 'views') {
          items.sort((a, b) => (b.views || 0) - (a.views || 0));
        } else if (sortBy === 'year_desc') {
          items.sort((a, b) => (b.releaseYear || 0) - (a.releaseYear || 0));
        }

        setMovies(items);
        setTotalPages(totalPagesFromApi);
        setTotalItems(items.length > 0 ? totalItemsFromApi : 0);
      } else {
        setMovies([]);
      }
    } catch (err) {
      console.error('Filter fetch error:', err);
      setMovies([]);
    } finally {
      setIsLoading(false);
    }
  }, [category, movieFormat, genreSlug, status, sortBy, releaseYear, currentPage]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const handleReset = () => {
    setCategory('all');
    setMovieFormat('all');
    setGenreSlug('all');
    setStatus('all');
    setSortBy('modified');
    setReleaseYear('all');
    setCurrentPage(1);
  };

  const btnStyle = (active: boolean) => ({
    padding: '7px 14px',
    borderRadius: '4px',
    fontSize: '12.5px',
    fontWeight: active ? (800 as const) : (600 as const),
    background: active ? '#f59e0b' : 'rgba(255, 255, 255, 0.06)',
    color: active ? '#000000' : '#cbd5e1',
    border: 'none',
    cursor: 'pointer' as const,
    transition: 'all 0.15s ease',
  });

  return (
    <div className="container" style={{ paddingTop: '32px', paddingBottom: '60px' }}>
      {/* Title */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', margin: 0, marginBottom: '4px' }}>
            Lọc Phim
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            Kho phim hơn 3.500+ bộ phim Anime & Hoạt hình 3D cập nhật liên tục
          </p>
        </div>

        <button onClick={handleReset} style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '8px 16px', borderRadius: '4px', background: 'rgba(255, 255, 255, 0.08)',
          border: 'none', color: '#cbd5e1', fontSize: '13px',
          fontWeight: 700, cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#f59e0b'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = '#cbd5e1'; }}
        >
          <RotateCcw size={14} /> Đặt Lại Bộ Lọc
        </button>
      </div>

      {/* KHỐI 1: BỘ LỌC CƠ BẢN (Phân Loại, Thể Loại, Tình Trạng) */}
      <div style={{
        background: 'var(--bg-card)', borderRadius: '6px',
        padding: '20px 24px', marginBottom: '16px',
        display: 'flex', flexDirection: 'column', gap: '16px',
        border: 'none',
      }}>
        {/* 1. Phân Loại */}
        <div className="filter-group-row">
          <span className="filter-group-label">Phân Loại:</span>
          <div className="filter-group-pills">
            {[
              { id: 'anime', label: 'Anime Nhật Bản' },
              { id: 'hh3d', label: 'Hoạt Hình 3D Trung' },
              { id: 'all', label: 'Tất Cả' },
            ].map((c) => (
              <button key={c.id} onClick={() => { setCategory(c.id as any); setGenreSlug('all'); }}
                style={btnStyle(category === c.id)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Định Dạng Phim (Anime Bộ / Movie) */}
        <div className="filter-group-row">
          <span className="filter-group-label">Định Dạng:</span>
          <div className="filter-group-pills">
            {[
              { id: 'all', label: 'Tất Cả Định Dạng' },
              { id: 'series', label: category === 'anime' ? 'Anime Bộ (Trọn Bộ)' : 'Phim Bộ (Series)' },
              { id: 'movie', label: category === 'anime' ? 'Anime Movie (Phim Lẻ)' : 'Phim Lẻ (Movie)' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setMovieFormat(f.id as any)}
                style={btnStyle(movieFormat === f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Thể Loại Riêng Biệt Cho Từng Loại */}
        {category === 'anime' ? (
          <div className="filter-group-row">
            <span className="filter-group-label" style={{ color: '#38bdf8' }}>Thể Loại Anime:</span>
            <div className="filter-group-pills">
              <button onClick={() => setGenreSlug('all')} style={btnStyle(genreSlug === 'all')}>
                Tất Cả Anime
              </button>
              {ANIME_GENRES.map((g) => (
                <button key={g.slug} onClick={() => setGenreSlug(g.slug)}
                  style={btnStyle(genreSlug === g.slug)}>
                  {g.name}
                </button>
              ))}
            </div>
          </div>
        ) : category === 'hh3d' ? (
          <div className="filter-group-row">
            <span className="filter-group-label" style={{ color: '#f59e0b' }}>Thể Loại HH3D:</span>
            <div className="filter-group-pills">
              <button onClick={() => setGenreSlug('all')} style={btnStyle(genreSlug === 'all')}>
                Tất Cả HH3D
              </button>
              {HH3D_GENRES.map((g) => (
                <button key={g.slug} onClick={() => setGenreSlug(g.slug)}
                  style={btnStyle(genreSlug === g.slug)}>
                  {g.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Khi chọn Tất Cả: Tách 2 dòng riêng biệt rõ ràng không gộp chung */}
            <div className="filter-group-row">
              <span className="filter-group-label" style={{ color: '#38bdf8' }}>Thể Loại Anime:</span>
              <div className="filter-group-pills">
                {ANIME_GENRES.map((g) => (
                  <button key={g.slug} onClick={() => { setCategory('anime'); setGenreSlug(g.slug); }}
                    style={btnStyle(genreSlug === g.slug)}>
                    {g.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group-row">
              <span className="filter-group-label" style={{ color: '#f59e0b' }}>Thể Loại HH3D:</span>
              <div className="filter-group-pills">
                {HH3D_GENRES.map((g) => (
                  <button key={g.slug} onClick={() => { setCategory('hh3d'); setGenreSlug(g.slug); }}
                    style={btnStyle(genreSlug === g.slug)}>
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* 3. Tình Trạng */}
        <div className="filter-group-row">
          <span className="filter-group-label">Tình Trạng:</span>
          <div className="filter-group-pills">
            {[
              { id: 'all', label: 'Tất Cả' },
              { id: 'ongoing', label: 'Đang Chiếu' },
              { id: 'completed', label: 'Hoàn Thành' },
            ].map((s) => (
              <button key={s.id} onClick={() => setStatus(s.id as any)}
                style={btnStyle(status === s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KHỐI 2: BỘ LỌC SẮP XẾP & NĂM PHÁT HÀNH (KHỐI RIÊNG PHÍA DƯỚI) */}
      <div style={{
        background: 'var(--bg-card)', borderRadius: 'var(--radius-card, 12px)',
        padding: '20px 24px', marginBottom: '28px',
        display: 'flex', flexDirection: 'column', gap: '16px',
        border: 'none',
      }}>
        {/* Sắp Xếp Theo: Tên A-Z, Tên Z-A, Lượt xem, Đánh giá, Mới nhất */}
        <div className="filter-group-row">
          <span className="filter-group-label">Sắp Xếp:</span>
          <div className="filter-group-pills">
            {[
              { id: 'modified', label: 'Mới Cập Nhật' },
              { id: 'views', label: 'Lượt Xem Nhiều' },
              { id: 'rating', label: 'Đánh Giá Cao' },
              { id: 'name_asc', label: 'Tên A → Z' },
              { id: 'name_desc', label: 'Tên Z → A' },
              { id: 'year_desc', label: 'Năm Mới Nhất' },
            ].map((s) => (
              <button key={s.id} onClick={() => setSortBy(s.id as any)}
                style={btnStyle(sortBy === s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Năm Phát Hành */}
        <div className="filter-group-row">
          <span className="filter-group-label">Năm:</span>
          <div className="filter-group-pills">
            {YEAR_LIST.map((y) => (
              <button key={y.id} onClick={() => setReleaseYear(y.id)}
                style={btnStyle(releaseYear === y.id)}>
                {y.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff' }}>
          Kết Quả Lọc {totalItems > 0 ? `(${totalItems.toLocaleString()} Phim)` : ''}
        </h3>
        {totalPages > 1 && (
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Trang {currentPage} / {totalPages}
          </span>
        )}
      </div>

      {/* Movies Grid */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Đang tải danh sách phim...
        </div>
      ) : movies.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px',
          background: 'var(--bg-card)', borderRadius: 'var(--radius-card, 12px)',
          color: 'var(--text-muted)', fontSize: '14px',
          border: 'none',
        }}>
          Không có bộ phim nào thỏa mãn điều kiện lọc. Vui lòng chọn lại!
        </div>
      ) : (
        <>
          <div className="filter-movies-grid">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {/* Phân Trang */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '36px' }}>
              <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 16px', borderRadius: '8px', fontSize: '13px',
                  fontWeight: 700, background: currentPage === 1 ? 'rgba(255,255,255,0.03)' : '#121212',
                  border: 'none', color: currentPage === 1 ? 'var(--text-muted)' : '#fff',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                <ChevronLeft size={16} /> Trước
              </button>

              {Array.from({ length: Math.min(10, totalPages) }, (_, i) => {
                const pageNum = i + 1;
                const isActive = currentPage === pageNum;
                return (
                  <button key={pageNum} onClick={() => setCurrentPage(pageNum)}
                    style={{
                      width: '36px', height: '36px', borderRadius: '8px', fontSize: '13px',
                      fontWeight: 800,
                      background: isActive ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#121212',
                      border: 'none', color: isActive ? '#000' : 'var(--text-secondary)',
                      boxShadow: isActive ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
                      cursor: 'pointer',
                    }}>
                    {pageNum}
                  </button>
                );
              })}

              <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 16px', borderRadius: '8px', fontSize: '13px',
                  fontWeight: 700,
                  background: currentPage === totalPages ? 'rgba(255,255,255,0.03)' : '#121212',
                  border: 'none', color: currentPage === totalPages ? 'var(--text-muted)' : '#fff',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                Sau <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function FilterPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: '60px 0', color: 'var(--text-muted)' }}>Đang tải bộ lọc...</div>}>
      <FilterContent />
    </Suspense>
  );
}
