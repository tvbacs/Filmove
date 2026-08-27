'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';
import { Bookmark, Loader2 } from 'lucide-react';

export default function WatchlistPage() {
  const { watchlist, purgeStaleWatchlistIds } = useUser();
  const [savedMovies, setSavedMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!watchlist || watchlist.length === 0) {
      setSavedMovies([]);
      setIsLoading(false);
      return;
    }

    let isCancelled = false;

    async function loadWatchlistMovies() {
      setIsLoading(true);
      try {
        // 1. Tải danh sách phim phổ biến để khớp nhanh
        const [data1, data2] = await Promise.all([
          fetch('/api/movies?category=all&page=1&limit=60').then((r) => r.json()).catch(() => ({})),
          fetch('/api/movies?category=all&page=2&limit=60').then((r) => r.json()).catch(() => ({})),
        ]);

        const allMovies: Movie[] = [
          ...(data1?.movies || data1?.data || []),
          ...(data2?.movies || data2?.data || []),
        ];

        const uniqueMap = new Map<string, Movie>();
        allMovies.forEach((m) => {
          if (m.id) uniqueMap.set(String(m.id), m);
          if (m.slug) uniqueMap.set(String(m.slug), m);
        });

        const matched: Movie[] = [];
        const seen = new Set<string>();
        const unmatchedKeys: string[] = [];

        watchlist.forEach((savedKey) => {
          const keyStr = String(savedKey);
          const found =
            uniqueMap.get(keyStr) ||
            [...uniqueMap.values()].find((m) => m.slug === keyStr || String(m.id) === keyStr);
          if (found && !seen.has(found.id)) {
            seen.add(found.id);
            matched.push(found);
          } else if (!found) {
            unmatchedKeys.push(keyStr);
          }
        });

        // 2. Fetch chi tiết riêng cho những phim chưa tìm thấy trong batch đầu
        if (unmatchedKeys.length > 0) {
          const individualFetches = await Promise.all(
            unmatchedKeys.map(async (key) => {
              try {
                const res = await fetch(`/api/movies/${encodeURIComponent(key)}`);
                if (!res.ok) return null;
                const json = await res.json();
                return json?.data || json?.movie || null;
              } catch {
                return null;
              }
            })
          );

          individualFetches.forEach((m) => {
            if (m && m.id && !seen.has(m.id)) {
              seen.add(m.id);
              matched.push(m);
            }
          });
        }

        if (!isCancelled) {
          setSavedMovies(matched);
          // Dọn sạch các ID cũ/không hợp lệ khỏi watchlist và Supabase
          const validIds = matched.map((m) => m.id).filter(Boolean);
          if (validIds.length < watchlist.length) {
            purgeStaleWatchlistIds(validIds);
          }
        }
      } catch (err) {
        console.error('Error loading watchlist movies:', err);
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    loadWatchlistMovies();

    return () => {
      isCancelled = true;
    };
  }, [watchlist, purgeStaleWatchlistIds]);

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header Căn Giữa */}
      <div style={{
        textAlign: 'center',
        marginBottom: '16px',
      }}>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 900,
          color: '#ffffff',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginBottom: '6px',
        }}>
          Thư Viện Phim Đã Lưu
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
          {isLoading ? 'Đang tải...' : `${savedMovies.length} bộ phim trong thư viện của bạn`}
        </p>
      </div>

      {/* Dòng Mẹo Tinh Gọn (Không Icon, Không Background) */}
      <p style={{
        textAlign: 'center',
        fontSize: '13px',
        color: '#94a3b8',
        marginBottom: '36px',
        lineHeight: 1.5,
      }}>
        <span style={{ color: '#f59e0b', fontWeight: 700 }}>Mẹo:</span> Lưu phim vào Thư Viện để hệ thống tự động theo dõi và đẩy thông báo ngay khi phim ra mắt tập mới nhất!
      </p>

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
          border: 'none',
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
        <div className="watchlist-movies-grid">
          {savedMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
