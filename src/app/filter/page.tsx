'use client';

import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';
import { Filter, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { useUser } from '@/context/UserContext';

export const dynamic = 'force-dynamic';

// Thể loại thật từ phimapi.com (name hiển thị + slug để gọi API)
const GENRE_LIST = [
  { name: 'Hành Động', slug: 'hanh-dong' },
  { name: 'Phiêu Lưu', slug: 'phieu-luu' },
  { name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { name: 'Tâm Lý', slug: 'tam-ly' },
  { name: 'Chính Kịch', slug: 'chinh-kich' },
  { name: 'Hài Hước', slug: 'hai-huoc' },
  { name: 'Tình Cảm', slug: 'tinh-cam' },
  { name: 'Cổ Trang', slug: 'co-trang' },
  { name: 'Võ Thuật', slug: 'vo-thuat' },
  { name: 'Khoa Học', slug: 'khoa-hoc' },
  { name: 'Kinh Dị', slug: 'kinh-di' },
  { name: 'Thần Thoại', slug: 'than-thoai' },
  { name: 'Học Đường', slug: 'hoc-duong' },
  { name: 'Gia Đình', slug: 'gia-dinh' },
  { name: 'Lịch Sử', slug: 'lich-su' },
  { name: 'Bí Ẩn', slug: 'bi-an' },
];

const IMAGE_CDN = 'https://phimimg.com';
const API_BASE = 'https://phimapi.com';

function formatImg(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${IMAGE_CDN}${url.startsWith('/') ? url : '/' + url}`;
}

function mapApiItem(item: any): Movie {
  const epStr = item.episode_current || '';
  const isCompleted = epStr.toLowerCase().includes('hoàn') || epStr.toLowerCase().includes('full');
  const nums = epStr.match(/\d+/g);
  const currentEp = nums ? parseInt(nums[nums.length - 1], 10) : 1;
  const genres: string[] = Array.isArray(item.category) ? item.category.map((c: any) => c.name) : [];
  const countries: string[] = Array.isArray(item.country) ? item.country.map((c: any) => c.name) : [];
  const countryStr = countries.join(' ').toLowerCase();
  const isChinese = countryStr.includes('trung quốc') || countryStr.includes('china');

  return {
    id: item._id || item.slug,
    slug: item.slug,
    title: item.name,
    originalTitle: item.origin_name || item.name,
    posterUrl: formatImg(item.poster_url || item.thumb_url || ''),
    backdropUrl: formatImg(item.thumb_url || item.poster_url || ''),
    rating: item.tmdb?.vote_average || 8.5,
    ratingCount: item.tmdb?.vote_count || 0,
    releaseYear: item.year || 2024,
    genres,
    overview: `${item.name} (${item.origin_name || ''}).`,
    category: isChinese ? 'hh3d' : 'anime',
    status: isCompleted ? 'completed' : 'ongoing',
    totalEpisodes: 0,
    currentEpisode: currentEp,
    views: item.view || 0,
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
  const [sortBy, setSortBy] = useState<'modified' | 'views' | 'newest'>('modified');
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
  }, [category, genreSlug, status, sortBy]);

  // Fetch phim từ API theo genre slug thật
  const fetchMovies = useCallback(async () => {
    setIsLoading(true);
    try {
      let url = '';
      // type param: hoat-hinh cho HH3D, phim-bo hoặc rỗng cho anime/all
      const typeParam = category === 'hh3d' ? 'hoat-hinh' : category === 'anime' ? 'phim-bo' : '';
      const sortParam = sortBy === 'newest' ? 'year' : sortBy === 'views' ? '_id' : 'modified.time';

      if (genreSlug !== 'all') {
        // Lọc theo thể loại cụ thể
        url = `${API_BASE}/v1/api/the-loai/${genreSlug}?page=${currentPage}&limit=24&sort_field=${sortParam}`;
        if (typeParam) url += `&type=${typeParam}`;
      } else if (typeParam) {
        // Lọc theo loại phim (hoat-hinh / phim-bo)
        url = `${API_BASE}/v1/api/danh-sach/${typeParam}?page=${currentPage}&limit=24&sort_field=${sortParam}`;
      } else {
        // Tất cả
        url = `${API_BASE}/v1/api/danh-sach/phim-bo?page=${currentPage}&limit=24&sort_field=${sortParam}`;
      }

      const res = await fetch(url);
      const json = await res.json();

      if (json.status && Array.isArray(json.data?.items)) {
        let items: Movie[] = json.data.items.map(mapApiItem);

        // Lọc status client-side nếu cần
        if (status === 'ongoing') {
          items = items.filter(m => m.status === 'ongoing');
        } else if (status === 'completed') {
          items = items.filter(m => m.status === 'completed');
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
  }, [category, genreSlug, status, sortBy, currentPage]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const handleReset = () => {
    setCategory('all');
    setGenreSlug('all');
    setStatus('all');
    setSortBy('modified');
    setCurrentPage(1);
  };

  const btnStyle = (active: boolean) => ({
    padding: '6px 16px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 800 as const,
    background: active ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1a1a1a',
    color: active ? '#000' : 'var(--text-secondary)',
    border: 'none',
    cursor: 'pointer' as const,
    boxShadow: active ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
    transition: 'all 0.2s',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '9px',
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(245, 158, 11, 0.45)',
          }}>
            <Filter size={18} color="#000" />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', textTransform: 'uppercase' }}>
              Bộ Lọc Phim Đa Năng
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Kho phim hơn 3.500+ bộ phim Anime & Hoạt hình 3D cập nhật liên tục
            </p>
          </div>
        </div>

        <button onClick={handleReset} style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '8px 16px', borderRadius: '999px', background: '#121212',
          border: 'none', color: 'var(--text-secondary)', fontSize: '13px',
          fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}>
          <RotateCcw size={14} /> Đặt Lại Bộ Lọc
        </button>
      </div>

      {/* Filter Panel */}
      <div style={{
        background: '#121212', borderRadius: 'var(--radius-lg)',
        padding: '24px', marginBottom: '36px',
        display: 'flex', flexDirection: 'column', gap: '18px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
      }}>
        {/* 1. Phân Loại */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', width: '90px' }}>
            Phân Loại:
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', width: '90px', marginTop: '6px' }}>
            Thể Loại:
          </span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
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

        {/* 3. Tình Trạng & Sắp Xếp */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', width: '90px' }}>
            Tình Trạng:
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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

          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', marginLeft: '20px' }}>
            Sắp Xếp:
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { id: 'modified', label: 'Mới Cập Nhật' },
              { id: 'newest', label: 'Mới Nhất' },
            ].map((s) => (
              <button key={s.id} onClick={() => setSortBy(s.id as any)}
                style={btnStyle(sortBy === s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>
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
          background: '#121212', borderRadius: 'var(--radius-lg)',
          color: 'var(--text-muted)', fontSize: '14px',
        }}>
          Không có bộ phim nào thỏa mãn điều kiện lọc. Vui lòng chọn lại!
        </div>
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '18px',
          }}>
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
