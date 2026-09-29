'use client';

import React from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Play, Clock, ChevronRight } from 'lucide-react';
import { normalizeMovieTitle } from '@/services/movieApi';

export const ContinueWatchingRow: React.FC = () => {
  const { watchHistory } = useUser();

  // Nếu người dùng chưa có lịch sử xem
  if (!watchHistory || watchHistory.length === 0) {
    return null;
  }

  // Hiển thị tối đa 5 phim gần nhất
  const displayItems = watchHistory.slice(0, 5);

  return (
    <section className="continue-watching-section" style={{ marginBottom: '38px', position: 'relative' }}>
      {/* Section Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={18} color="#f59e0b" />
          <h2 style={{
            fontSize: '16px',
            fontWeight: 800,
            color: '#fff',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            margin: 0,
          }}>
            Tiếp Tục Xem
          </h2>
        </div>

        <Link
          href="/history"
          style={{
            fontSize: '12px',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
            textDecoration: 'none',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          Lịch sử <ChevronRight size={14} />
        </Link>
      </div>

      {/* Fixed Cards Row */}
      <div
        className="continue-watching-scroll-row"
        style={{
          display: 'flex',
          gap: '16px',
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
          paddingBottom: '4px',
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        }}
      >
        {displayItems.map((item) => {
          const progressPercent = Math.min(
            100,
            Math.max(5, Math.round((item.currentTimeSeconds / (item.durationSeconds || 1400)) * 100))
          );

          return (
            <Link
              key={`${item.movieSlug}-${item.episodeNumber}`}
              href={`/watch/${item.movieSlug}/${item.episodeNumber}`}
              style={{
                width: '230px',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                textDecoration: 'none',
                transition: 'transform 0.2s ease',
              }}
              className="continue-watch-card"
            >
              {/* 16:9 Landscape Card with Play Icon & Progress Bar */}
              <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 9.5',
                borderRadius: 'var(--radius-card)',
                overflow: 'hidden',
                background: '#0c0c0c',
                boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
              }}>
                <img
                  src={item.posterUrl}
                  alt={item.movieTitle}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center 20%',
                    display: 'block',
                  }}
                />

                {/* Dark Vignette Overlay */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0, 0, 0, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.2s ease',
                }}
                className="continue-overlay"
                >
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'rgba(0, 0, 0, 0.65)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
                  }}>
                    <Play size={16} fill="#ffffff" color="#ffffff" style={{ marginLeft: '2px' }} />
                  </div>
                </div>

                {/* Bottom Progress Bar */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: 'rgba(0, 0, 0, 0.6)',
                  zIndex: 3,
                }}>
                  <div style={{
                    width: `${progressPercent}%`,
                    height: '100%',
                    background: 'var(--primary, #0680FF)',
                    boxShadow: '0 0 8px var(--primary-glow, rgba(6, 128, 255, 0.8))',
                  }} />
                </div>
              </div>

              {/* Title & Progress info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={item.movieTitle}
                >
                  {normalizeMovieTitle(item.movieSlug, item.movieTitle)}
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                }}>
                  <span>Tập {item.episodeNumber}</span>
                  <span style={{ color: '#f59e0b', fontWeight: 600 }}>{progressPercent}%</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
