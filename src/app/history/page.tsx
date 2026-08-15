'use client';

import React from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { History, Play, Trash2, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function HistoryPage() {
  const { watchHistory } = useUser();

  const handleClearHistory = () => {
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử xem không?')) {
      localStorage.removeItem('filmove_watch_history');
      window.location.reload();
    }
  };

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
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <History size={20} color="#000" />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', textTransform: 'uppercase' }}>
              Lịch Sử Xem Phim
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Tiến độ xem dở các tập phim gần đây ({watchHistory.length} tập)
            </p>
          </div>
        </div>

        {watchHistory.length > 0 && (
          <button
            onClick={handleClearHistory}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(239, 68, 68, 0.18)',
              border: 'none',
              color: '#f87171',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.18)';
            }}
          >
            <Trash2 size={14} /> Xóa Lịch Sử
          </button>
        )}
      </div>

      {watchHistory.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-xl)',
          border: 'none',
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
        }}>
          <History size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>
            Bạn chưa xem bộ phim nào gần đây
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Hãy chọn một bộ phim hấp dẫn để bắt đầu theo dõi tiến độ xem nhé!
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
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '16px',
        }}>
          {watchHistory.map((item) => (
            <div
              key={`${item.movieSlug}-${item.episodeNumber}`}
              style={{
                display: 'flex',
                gap: '14px',
                padding: '12px',
                borderRadius: 'var(--radius-lg)',
                background: '#121212',
                border: 'none',
                boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                alignItems: 'center',
              }}
            >
              <div style={{
                width: '70px',
                height: '95px',
                borderRadius: '8px',
                backgroundImage: `url(${item.posterUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                flexShrink: 0,
                position: 'relative',
              }}>
                <Link
                  href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '8px',
                  }}
                >
                  <Play size={20} fill="#fff" color="#fff" />
                </Link>
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: 800,
                  color: '#fff',
                  lineHeight: 1.3,
                  marginBottom: '4px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {item.movieTitle}
                </h4>
                <div style={{ fontSize: '12px', color: '#06b6d4', fontWeight: 700, marginBottom: '6px' }}>
                  Tập {item.episodeNumber} • Đã xem {Math.floor(item.currentTimeSeconds / 60)} phút
                </div>

                {/* Progress Bar */}
                <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden', marginBottom: '10px' }}>
                  <div style={{
                    width: `${Math.min(100, Math.round((item.currentTimeSeconds / (item.durationSeconds || 1)) * 100))}%`,
                    height: '100%',
                    background: 'linear-gradient(to right, #06b6d4, #3b82f6)',
                  }} />
                </div>

                <Link
                  href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '12px',
                    fontWeight: 800,
                    color: '#38bdf8',
                  }}
                >
                  Xem Tiếp <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
