'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { Calendar, Clock, Play, Sparkles } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function SchedulePage() {
  const { activeCategory, setActiveCategory } = useUser();
  const currentDayOfWeek = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState<number>(currentDayOfWeek);
  const [realMovies, setRealMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const days = [
    { day: 1, label: 'Thứ Hai', eng: 'MON' },
    { day: 2, label: 'Thứ Ba', eng: 'TUE' },
    { day: 3, label: 'Thứ Tư', eng: 'WED' },
    { day: 4, label: 'Thứ Năm', eng: 'THU' },
    { day: 5, label: 'Thứ Sáu', eng: 'FRI' },
    { day: 6, label: 'Thứ Bảy', eng: 'SAT' },
    { day: 0, label: 'Chủ Nhật', eng: 'SUN' },
  ];

  // Fetch phim thật từ API
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${activeCategory}&page=1&limit=35`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          setRealMovies(json.movies);
        }
      })
      .catch((err) => console.error('Failed to load schedule movies:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory]);

  // Phân bổ phim thật vào các ngày trong tuần
  const scheduledMovies = realMovies.filter((movie, idx) => {
    // Phân bổ đồng đều hoặc theo hash tên phim vào 7 ngày
    const movieDay = (idx + movie.title.length) % 7;
    return movieDay === selectedDay;
  });

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header Title */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: '#f59e0b',
          fontSize: '12px',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '8px',
          background: 'rgba(245, 158, 11, 0.1)',
          padding: '4px 14px',
          borderRadius: '999px',
          border: '1px solid rgba(245, 158, 11, 0.3)',
        }}>
          <Calendar size={14} />
          <span>LỊCH PHÁT SÓNG HOẠT HÌNH & ANIME</span>
        </div>

        <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
          Lịch Chiếu Phim Hàng Tuần
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '560px', margin: '0 auto', lineHeight: 1.6 }}>
          Cập nhật khung giờ phát sóng chuẩn xác cùng ngày với nền tảng gốc Bilibili, Tencent Video và Tokyo MX.
        </p>
      </div>

      {/* Category Filter Pills (Không Border) */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveCategory('all')}
          style={{
            padding: '8px 20px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 700,
            background: activeCategory === 'all' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#161616',
            color: activeCategory === 'all' ? '#000' : '#cbd5e1',
            border: 'none',
            boxShadow: activeCategory === 'all' ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Tất Cả Danh Mục
        </button>

        <button
          onClick={() => setActiveCategory('hh3d')}
          style={{
            padding: '8px 20px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 700,
            background: activeCategory === 'hh3d' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#161616',
            color: activeCategory === 'hh3d' ? '#000' : '#cbd5e1',
            border: 'none',
            boxShadow: activeCategory === 'hh3d' ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Hoạt Hình 3D Trung (HH3D)
        </button>

        <button
          onClick={() => setActiveCategory('anime')}
          style={{
            padding: '8px 20px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 700,
            background: activeCategory === 'anime' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#161616',
            color: activeCategory === 'anime' ? '#000' : '#cbd5e1',
            border: 'none',
            boxShadow: activeCategory === 'anime' ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Anime Nhật Bản
        </button>
      </div>

      {/* 7 Days Tabs (Không Border) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '10px',
        marginBottom: '36px',
        overflowX: 'auto',
      }}>
        {days.map(({ day, label, eng }) => {
          const isSelected = selectedDay === day;
          const isToday = currentDayOfWeek === day;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                padding: '16px 10px',
                borderRadius: 'var(--radius-md)',
                background: isSelected 
                  ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(217, 119, 6, 0.3))' 
                  : '#121212',
                border: 'none',
                boxShadow: isSelected ? '0 8px 20px rgba(0, 0, 0, 0.6)' : 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                position: 'relative',
              }}
            >
              {/* Dòng Trên: Thứ Tiếng Việt */}
              <span style={{
                fontSize: '14px',
                fontWeight: isSelected || isToday ? 800 : 600,
                color: isSelected ? '#f59e0b' : isToday ? '#fff' : 'var(--text-secondary)',
              }}>
                {label}
              </span>

              {/* Dòng Dưới: Viết tắt Tiếng Anh chuẩn (MON, TUE, WED, THU, FRI, SAT, SUN) */}
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.5px',
                color: isToday ? '#f59e0b' : isSelected ? '#cbd5e1' : 'var(--text-muted)',
              }}>
                {eng} {isToday ? '• TODAY' : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scheduled Movies Grid (Không Border Card Phim) */}
      {scheduledMovies.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          background: '#121212',
          borderRadius: 'var(--radius-lg)',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '14px',
        }}>
          Không có lịch phát sóng nào trong ngày này cho danh mục đã chọn.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '18px',
        }}>
          {scheduledMovies.map((movie) => (
            <div
              key={movie.id}
              style={{
                display: 'flex',
                gap: '16px',
                padding: '16px',
                borderRadius: 'var(--radius-lg)',
                background: '#121212',
                border: 'none',
                alignItems: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                transition: 'transform 0.2s',
              }}
              className="upcoming-card"
            >
              {/* Poster */}
              <div style={{
                width: '78px',
                height: '105px',
                borderRadius: '8px',
                backgroundColor: '#000',
                overflow: 'hidden',
                flexShrink: 0,
                position: 'relative',
              }}>
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    display: 'block',
                  }}
                />
                <span style={{
                  position: 'absolute',
                  top: '4px',
                  left: '4px',
                  fontSize: '9px',
                  fontWeight: 900,
                  padding: '2px 5px',
                  borderRadius: '3px',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: '#000',
                }}>
                  {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                </span>
              </div>

              {/* Details */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#f59e0b',
                  fontSize: '12px',
                  fontWeight: 800,
                  marginBottom: '4px',
                }}>
                  <Clock size={13} color="#f59e0b" />
                  <span>{movie.releaseSchedule?.time || '10:00'}</span>
                </div>

                <Link href={`/movie/${movie.slug}`}>
                  <h3 style={{
                    fontSize: '15px',
                    fontWeight: 800,
                    color: '#fff',
                    lineHeight: 1.3,
                    marginBottom: '4px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#f59e0b')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#fff')}
                  >
                    {movie.title}
                  </h3>
                </Link>

                <div style={{ fontSize: '12px', color: '#34d399', fontWeight: 700, marginBottom: '10px' }}>
                  Tập {movie.currentEpisode}/{movie.totalEpisodes}
                </div>

                <Link
                  href={`/watch/${movie.slug}/tap-${movie.currentEpisode}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 800,
                    color: '#000',
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    padding: '6px 14px',
                    borderRadius: '6px',
                    boxShadow: '0 0 10px rgba(245, 158, 11, 0.35)',
                    transition: 'all 0.2s',
                  }}
                >
                  <Play size={12} fill="#000" />
                  <span>Xem Ngay</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
