'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { REAL_SCHEDULE_DATABASE, ScheduleItem, getScheduleInfo } from '@/data/scheduleData';
import { Calendar, Clock, Play, Sparkles, Tv, Flame } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface MergedScheduleMovie {
  slug: string;
  title: string;
  category: 'hh3d' | 'anime';
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  time: string;
  dayName: string;
  studio: string;
  platform: string;
  posterUrl: string;
  currentEpisode: number;
  totalEpisodes: number;
  rating: number;
  views: number;
}

export default function SchedulePage() {
  const { activeCategory, setActiveCategory } = useUser();
  const currentDayOfWeek = (new Date().getDay()) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
  const [selectedDay, setSelectedDay] = useState<number>(currentDayOfWeek);
  const [apiMovies, setApiMovies] = useState<Movie[]>([]);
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

  // Fetch danh sách phim thật từ API để lấy poster và tập mới nhất
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=all&page=1&limit=60`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          setApiMovies(json.movies);
        }
      })
      .catch((err) => console.error('Failed to load schedule API movies:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, []);

  // Ghép nối dữ liệu phát sóng chuẩn xác 100%
  const allScheduledMovies: MergedScheduleMovie[] = React.useMemo(() => {
    return REAL_SCHEDULE_DATABASE.map((item) => {
      // Tìm dữ liệu động từ API (poster, tập hiện tại, rating, views)
      const matchedApi = apiMovies.find((m) => 
        m.slug === item.slug || 
        m.slug.includes(item.slug) || 
        item.slug.includes(m.slug) ||
        m.title.toLowerCase().includes(item.title.toLowerCase()) ||
        item.title.toLowerCase().includes(m.title.toLowerCase())
      );

      return {
        slug: item.slug,
        title: matchedApi?.title || item.title,
        category: item.category,
        dayOfWeek: item.dayOfWeek,
        time: item.time,
        dayName: item.dayName,
        studio: matchedApi?.studio || item.studio,
        platform: item.platform,
        posterUrl: matchedApi?.posterUrl || `https://phimimg.com/uploads/movies/${item.slug}-poster.webp`,
        currentEpisode: matchedApi?.currentEpisode || 1,
        totalEpisodes: matchedApi?.totalEpisodes || 100,
        rating: matchedApi?.rating || 9.5,
        views: matchedApi?.views || 0,
      };
    });
  }, [apiMovies]);

  // Lọc theo ngày đang chọn và theo Danh mục (Tất cả / HH3D / Anime)
  const scheduledMovies = allScheduledMovies.filter((m) => {
    const matchDay = m.dayOfWeek === selectedDay;
    const matchCat = activeCategory === 'all' || m.category === activeCategory;
    return matchDay && matchCat;
  });

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header Title */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
          Lịch Chiếu Phim Hàng Tuần
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '580px', margin: '0 auto', lineHeight: 1.6 }}>
          Cập nhật khung giờ phát sóng chuẩn xác cùng ngày với các nền tảng gốc Tencent Video, Bilibili, iQIYI, Fuji TV và Tokyo MX.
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
            background: activeCategory === 'all' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.08)',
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
            background: activeCategory === 'hh3d' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.08)',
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
            background: activeCategory === 'anime' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.08)',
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

      {/* 7 Days Tabs (Không Border, Đồng Bộ Dark Glass) */}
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
                  ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(217, 119, 6, 0.35))' 
                  : 'rgba(255, 255, 255, 0.06)',
                border: isSelected ? '1px solid rgba(245, 158, 11, 0.5)' : 'none',
                boxShadow: isSelected ? '0 8px 20px rgba(0, 0, 0, 0.6), 0 0 15px rgba(245, 158, 11, 0.2)' : 'none',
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
                color: isToday ? '#34d399' : isSelected ? '#cbd5e1' : 'var(--text-muted)',
              }}>
                {eng} {isToday ? '• HÔM NAY' : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scheduled Movies Grid */}
      {scheduledMovies.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          background: 'rgba(255, 255, 255, 0.04)',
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
              key={movie.slug}
              style={{
                display: 'flex',
                gap: '16px',
                padding: '16px',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                alignItems: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                transition: 'all 0.2s',
              }}
              className="upcoming-card"
            >
              {/* Poster */}
              <div style={{
                width: '80px',
                height: '112px',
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
                  background: movie.category === 'hh3d' 
                    ? 'linear-gradient(135deg, #f59e0b, #d97706)' 
                    : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                  color: '#fff',
                }}>
                  {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                </span>
              </div>

              {/* Details */}
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Giờ phát sóng & Đài truyền hình */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '4px',
                  flexWrap: 'wrap',
                }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: '#f59e0b',
                    fontSize: '12px',
                    fontWeight: 800,
                  }}>
                    <Clock size={13} color="#f59e0b" />
                    <span>{movie.time}</span>
                  </div>

                  <span style={{ color: 'rgba(255,255,255,0.2)' }}>•</span>

                  <span style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    color: '#94a3b8',
                    background: 'rgba(255,255,255,0.08)',
                    padding: '1px 6px',
                    borderRadius: '4px',
                  }}>
                    {movie.platform}
                  </span>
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
                  Tập mới nhất: Tập {movie.currentEpisode}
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
                    textDecoration: 'none',
                  }}
                >
                  <Play size={12} fill="#000" />
                  <span>Xem Tập {movie.currentEpisode}</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
