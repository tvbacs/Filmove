'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';
import { Bookmark, Loader2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function WatchlistPage() {
  const { watchlist, toggleWatchlist } = useUser();
  const [savedMovies, setSavedMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (watchlist.length === 0) {
      setSavedMovies([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    // Tải nhiều trang từ API để tìm đủ tất cả phim đã lưu
    Promise.all([
      fetch('/api/movies?category=all&page=1&limit=60').then(r => r.json()),
      fetch('/api/movies?category=all&page=2&limit=60').then(r => r.json()),
    ])
      .then(([data1, data2]) => {
        const allMovies: Movie[] = [
          ...(data1?.movies || []),
          ...(data2?.movies || []),
        ];

        // Loại bỏ trùng lặp
        const uniqueMap = new Map<string, Movie>();
        allMovies.forEach((m) => {
          if (!uniqueMap.has(m.id)) uniqueMap.set(m.id, m);
          if (!uniqueMap.has(m.slug)) uniqueMap.set(m.slug, m);
        });

        // Khớp với watchlist (có thể lưu bằng id hoặc slug)
        const matched: Movie[] = [];
        const seen = new Set<string>();

        watchlist.forEach((savedKey) => {
          const byId = uniqueMap.get(savedKey);
          const bySlug = byId ?? [...uniqueMap.values()].find(m => m.slug === savedKey || m.id === savedKey);
          const found = byId || bySlug;
          if (found && !seen.has(found.id)) {
            seen.add(found.id);
            matched.push(found);
          }
        });

        setSavedMovies(matched);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [watchlist]);

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        paddingBottom: '20px',
        marginBottom: '32px',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 16px rgba(245,158,11,0.4)',
          }}>
            <Bookmark size={22} color="#fff" fill="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', letterSpacing: '-0.3px' }}>
              Thư Viện Phim Đã Lưu
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {isLoading ? 'Đang tải...' : `${savedMovies.length} bộ phim trong thư viện của bạn`}
            </p>
          </div>
        </div>
      </div>

      {/* Hint Box Thông Báo Tập Mới */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(245, 158, 11, 0.04))',
        border: '1px solid rgba(245, 158, 11, 0.3)',
        borderRadius: '12px',
        padding: '12px 18px',
        marginBottom: '28px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
      }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          background: 'rgba(245, 158, 11, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Bookmark size={17} color="#f59e0b" fill="#f59e0b" />
        </div>
        <div style={{ flex: 1, fontSize: '13px', color: '#e2e8f0', lineHeight: 1.45 }}>
          <strong style={{ color: '#f59e0b' }}>Mẹo:</strong> Lưu phim vào Thư Viện để hệ thống tự động theo dõi và đẩy thông báo ngay khi phim ra mắt tập mới nhất!
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '80px 0', gap: '12px' }}>
          <Loader2 size={28} color="#f59e0b" style={{ animation: 'spin 1s linear infinite' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Đang tải thư viện phim...</span>
        </div>
      ) : watchlist.length === 0 || savedMovies.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 'var(--radius-xl)',
          border: '1px dashed rgba(255,255,255,0.1)',
        }}>
          <Bookmark size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>
            Thư viện của bạn đang trống
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px', maxWidth: '420px', margin: '0 auto 20px', lineHeight: 1.5 }}>
            Nhấn vào biểu tượng <Bookmark size={14} color="#f59e0b" fill="#f59e0b" style={{ display: 'inline', verticalAlign: 'middle', margin: '0 2px' }} /> trên phim để lưu và nhận thông báo ngay khi có tập mới!
          </p>
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 24px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: '#000',
              fontWeight: 800,
              fontSize: '13px',
              textDecoration: 'none',
            }}
          >
            Khám Phá Phim Ngay
          </Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '18px',
        }}>
          {savedMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
