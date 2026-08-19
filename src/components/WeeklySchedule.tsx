'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { Clock, Play, Eye } from 'lucide-react';
import { formatViewsShort } from '@/utils/format';

const DAYS = [
  { day: 1, label: 'Thứ 2', short: 'T2' },
  { day: 2, label: 'Thứ 3', short: 'T3' },
  { day: 3, label: 'Thứ 4', short: 'T4' },
  { day: 4, label: 'Thứ 5', short: 'T5' },
  { day: 5, label: 'Thứ 6', short: 'T6' },
  { day: 6, label: 'Thứ 7', short: 'T7' },
  { day: 0, label: 'Chủ Nhật', short: 'CN' },
];

export const WeeklySchedule: React.FC = () => {
  const { activeCategory } = useUser();
  const currentDayOfWeek = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState<number>(currentDayOfWeek);
  const [weekSchedule, setWeekSchedule] = useState<Record<number, Movie[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Fetch lịch chiếu thực tế các phim đang phát sóng từ API
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/schedule?category=${activeCategory}`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && json.data) {
          setWeekSchedule(json.data);
        }
      })
      .catch((err) => console.error('Failed to load home weekly schedule:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory]);

  const scheduledMovies = weekSchedule[selectedDay] || [];

  return (
    <div style={{ marginTop: '10px' }}>
      {/* 7 Day Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '8px',
        marginBottom: '20px',
        scrollbarWidth: 'none',
      }}>
        {DAYS.map(({ day, label }) => {
          const isSelected = selectedDay === day;
          const isToday = currentDayOfWeek === day;
          const count = weekSchedule[day]?.length || 0;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                flex: '1 0 100px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: isSelected 
                  ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(217, 119, 6, 0.35))' 
                  : 'var(--bg-card)',
                border: isSelected 
                  ? '1px solid rgba(245, 158, 11, 0.5)' 
                  : '1px solid var(--border-subtle)',
                boxShadow: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.2s',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{
                  fontSize: '13px',
                  fontWeight: 800,
                  color: isSelected ? '#f59e0b' : 'var(--text-secondary)',
                }}>
                  {label}
                </span>
                {isToday && (
                  <span style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#34d399',
                    boxShadow: '0 0 6px #34d399',
                  }} />
                )}
              </div>
              <span style={{
                fontSize: '11px',
                color: isToday ? '#34d399' : 'var(--text-muted)',
                fontWeight: isToday ? 700 : 500,
              }}>
                {isToday ? 'Hôm Nay' : count > 0 && !isLoading ? `${count} Phim` : 'Lịch Chiếu'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Movies in selected day */}
      {isLoading ? (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: 'var(--text-muted)',
          fontSize: '14px',
        }}>
          Đang tải lịch phát sóng thời gian thực...
        </div>
      ) : scheduledMovies.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--border-subtle)',
        }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Không có lịch phát sóng phim mới vào ngày này. Hãy chuyển sang các thứ khác nhé!
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
        }}>
          {scheduledMovies.map((movie) => (
            <div
              key={movie.id || movie.slug}
              style={{
                display: 'flex',
                gap: '12px',
                padding: '12px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                alignItems: 'center',
                transition: 'border-color 0.2s',
              }}
            >
              {/* Poster Thumbnail */}
              <div style={{
                width: '72px',
                height: '100px',
                minWidth: '72px',
                borderRadius: '8px',
                backgroundColor: '#202020',
                overflow: 'hidden',
                flexShrink: 0,
                position: 'relative',
              }}>
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80';
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    display: 'block',
                  }}
                />
                <Link
                  href={`/movie/${movie.slug}`}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(0,0,0,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0,
                    transition: 'opacity 0.2s',
                  }}
                  className="schedule-play-link"
                >
                  <Play size={18} fill="#fff" color="#fff" />
                </Link>
              </div>

              {/* Movie Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Airing Time Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: '#e2e8f0',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    padding: '2px 8px',
                    borderRadius: '5px',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}>
                    <Clock size={11} color="#cbd5e1" />
                    <span>{movie.releaseSchedule?.time || '10:00'}</span>
                  </div>

                  <span style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: movie.category === 'hh3d' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                    color: movie.category === 'hh3d' ? '#f59e0b' : '#818cf8',
                  }}>
                    {movie.category === 'hh3d' ? 'HH3D' : 'Anime'}
                  </span>
                </div>

                <Link href={`/movie/${movie.slug}`}>
                  <h4 style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: '#fff',
                    lineHeight: 1.3,
                    marginBottom: '4px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {movie.title}
                  </h4>
                </Link>

                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  {movie.currentEpisode > 0 ? (
                    <>Đang chiếu: <strong style={{ color: '#34d399' }}>Tập {movie.currentEpisode}</strong></>
                  ) : (
                    <span style={{ color: '#34d399' }}>Đang phát sóng</span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <Link
                    href={`/watch/${movie.slug}/tap-${movie.currentEpisode || 1}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '5px 12px',
                      borderRadius: '6px',
                      background: '#f59e0b',
                      color: '#000000',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      textDecoration: 'none',
                      boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)',
                    }}
                  >
                    <Play size={11} fill="#000000" color="#000000" />
                    <span>Xem Tập {movie.currentEpisode || 1}</span>
                  </Link>

                  {movie.views > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: '#94a3b8' }}>
                      <Eye size={12} />
                      <span>{formatViewsShort(movie.views)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
