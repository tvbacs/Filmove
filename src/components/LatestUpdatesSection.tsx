'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle } from '@/services/movieApi';
import { ChevronRight } from 'lucide-react';

interface LatestUpdatesSectionProps {
  limit?: number;
}

const SCHEDULE_TABS = [
  { id: 'latest', label: 'Mới Cập Nhật', dayIndex: -1 },
  { id: '1', label: 'Thứ 2', dayIndex: 1, fullLabel: 'Lịch Phát Sóng Thứ Hai' },
  { id: '2', label: 'Thứ 3', dayIndex: 2, fullLabel: 'Lịch Phát Sóng Thứ Ba' },
  { id: '3', label: 'Thứ 4', dayIndex: 3, fullLabel: 'Lịch Phát Sóng Thứ Tư' },
  { id: '4', label: 'Thứ 5', dayIndex: 4, fullLabel: 'Lịch Phát Sóng Thứ Năm' },
  { id: '5', label: 'Thứ 6', dayIndex: 5, fullLabel: 'Lịch Phát Sóng Thứ Sáu' },
  { id: '6', label: 'Thứ 7', dayIndex: 6, fullLabel: 'Lịch Phát Sóng Thứ Bảy' },
  { id: '0', label: 'Chủ Nhật', dayIndex: 0, fullLabel: 'Lịch Phát Sóng Chủ Nhật' },
];

