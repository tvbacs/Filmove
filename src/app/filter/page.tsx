'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';
import { Filter, RotateCcw, ChevronLeft, ChevronRight, Layers } from 'lucide-react';

export const dynamic = 'force-dynamic';

function FilterContent() {
  const searchParams = useSearchParams();
  const initialGenre = searchParams.get('genre') || 'all';

  const [category, setCategory] = useState<'all' | 'hh3d' | 'anime'>('all');
  const [genre, setGenre] = useState<string>(initialGenre);
  const [status, setStatus] = useState<'all' | 'ongoing' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'views' | 'rating' | 'newest'>('views');
  const [currentPage, setCurrentPage] = useState(1);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [apiGenres, setApiGenres] = useState<string[]>([]);

  // 1. Fetch danh sách thể loại ĐỘNG từ API
  useEffect(() => {
    fetch('/api/genres')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.genres)) {
          setApiGenres(json.genres.map((g: any) => g.name));
        }
      })
      .catch((err) => console.error('Failed to load genres API:', err));
  }, []);

  // 2. Danh sách thể loại thông minh theo phân loại đang chọn
  const dynamicGenres = React.useMemo(() => {
    if (category === 'hh3d') {
      return [
        'Tu Tiên',
        'Huyền Huyễn',
        'Kiếm Hiệp',
        'Trùng Sinh',
        'Cổ Trang',
        'Võ Thuật',
        'Niên Phiên',
        'Hành Động',
        'Phiêu Lưu',
        'Khoa Huyễn',
        'Viễn Tưởng',
        'Hài Hước',
        'Thần Thoại',
      ];
    }
    if (category === 'anime') {
      return [
        'Chuyển Sinh',
        'Isekai',
        'Phép Thuật',
        'Học Đường',
        'Hành Động',
        'Phiêu Lưu',
        'Hài Hước',
        'Tình Cảm',
        'Trinh Thám',
        'Viễn Tưởng',
        'Kinh Dị',
        'Đời Thường',
      ];
    }
    // Tất cả: Lấy toàn bộ từ API động
    if (apiGenres.length > 0) {
      return apiGenres;
    }
    return [
      'Hành Động',
      'Phiêu Lưu',
      'Khoa Học',
      'Tâm Lý',
      'Viễn Tưởng',
      'Hài Hước',
      'Chính Kịch',
      'Tình Cảm',
      'Kinh Dị',
      'Gia Đình',
      'Cổ Trang',
      'Võ Thuật',
    ];
  }, [category, apiGenres]);

  // Reset về trang 1 khi đổi điều kiện lọc
  useEffect(() => {
    setCurrentPage(1);
  }, [category, genre, status, sortBy]);

  // Fetch danh sách phim thật từ API
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${category}&page=${currentPage}&limit=20`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          setMovies(json.movies);
          if (json.totalPages) setTotalPages(Math.min(30, json.totalPages));
          if (json.totalItems) setTotalItems(json.totalItems);
        }
      })
      .catch((err) => console.error('Failed to load filter movies:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [category, currentPage]);

  // Lọc thông minh theo genre và status nếu có chọn
  let displayedMovies = [...movies].filter((m) => {
    if (status !== 'all' && m.status !== status) return false;
    if (genre !== 'all') {
      const gLower = genre.toLowerCase();
      const inGenres = m.genres.some((g) => g.toLowerCase().includes(gLower));
      const inTitle = m.title.toLowerCase().includes(gLower) || (m.originalTitle && m.originalTitle.toLowerCase().includes(gLower));
      const inOverview = m.overview && m.overview.toLowerCase().includes(gLower);
      if (!inGenres && !inTitle && !inOverview) return false;
    }
    return true;
  });

  // Sắp xếp
  if (sortBy === 'views') {
    displayedMovies.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else if (sortBy === 'rating') {
    displayedMovies.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sortBy === 'newest') {
    displayedMovies.sort((a, b) => (b.releaseYear || 2024) - (a.releaseYear || 2024));
  }

  const handleReset = () => {
    setCategory('all');
    setGenre('all');
    setStatus('all');
    setSortBy('views');
    setCurrentPage(1);
  };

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
            width: '36px',
            height: '36px',
            borderRadius: '9px',
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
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

        <button
          onClick={handleReset}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            borderRadius: '999px',
            background: '#121212',
            border: 'none',
            color: 'var(--text-secondary)',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
          }}
        >
          <RotateCcw size={14} /> Đặt Lại Bộ Lọc
        </button>
      </div>

      {/* Filter Options Control Panel */}
      <div style={{
        background: '#121212',
        border: 'none',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        marginBottom: '36px',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
      }}>
        {/* 1. Category */}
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
              <button
                key={c.id}
                onClick={() => {
                  setCategory(c.id as any);
                  setGenre('all');
                }}
                style={{
                  padding: '6px 16px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 800,
                  background: category === c.id ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1a1a1a',
                  color: category === c.id ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: category === c.id ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Genre */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', width: '90px', marginTop: '6px' }}>
            Thể Loại:
          </span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
            <button
              onClick={() => setGenre('all')}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 800,
                background: genre === 'all' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1a1a1a',
                color: genre === 'all' ? '#000' : 'var(--text-secondary)',
                border: 'none',
                cursor: 'pointer',
                boxShadow: genre === 'all' ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              Tất Cả
            </button>
            {dynamicGenres.map((g) => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 800,
                  background: genre === g ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1a1a1a',
                  color: genre === g ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: genre === g ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Status & Sort */}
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
              <button
                key={s.id}
                onClick={() => setStatus(s.id as any)}
                style={{
                  padding: '6px 16px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 800,
                  background: status === s.id ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1a1a1a',
                  color: status === s.id ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: status === s.id ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', marginLeft: '20px' }}>
            Sắp Xếp:
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { id: 'views', label: 'Lượt Xem Nhiều' },
              { id: 'rating', label: 'Đánh Giá Cao' },
              { id: 'newest', label: 'Mới Nhất' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setSortBy(s.id as any)}
                style={{
                  padding: '6px 16px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 800,
                  background: sortBy === s.id ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1a1a1a',
                  color: sortBy === s.id ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: sortBy === s.id ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>
          Kết Quả Lọc ({totalItems > 0 ? totalItems : displayedMovies.length} Phim)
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
          Đang tải danh sách phim từ máy chủ...
        </div>
      ) : displayedMovies.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          background: '#121212',
          borderRadius: 'var(--radius-lg)',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '14px',
        }}>
          Không có bộ phim nào thỏa mãn điều kiện lọc. Vui lòng chọn lại bộ lọc khác!
        </div>
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '18px',
          }}>
            {displayedMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {/* Phân Trang */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '36px' }}>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  background: currentPage === 1 ? 'rgba(255, 255, 255, 0.03)' : '#121212',
                  border: 'none',
                  color: currentPage === 1 ? 'var(--text-muted)' : '#fff',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <ChevronLeft size={16} /> Trước
              </button>

              {Array.from({ length: Math.min(10, totalPages) }, (_, i) => {
                const pageNum = i + 1;
                const isActive = currentPage === pageNum;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 800,
                      background: isActive ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#121212',
                      border: 'none',
                      color: isActive ? '#000000' : 'var(--text-secondary)',
                      boxShadow: isActive ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  background: currentPage === totalPages ? 'rgba(255, 255, 255, 0.03)' : '#121212',
                  border: 'none',
                  color: currentPage === totalPages ? 'var(--text-muted)' : '#fff',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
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
