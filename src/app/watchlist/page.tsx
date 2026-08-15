'use client';

import React from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { getAllMovies } from '@/data/movies';
import { MovieCard } from '@/components/MovieCard';
import { Bookmark, Sparkles, Film } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function WatchlistPage() {
  const { watchlist } = useUser();
  const allMovies = getAllMovies();

  const savedMovies = allMovies.filter((m) => watchlist.includes(m.id));

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-subtle)',
        paddingBottom: '20px',
        marginBottom: '32px',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '9px',
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Bookmark size={20} color="#fff" fill="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', textTransform: 'uppercase' }}>
              Thư Viện Phim Đã Lưu
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Danh sách các bộ phim bạn đã đánh dấu ({savedMovies.length} bộ phim)
            </p>
          </div>
        </div>
      </div>

      {savedMovies.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-xl)',
          border: '1px dashed var(--border-subtle)',
        }}>
          <Bookmark size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>
            Thư viện của bạn đang trống
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Hãy bấm vào biểu tượng Bookmark trên poster để lưu lại những bộ phim yêu thích của bạn!
          </p>
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 24px',
              borderRadius: '999px',
              background: '#06b6d4',
              color: '#000',
              fontWeight: 800,
              fontSize: '13px',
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
