'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { Calendar, Clock, Play, Sparkles, Tv, Flame, Star, Eye } from 'lucide-react';
import { formatViewsShort } from '@/utils/format';

const DAYS = [
  { day: 1, label: 'Thứ Hai', shortLabel: 'T2', eng: 'MON', shortEng: 'M' },
  { day: 2, label: 'Thứ Ba', shortLabel: 'T3', eng: 'TUE', shortEng: 'T' },
  { day: 3, label: 'Thứ Tư', shortLabel: 'T4', eng: 'WED', shortEng: 'W' },
  { day: 4, label: 'Thứ Năm', shortLabel: 'T5', eng: 'THU', shortEng: 'T' },
  { day: 5, label: 'Thứ Sáu', shortLabel: 'T6', eng: 'FRI', shortEng: 'F' },
  { day: 6, label: 'Thứ Bảy', shortLabel: 'T7', eng: 'SAT', shortEng: 'S' },
  { day: 0, label: 'Chủ Nhật', shortLabel: 'CN', eng: 'SUN', shortEng: 'S' },
];

export default function SchedulePage() {
  const currentDayOfWeek = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState<number>(currentDayOfWeek);
  const [scheduleCategory, setScheduleCategory] = useState<'all' | 'hh3d' | 'anime'>('all');
  const [weekSchedule, setWeekSchedule] = useState<Record<number, Movie[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Fetch danh sách phim đang chiếu thật 100% từ API theo danh mục cục bộ của trang Lịch chiếu
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/schedule?category=${scheduleCategory}`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && json.data) {
          setWeekSchedule(json.data);
        }
      })
      .catch((err) => console.error('Failed to load schedule:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [scheduleCategory]);

  const scheduledMovies = weekSchedule[selectedDay] || [];

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header Title */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
          Lịch Chiếu Phim Hàng Tuần
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '580px', margin: '0 auto', lineHeight: 1.6 }}>
          Cập nhật khung giờ phát sóng chuẩn xác các bộ phim đang chiếu cùng ngày với các nền tảng gốc Tencent Video, Bilibili, iQIYI, Fuji TV và Tokyo MX.
        </p>
      </div>

      {/* Category Filter Pills (Cục bộ trang Lịch chiếu, không đổi Header) */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setScheduleCategory('all')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 700,
            background: scheduleCategory === 'all' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.08)',
            color: scheduleCategory === 'all' ? '#000' : '#cbd5e1',
            border: 'none',
            boxShadow: scheduleCategory === 'all' ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Tất Cả
        </button>

        <button
          onClick={() => setScheduleCategory('hh3d')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 700,
            background: scheduleCategory === 'hh3d' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.08)',
            color: scheduleCategory === 'hh3d' ? '#000' : '#cbd5e1',
            border: 'none',
            boxShadow: scheduleCategory === 'hh3d' ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <span className="schedule-day-label-desktop">Hoạt Hình 3D Trung (HH3D)</span>
          <span className="schedule-day-label-mobile">HH3D</span>
        </button>

        <button
          onClick={() => setScheduleCategory('anime')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 700,
            background: scheduleCategory === 'anime' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.08)',
            color: scheduleCategory === 'anime' ? '#000' : '#cbd5e1',
            border: 'none',
            boxShadow: scheduleCategory === 'anime' ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <span className="schedule-day-label-desktop">Anime Nhật Bản</span>
          <span className="schedule-day-label-mobile">Anime</span>
        </button>
      </div>

      {/* 7 Days Tabs (Responsive: Desktop hiện Thứ Hai / MON, Mobile cuộn ngang T2 / M) */}
      <div className="schedule-days-grid">
        {DAYS.map(({ day, label, shortLabel, eng, shortEng }) => {
          const isSelected = selectedDay === day;
          const isToday = currentDayOfWeek === day;
          const count = weekSchedule[day]?.length || 0;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`schedule-day-btn ${isSelected ? 'active' : ''}`}
            >
              {/* Dòng Trên: Thứ Tiếng Việt (Desktop: Thứ Hai, Mobile: T2) */}
              <span style={{
                fontSize: '13px',
                fontWeight: isSelected || isToday ? 800 : 600,
                color: isSelected ? '#000' : isToday ? '#f59e0b' : '#cbd5e1',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}>
                <span className="schedule-day-label-desktop">{label}</span>
                <span className="schedule-day-label-mobile">{shortLabel}</span>
                {isToday && !isSelected && (
                  <span style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#34d399',
                    display: 'inline-block',
                    flexShrink: 0,
                  }} />
                )}
              </span>

              {/* Dòng Dưới: Viết tắt Tiếng Anh & Số lượng phim (Desktop: MON (3), Mobile: M (3)) */}
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.3px',
                color: isSelected ? 'rgba(0, 0, 0, 0.75)' : isToday ? '#34d399' : 'var(--text-muted)',
                whiteSpace: 'nowrap',
              }}>
                <span className="schedule-day-eng-desktop">
                  {eng} {!isLoading && count > 0 ? `(${count})` : ''}
                </span>
                <span className="schedule-day-eng-mobile">
                  {shortEng}{!isLoading && count > 0 ? `(${count})` : ''}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Scheduled Movies Grid */}
      {isLoading ? (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          color: 'var(--text-muted)',
          fontSize: '14px',
        }}>
          Đang tải lịch phát sóng thời gian thực...
        </div>
      ) : scheduledMovies.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          background: 'rgba(255, 255, 255, 0.04)',
          borderRadius: 'var(--radius-lg)',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '14px',
        }}>
          Không có lịch phát sóng tập mới nào trong ngày này cho danh mục đã chọn.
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
                gap: '14px',
                padding: '14px',
                borderRadius: 'var(--radius-lg)',
                background: '#161616',
                border: 'none',
                alignItems: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                transition: 'all 0.2s',
              }}
              className="upcoming-card"
            >
              {/* Poster */}
              <div style={{
                width: '82px',
                height: '115px',
                minWidth: '82px',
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
                <span style={{
                  position: 'absolute',
                  top: '4px',
                  left: '4px',
                  fontSize: '9px',
                  fontWeight: 900,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  border: 'none',
                  background: movie.category === 'hh3d' 
                    ? 'linear-gradient(135deg, #f59e0b, #d97706)' 
                    : 'linear-gradient(135deg, #0284c7, #0369a1)',
                  color: '#fff',
                }}>
                  {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                </span>
              </div>

              {/* Thông tin phim */}
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Giờ phát sóng & Studio */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px', flexWrap: 'wrap' }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: 'rgba(245, 158, 11, 0.22)',
                    color: '#fbbf24',
                    border: '1px solid rgba(245, 158, 11, 0.45)',
                    padding: '2px 8px',
                    borderRadius: '5px',
                    fontSize: '11.5px',
                    fontWeight: 900,
                    boxShadow: '0 0 10px rgba(245, 158, 11, 0.15)',
                  }}>
                    <Clock size={11.5} color="#fbbf24" />
                    <span>{movie.releaseSchedule?.time || '10:00'}</span>
                  </div>

                  <span style={{
                    fontSize: '11px',
                    color: '#34d399',
                    fontWeight: 700,
                  }}>
                    {movie.currentEpisode > 0 ? `Đang chiếu: Tập ${movie.currentEpisode}` : 'Tập Mới'}
                  </span>
                </div>

                {/* Tiêu đề phim */}
                <Link href={`/movie/${movie.slug}`}>
                  <h3 style={{
                    fontSize: '14.5px',
                    fontWeight: 800,
                    color: '#fff',
                    lineHeight: 1.35,
                    marginBottom: '4px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {movie.title}
                  </h3>
                </Link>

                {/* Studio / Thể loại */}
                <div style={{
                  fontSize: '11.5px',
                  color: 'var(--text-muted)',
                  marginBottom: '8px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {movie.studio || movie.genres.slice(0, 2).join(', ')}
                </div>

                {/* Nút Xem Ngay */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <Link
                    href={`/watch/${movie.slug}/tap-${movie.currentEpisode || 1}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '5px 12px',
                      borderRadius: '6px',
                      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                      color: '#000',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      textDecoration: 'none',
                      boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)',
                    }}
                  >
                    <Play size={11} fill="#000" />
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
}
