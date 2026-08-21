'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { getUpcomingMovies } from '@/data/upcomingMovies';
import { UpcomingMovie } from '@/types/movie';
import { VideoPlayer } from '@/components/VideoPlayer';
import { 
  Calendar, 
  Play, 
  Bell, 
  Check, 
  X, 
  Users, 
  Film, 
  ChevronDown, 
  ChevronUp 
} from 'lucide-react';

export const UpcomingMoviesSection: React.FC = () => {
  const { activeCategory, addCultivationExp, showToast, requireAuth } = useUser();
  const [remindedList, setRemindedList] = useState<string[]>([]);
  const [reminderCounts, setReminderCounts] = useState<Record<string, number>>({});
  const [activeTrailerMovie, setActiveTrailerMovie] = useState<UpcomingMovie | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Load danh sách phim đã đặt nhắc từ localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('filmove_reminders');
      if (saved) setRemindedList(JSON.parse(saved));
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Fetch tổng số lượt nhắc (hóng) thật từ máy chủ /api/reminders
  useEffect(() => {
    fetch('/api/reminders')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setReminderCounts(json.data);
        }
      })
      .catch((err) => console.error('Failed to load reminders count:', err));
  }, []);

  const upcomingList = getUpcomingMovies(activeCategory);

  // Mặc định hiển thị chuẩn 2 hàng (10 card phim trên desktop)
  const DEFAULT_DISPLAY_ITEMS = 10;
  const hasMoreThanTwoRows = upcomingList.length > DEFAULT_DISPLAY_ITEMS;
  const displayedList = hasMoreThanTwoRows && !isExpanded 
    ? upcomingList.slice(0, DEFAULT_DISPLAY_ITEMS) 
    : upcomingList;

  const handleToggleReminder = (movie: UpcomingMovie) => {
    requireAuth(() => {
      const isReminded = remindedList.includes(movie.id);
      const nextList = isReminded 
        ? remindedList.filter((id) => id !== movie.id) 
        : [...remindedList, movie.id];

      setRemindedList(nextList);
      try {
        localStorage.setItem('filmove_reminders', JSON.stringify(nextList));
      } catch (e) {
        console.error(e);
      }

      // Optimistic UI update
      setReminderCounts((prev) => ({
        ...prev,
        [movie.id]: Math.max(0, (prev[movie.id] || 0) + (isReminded ? -1 : 1)),
      }));

      // Gửi POST cập nhật tổng số lượt nhắc lên máy chủ
      fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieId: movie.id, action: isReminded ? 'remove' : 'add' }),
      }).catch((e) => console.error('Failed to update reminder:', e));

      if (isReminded) {
        showToast(`Đã hủy nhận thông báo cho "${movie.title}"`);
      } else {
        addCultivationExp(20, `Đã đặt lịch nhắc xem phim "${movie.title}"! (+20 EXP Tu Vi)`);
      }
    }, 'Vui lòng đăng nhập để đặt lịch nhắc xem phim!');
  };

  return (
    <section style={{ marginBottom: '60px' }}>
      {/* Section Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        paddingBottom: '14px',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Film size={20} color="#f59e0b" />
          <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Phim Sắp Chiếu
          </h2>
        </div>

        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Các siêu phẩm sắp ra mắt
        </span>
      </div>

      {/* Upcoming Movie Cards Grid */}
      <div className="upcoming-grid" style={{ display: 'grid' }}>
        {displayedList.map((movie) => {
          const isReminded = remindedList.includes(movie.id);

          return (
            <div
              key={movie.id}
              style={{
                background: 'var(--bg-card)',
                border: 'none',
                borderRadius: 'var(--radius-card)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                transition: 'transform 0.2s',
              }}
              className="upcoming-card"
            >
              {/* Poster & Trailer Preview Cover */}
              <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 9.5',
                backgroundColor: '#000',
                overflow: 'hidden',
              }}>
                <img
                  src={movie.backdropUrl || movie.posterUrl}
                  alt={movie.title}
                  loading="lazy"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src !== movie.posterUrl) {
                      target.src = movie.posterUrl;
                    }
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    display: 'block',
                  }}
                />

                {/* Overlay */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, #121212 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.6) 100%)',
                }} />

                {/* Badges on top */}
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  display: 'flex',
                  gap: '6px',
                  zIndex: 2,
                }}>
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 900,
                    padding: '3px 8px',
                    borderRadius: '4px',
                    background: movie.category === 'hh3d' ? '#f59e0b' : '#6366f1',
                    color: movie.category === 'hh3d' ? '#000' : '#fff',
                    letterSpacing: '0.5px',
                  }}>
                    {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                  </span>

                  <span style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: '4px',
                    background: 'rgba(0,0,0,0.7)',
                    border: 'none',
                    color: '#fff',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}>
                    <Calendar size={11} color="#f59e0b" />
                    {movie.expectedRelease}
                  </span>
                </div>

                {/* Center Hover Play Trailer Button */}
                <div
                  onClick={() => setActiveTrailerMovie(movie)}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    zIndex: 3,
                  }}
                >
                  <button
                    style={{
                      width: '42px',
                      height: '42px',
                      minWidth: '42px',
                      minHeight: '42px',
                      borderRadius: '50%',
                      background: '#ffffff',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.5), 0 0 12px rgba(255, 255, 255, 0.4)',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      flexShrink: 0,
                      padding: 0,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.15)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.6), 0 0 16px rgba(255, 255, 255, 0.6)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.5), 0 0 12px rgba(255, 255, 255, 0.4)';
                    }}
                    title={`Xem Trailer ${movie.title}`}
                  >
                    <Play size={18} fill="#000000" color="#000000" style={{ marginLeft: '2px' }} />
                  </button>
                </div>

                {/* Bottom Left: Nút Chuông Nhắc Lịch Chiếu (Màu Trắng, Hover Vàng) */}
                <div style={{
                  position: 'absolute',
                  bottom: '10px',
                  left: '10px',
                  zIndex: 4,
                }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleReminder(movie);
                    }}
                    style={{
                      height: '26px',
                      padding: '0 10px',
                      borderRadius: '4px',
                      background: isReminded 
                        ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.9), rgba(5, 150, 105, 0.95))'
                        : 'rgba(0, 0, 0, 0.75)',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                      backdropFilter: 'blur(6px)',
                      boxShadow: isReminded ? '0 0 10px rgba(16, 185, 129, 0.5)' : 'none',
                      transition: 'all 0.2s',
                    }}
                    title={isReminded ? 'Đã bật thông báo lịch chiếu' : 'Nhấn để nhận thông báo khi phim ra mắt'}
                    onMouseEnter={(e) => {
                      if (!isReminded) {
                        e.currentTarget.style.color = '#f59e0b';
                        e.currentTarget.style.background = 'rgba(20, 20, 20, 0.9)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isReminded) {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.background = 'rgba(0, 0, 0, 0.75)';
                      }
                    }}
                  >
                    {isReminded ? (
                      <Check size={12} color="#ffffff" strokeWidth={3} />
                    ) : (
                      <Bell size={12} color="currentColor" fill="currentColor" />
                    )}
                    <span>{isReminded ? 'Đã Nhắc' : 'Nhắc Tôi'}</span>
                  </button>
                </div>

                {/* Bottom Right: Lượng Người Hóng Thật (Đếm từ nút Nhắc Tôi) */}
                <div style={{
                  position: 'absolute',
                  bottom: '10px',
                  right: '10px',
                  height: '26px',
                  fontSize: '11px',
                  color: '#ffffff',
                  background: 'rgba(0,0,0,0.75)',
                  border: 'none',
                  padding: '0 8px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 700,
                  backdropFilter: 'blur(6px)',
                  zIndex: 4,
                }}>
                  <Users size={12} color="#f59e0b" />
                  <span>{(reminderCounts[movie.id] || 0).toLocaleString()} hóng</span>
                </div>
              </div>

              {/* Info Body (Click để xem Trailer) */}
              <div 
                onClick={() => setActiveTrailerMovie(movie)}
                style={{ 
                  padding: '14px 16px 16px 16px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  flex: 1, 
                  justifyContent: 'flex-start',
                  cursor: 'pointer',
                }}
              >
                <div>
                  <h3 style={{
                    fontSize: '15px',
                    fontWeight: 800,
                    color: '#fff',
                    lineHeight: 1.3,
                    marginBottom: '8px',
                    display: '-webkit-box',
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {movie.title}
                  </h3>

                  <p style={{
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    margin: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {movie.overview}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Nút Xem Thêm / Thu Gọn bên dưới grid (Chỉ hiện khi > 10 phim / nhiều hơn 2 hàng) */}
      {hasMoreThanTwoRows && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px' }}>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 20px',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 800,
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#f59e0b';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#94a3b8';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <span>{isExpanded ? 'Thu Gọn' : 'Xem Thêm'}</span>
            {isExpanded ? <ChevronUp size={15} color="#f59e0b" /> : <ChevronDown size={15} color="#f59e0b" />}
          </button>
        </div>
      )}

      {/* Trailer Video Player Modal */}
      {activeTrailerMovie && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.88)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px',
        }}>
          <div style={{
            background: '#121212',
            borderRadius: 'var(--radius-card)',
            border: 'none',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95), 0 0 50px rgba(0,0,0,0.8)',
            width: '100%',
            maxWidth: '850px',
            overflow: 'hidden',
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 18px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              background: '#161616',
            }}>
              <div style={{ flex: 1, minWidth: 0, paddingRight: '6px' }}>
                <h3 style={{
                  fontSize: '15.5px',
                  fontWeight: 800,
                  color: '#fff',
                  lineHeight: 1.35,
                  marginBottom: '3px',
                }}>
                  Trailer: {activeTrailerMovie.title}
                </h3>
                <span style={{ fontSize: '12px', color: '#f59e0b', fontWeight: 600 }}>
                  Dự kiến phát sóng: {activeTrailerMovie.expectedRelease}
                </span>
              </div>

              <button
                onClick={() => setActiveTrailerMovie(null)}
                style={{
                  width: '36px',
                  height: '36px',
                  minWidth: '36px',
                  minHeight: '36px',
                  maxWidth: '36px',
                  maxHeight: '36px',
                  flexShrink: 0,
                  padding: 0,
                  boxSizing: 'border-box',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                }}
                title="Đóng"
              >
                <X size={18} />
              </button>
            </div>

            {/* Video Player Trailer */}
            <div style={{ padding: '16px' }}>
              {activeTrailerMovie.youtubeTrailerId ? (
                <div>
                  <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%', borderRadius: 'var(--radius-card)', overflow: 'hidden', backgroundColor: '#000' }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${activeTrailerMovie.youtubeTrailerId}?autoplay=1&rel=0`}
                      title={`Trailer ${activeTrailerMovie.title}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        border: 'none',
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                    <a
                      href={`https://www.youtube.com/watch?v=${activeTrailerMovie.youtubeTrailerId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: '12px',
                        color: '#f59e0b',
                        fontWeight: 700,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <span>Mở xem trên YouTube</span>
                      <Play size={12} fill="#f59e0b" />
                    </a>
                  </div>
                </div>
              ) : (
                <VideoPlayer
                  movieTitle={activeTrailerMovie.title}
                  episodeTitle="Trailer Chính Thức 4K"
                  sources={[
                    {
                      serverId: 'sv-trailer',
                      serverName: 'Trailer Chính Thức',
                      type: 'hls',
                      quality: '1080p',
                      streamUrl: activeTrailerMovie.trailerVideoUrl,
                    },
                  ]}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