function formatUpdateDate(dateStr?: string, fallbackYear?: number): string {
  if (!dateStr) return `${fallbackYear || 2026}`;
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${day}/${month}/${year}`;
    }
  } catch {}
  return `${fallbackYear || 2026}`;
}

export const LatestUpdatesSection: React.FC<LatestUpdatesSectionProps> = ({ limit = 12 }) => {
  const { activeCategory } = useUser();
  const [activeTab, setActiveTab] = useState<string>('latest');
  const [todayIndex, setTodayIndex] = useState<number | null>(null);

  const [latestMovies, setLatestMovies] = useState<Movie[]>([]);
  const [scheduleData, setScheduleData] = useState<Record<number, Movie[]>>({});
  const [isLoadingLatest, setIsLoadingLatest] = useState(true);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(true);

  // Set today on client mount to avoid hydration mismatch
  useEffect(() => {
    setTodayIndex(new Date().getDay());
  }, []);

  // Fetch Latest Movies
  useEffect(() => {
    let isSubscribed = true;
    setIsLoadingLatest(true);

    fetch(`/api/movies?category=${activeCategory}&sort=latest&limit=${limit}`)
      .then((res) => res.json())
      .then((json) => {
        if (!isSubscribed) return;
        if (json.success && Array.isArray(json.movies)) {
          setLatestMovies(json.movies.slice(0, limit));
        }
      })
      .catch((err) => console.error('Failed to load latest updates:', err))
      .finally(() => {
        if (isSubscribed) setIsLoadingLatest(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory, limit]);

  // Fetch Schedule Data
  useEffect(() => {
    let isSubscribed = true;
    setIsLoadingSchedule(true);

    fetch(`/api/schedule?category=${activeCategory}`)
      .then((res) => res.json())
      .then((json) => {
        if (!isSubscribed) return;
        if (json.success && json.data) {
          setScheduleData(json.data);
        }
      })
      .catch((err) => console.error('Failed to load schedule in updates section:', err))
      .finally(() => {
        if (isSubscribed) setIsLoadingSchedule(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory]);

  const activeTabObj = SCHEDULE_TABS.find((t) => t.id === activeTab) || SCHEDULE_TABS[0];
  const isLatestMode = activeTab === 'latest';

  let currentMovies: Movie[] = [];
  let isCurrentLoading = false;

  if (isLatestMode) {
    currentMovies = latestMovies;
    isCurrentLoading = isLoadingLatest && latestMovies.length === 0;
  } else {
    const dayNum = parseInt(activeTab, 10);
    currentMovies = scheduleData[dayNum] || [];
    isCurrentLoading = isLoadingSchedule && currentMovies.length === 0;
  }

  const subHeaderTitle = isLatestMode
    ? activeCategory === 'hh3d'
      ? 'HH3D Mới Cập Nhật'
      : activeCategory === 'anime'
      ? 'Anime Mới Cập Nhật'
      : 'Mới Cập Nhật'
    : activeTabObj.fullLabel || activeTabObj.label;

  return (
    <section className="updates-schedule-section" id="updates-schedule-section">
      {/* ── THANH CHẮN NGANG (Horizontal Tab Bar) ── */}
      <div className="updates-schedule-bar">
        {/* Tabs Scroll Area */}
        <div className="updates-schedule-tabs">
          {SCHEDULE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const isToday = todayIndex !== null && tab.dayIndex === todayIndex;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`updates-schedule-tab-btn ${isActive ? 'active' : ''}`}
                suppressHydrationWarning
              >
                <span>{tab.label}</span>
                {isToday && (
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '1px 5px',
                      borderRadius: '4px',
                      background: isActive ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.1)',
                      color: isActive ? '#ffffff' : '#94a3b8',
                      marginLeft: '2px',
                    }}
                  >
                    Nay
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Subheader with Left Vertical Accent Bar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '14px',
          paddingLeft: '2px',
        }}
      >
        <div
          style={{
            width: '4px',
            height: '18px',
            borderRadius: '2px',
            background: 'var(--primary, #0680FF)',
            flexShrink: 0,
          }}
        />
        <h3
          style={{
            fontSize: '15px',
            fontWeight: 800,
            color: '#ffffff',
            letterSpacing: '0.4px',
            textTransform: 'uppercase',
            margin: 0,
          }}
        >
          {subHeaderTitle}
        </h3>
      </div>

      {/* ── Grid of 10 Cards (5 columns x 2 rows on desktop) ── */}
      <div className="updates-schedule-grid">
        {isCurrentLoading
          ? Array.from({ length: limit }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  background: 'transparent',
                  border: 'none',
                }}
              >
                <div
                  className="skeleton-shimmer"
                  style={{ width: '100%', aspectRatio: '3 / 4', borderRadius: '8px' }}
                />
                <div style={{ padding: '4px 2px' }}>
                  <div
                    className="skeleton-shimmer"
                    style={{ width: '50%', height: '10px', borderRadius: '3px', marginBottom: '6px' }}
                  />
                  <div
                    className="skeleton-shimmer"
                    style={{ width: '85%', height: '13px', borderRadius: '3px' }}
                  />
                </div>
              </div>
            ))
          : currentMovies.length > 0
          ? currentMovies.slice(0, limit).map((movie) => {
              const epText =
                movie.status === 'completed'
                  ? movie.totalEpisodes
                    ? `Full (${movie.totalEpisodes})`
                    : 'Hoàn Tất'
                  : movie.currentEpisode && movie.currentEpisode > 0
                  ? `Tập ${movie.currentEpisode}`
                  : 'Mới';

              const infoTopText = isLatestMode
                ? `${formatUpdateDate(movie.updatedAt, movie.releaseYear)} Cập nhật`
                : `${movie.releaseSchedule?.time || '10:00'} Phát sóng`;

              return (
                <Link
                  key={movie.id || movie.slug}
                  href={`/movie/${movie.slug}`}
                  className="latest-update-card"
                  title={`${movie.title} - ${epText}`}
                >
                  {/* Poster Area */}
                  <div className="latest-update-poster">
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      loading="lazy"
                      className="latest-update-img"
                    />

                    {/* Top Left: Category Badge */}
                    <span
                      className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}
                      style={{
                        position: 'absolute',
                        top: '6px',
                        left: '6px',
                        zIndex: 2,
                        fontSize: '10px',
                        padding: '2px 6px',
                      }}
                    >
                      {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                    </span>

                    {/* Top Right: Red Episode Pill Badge */}
                    <span
                      style={{
                        position: 'absolute',
                        top: '6px',
                        right: '6px',
                        zIndex: 2,
                        background: '#ef4444',
                        color: '#ffffff',
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: '4px',
                        letterSpacing: '0.2px',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.45)',
                      }}
                    >
                      {epText}
                    </span>
                  </div>

                  {/* Bottom Info Strip: Left vertical line + Date/Time + Title */}
                  <div className="latest-update-info">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="latest-update-date">
                        {infoTopText}
                      </div>
                      <div className="latest-update-title">
                        {normalizeMovieTitle(movie.slug, movie.title)}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })
          : (
            <div
              style={{
                gridColumn: '1 / -1',
                padding: '40px 0',
                textAlign: 'center',
                color: '#94a3b8',
                fontSize: '13px',
                background: '#14151a',
                borderRadius: '8px',
                border: '1px dashed rgba(255, 255, 255, 0.1)',
              }}
            >
              Chưa có phim cho ngày này. Vui lòng chọn ngày khác.
            </div>
          )}
      </div>

      {/* ── Nút Xem tất cả đặt ở dưới cùng (Không border, không bg) ── */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: '16px',
        }}
      >
        <Link
          href={isLatestMode ? '/latest' : '/schedule'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            padding: '6px 12px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '13px',
            fontWeight: 700,
            textDecoration: 'none',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#94a3b8';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span>Xem tất cả</span>
          <ChevronRight size={15} />
        </Link>
      </div>
    </section>
  );
};
