'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { getScheduleByDay } from '@/data/movies';
import { Clock, Play, Flame, Zap } from 'lucide-react';

export const WeeklySchedule: React.FC = () => {
  const { activeCategory } = useUser();
  
  // Current day of week (0: Sun, 1: Mon, ..., 6: Sat)
  const currentDayOfWeek = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState<number>(currentDayOfWeek);

  const days = [
    { day: 1, label: 'Thứ 2', short: 'T2' },
    { day: 2, label: 'Thứ 3', short: 'T3' },
    { day: 3, label: 'Thứ 4', short: 'T4' },
    { day: 4, label: 'Thứ 5', short: 'T5' },
    { day: 5, label: 'Thứ 6', short: 'T6' },
    { day: 6, label: 'Thứ 7', short: 'T7' },
    { day: 0, label: 'Chủ Nhật', short: 'CN' },
  ];

  const scheduledMovies = getScheduleByDay(selectedDay, activeCategory);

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
        {days.map(({ day, label }) => {
          const isSelected = selectedDay === day;
          const isToday = currentDayOfWeek === day;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                flex: '1 0 100px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: isSelected 
                  ? 'linear-gradient(135deg, #1e293b, #0f172a)' 
                  : 'var(--bg-card)',
                border: isSelected 
                  ? '1.5px solid #06b6d4' 
                  : '1px solid var(--border-subtle)',
                boxShadow: isSelected ? '0 0 16px rgba(6, 182, 212, 0.35)' : 'none',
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
                  color: isSelected ? '#38bdf8' : 'var(--text-secondary)',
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
                {isToday ? 'Hôm Nay' : 'Lịch Chiếu'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Movies in selected day */}
      {scheduledMovies.length === 0 ? (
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
              key={movie.id}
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
                width: '70px',
                height: '95px',
                borderRadius: '8px',
                backgroundImage: `url(${movie.posterUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                flexShrink: 0,
                position: 'relative',
                overflow: 'hidden',
              }}>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: 'rgba(6, 182, 212, 0.15)',
                    color: '#38bdf8',
                    border: '1px solid rgba(6, 182, 212, 0.3)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}>
                    <Clock size={11} />
                    <span>{movie.releaseSchedule?.time || '10:00'}</span>
                  </div>

                  <span style={{
                    fontSize: '10px',
                    fontWeight: 700,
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
                  Tập tiếp theo: <strong style={{ color: '#34d399' }}>Tập {movie.currentEpisode + 1}</strong>
                </div>

                <Link
                  href={`/watch/${movie.slug}/tap-${movie.currentEpisode}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#06b6d4',
                  }}
                >
                  <Play size={11} fill="#06b6d4" />
                  <span>Xem tập {movie.currentEpisode} hiện tại</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
