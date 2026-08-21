'use client';

import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';
import { Filter, RotateCcw, ChevronLeft, ChevronRight, ArrowUpDown, Calendar, Star, Eye } from 'lucide-react';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle } from '@/services/movieApi';

// Thể loại thật từ phimapi.com (name hiển thị + slug để gọi API)
const GENRE_LIST = [
  { name: 'Hành Động', slug: 'hanh-dong' },
  { name: 'Phiêu Lưu', slug: 'phieu-luu' },
  { name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { name: 'Võ Thuật (Tu Tiên)', slug: 'vo-thuat' },
  { name: 'Cổ Trang', slug: 'co-trang' },
  { name: 'Hài Hước', slug: 'hai-huoc' },
  { name: 'Tình Cảm', slug: 'tinh-cam' },
  { name: 'Thần Thoại', slug: 'than-thoai' },
  { name: 'Tâm Lý', slug: 'tam-ly' },
  { name: 'Chính Kịch', slug: 'chinh-kich' },
  { name: 'Khoa Học', slug: 'khoa-hoc' },
  { name: 'Kinh Dị', slug: 'kinh-di' },
  { name: 'Học Đường', slug: 'hoc-duong' },
  { name: 'Gia Đình', slug: 'gia-dinh' },
  { name: 'Lịch Sử', slug: 'lich-su' },
  { name: 'Bí Ẩn', slug: 'bi-an' },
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

  // Khởi tạo category từ searchParams hoặc context header
  const initCategory = (searchParams.get('category') as 'all' | 'hh3d' | 'anime') || activeCategory || 'all';
  const initGenre = searchParams.get('genre') || 'all';

  const [category, setCategory] = useState<'all' | 'hh3d' | 'anime'>(initCategory);
  const [genreSlug, setGenreSlug] = useState<string>(initGenre);
  const [status, setStatus] = useState<'all' | 'ongoing' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'modified' | 'views' | 'rating' | 'name_asc' | 'name_desc' | 'year_desc'>('modified');
  const [releaseYear, setReleaseYear] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Đồng bộ category từ header context khi mới vào trang
  useEffect(() => {
    if (activeCategory && activeCategory !== 'all') {
      setCategory(activeCategory);
    }
  }, []);

  // Reset trang khi đổi filter
  useEffect(() => {
    setCurrentPage(1);
  }, [category, genreSlug, status, sortBy, releaseYear]);

  // Fetch phim từ API chuẩn xác theo phân loại HH3D Trung / Anime Nhật Bản
  const fetchMovies = useCallback(async () => {
    setIsLoading(true);
    try {
      let url = '';
      let sortParam = 'modified.time';
      if (sortBy === 'year_desc') sortParam = 'year';
      else if (sortBy === 'views') sortParam = '_id';

      const countryParam = category === 'hh3d' ? 'trung-quoc' : category === 'anime' ? 'nhat-ban' : '';

      if (genreSlug !== 'all') {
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

      const res = await fetch(url);
      const json = await res.json();

      if (json.status && Array.isArray(json.data?.items)) {
        let rawItems = json.data.items;
        if (genreSlug !== 'all') {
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
          items.sort((a, b) => a.title.localeCompare(a.title, 'vi'));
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
        const pagination = json.data?.params?.pagination;
        if (pagination) {
          setTotalPages(Math.min(50, Math.ceil(pagination.totalItems / pagination.totalItemsPerPage)));
          setTotalItems(pagination.totalItems);
        }
      } else {
        setMovies([]);
      }
    } catch (err) {
      console.error('Filter fetch error:', err);
      setMovies([]);
    } finally {
      setIsLoading(false);
    }
  }, [category, genreSlug, status, sortBy, releaseYear, currentPage]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const handleReset = () => {
    setCategory('all');
    setGenreSlug('all');
    setStatus('all');
    setSortBy('modified');
    setReleaseYear('all');
    setCurrentPage(1);
  };

  const btnStyle = (active: boolean) => ({
    padding: '6px 14px',
    borderRadius: '8px',
    fontSize: '12.5px',
    fontWeight: 800 as const,
    background: active ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.07)',
    color: active ? '#000000' : '#cbd5e1',
    border: 'none',
    cursor: 'pointer' as const,
    boxShadow: active ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
    transition: 'all 0.15s ease',
  });

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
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
          padding: '8px 16px', borderRadius: '8px', background: '#151821',
          border: '1px solid rgba(255, 255, 255, 0.06)', color: 'var(--text-secondary)', fontSize: '13px',
          fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
          transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#f59e0b'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
        >
          <RotateCcw size={14} /> Đặt Lại Bộ Lọc
        </button>
      </div>

      {/* KHỐI 1: BỘ LỌC CƠ BẢN (Phân Loại, Thể Loại, Tình Trạng) */}
      <div style={{
        background: 'var(--bg-card)', borderRadius: 'var(--radius-card, 12px)',
        padding: '20px 24px', marginBottom: '16px',
        display: 'flex', flexDirection: 'column', gap: '16px',
        border: 'none',
      }}>
        {/* 1. Phân Loại */}
        <div className="filter-group-row">
          <span className="filter-group-label">Phân Loại:</span>
          <div className="filter-group-pills">
            {[
              { id: 'all', label: 'Tất Cả' },
              { id: 'hh3d', label: 'Hoạt Hình 3D Trung' },
              { id: 'anime', label: 'Anime Nhật Bản' },
            ].map((c) => (
              <button key={c.id} onClick={() => { setCategory(c.id as any); setGenreSlug('all'); }}
                style={btnStyle(category === c.id)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Thể Loại */}
        <div className="filter-group-row">
          <span className="filter-group-label">Thể Loại:</span>
          <div className="filter-group-pills">
            <button onClick={() => setGenreSlug('all')} style={btnStyle(genreSlug === 'all')}>
              Tất Cả
            </button>
            {GENRE_LIST.map((g) => (
              <button key={g.slug} onClick={() => setGenreSlug(g.slug)}
                style={btnStyle(genreSlug === g.slug)}>
                {g.name}
              </button>
            ))}
          </div>
        </div>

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
