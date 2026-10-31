'use client';

import { createPortal } from 'react-dom';
import React, { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { getUpcomingMovies } from '@/data/upcomingMovies';
import { UpcomingMovie } from '@/types/movie';
import { VideoPlayer } from '@/components/VideoPlayer';
import { 
  Film, 
  Play, 
  Bell, 
  Check, 
  X, 
  Users, 
  ChevronDown, 
  ChevronUp,
  ExternalLink 
} from 'lucide-react';

export const UpcomingMoviesSection: React.FC = () => {
  const { activeCategory, addCultivationExp, showToast, requireAuth } = useUser();
  const [remindedList, setRemindedList] = useState<string[]>([]);
  const [reminderCounts, setReminderCounts] = useState<Record<string, number>>({});
  const [activeTrailerMovie, setActiveTrailerMovie] = useState<UpcomingMovie | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveTrailerMovie(null);
    };
    if (activeTrailerMovie) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTrailerMovie]);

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

  // Mặc định hiển thị 3 card (theo yêu cầu)
  const DEFAULT_DISPLAY_ITEMS = 3;
  const hasMoreItems = upcomingList.length > DEFAULT_DISPLAY_ITEMS;
  const displayedList = hasMoreItems && !isExpanded 
    ? upcomingList.slice(0, DEFAULT_DISPLAY_ITEMS) 
    : upcomingList;

  const formatHypeCount = (count: number) => {
    if (!count || count <= 0) return '0';
    if (count >= 1000000) return (count / 1000000).toFixed(1).replace('.0', '') + 'M';
    if (count >= 1000) return (count / 1000).toFixed(0) + 'K';
    return count.toLocaleString('vi-VN');
  };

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

      // Optimistic UI update (chỉ cộng/trừ lượt thật)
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
        addCultivationExp(20, `Đã đặt lịch nhắc xem phim "${movie.title}"!`);
      }
    }, 'Vui lòng đăng nhập để đặt lịch nhắc xem phim!');
  };

  return (
    <section id="upcoming-section" style={{ marginTop: '36px', marginBottom: '20px', scrollMarginTop: '90px' }}>
      {/* Section Header Sidebar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '14px',
        flexWrap: 'wrap',
        gap: '8px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Film size={17} color="#f59e0b" />
          <h2 style={{
            fontSize: '15px',
            fontWeight: 800,
            color: '#fff',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            margin: 0,
          }}>
            Phim Sắp Chiếu
          </h2>
        </div>

        <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>
          Trailer mới nhất
        </span>
      </div>

      {/* Danh sách Card Sắp Chiếu (Responsive: 1 cột trên Sidebar PC, 2 cột trên Mobile) */}
      <div className="upcoming-trailer-list-container">
        {displayedList.map((movie) => {
          const isReminded = remindedList.includes(movie.id);
          const currentHype = reminderCounts[movie.id] || 0;

          return (
            <div
              key={movie.id}
              onClick={() => setActiveTrailerMovie(movie)}
              style={{
                background: '#121317',
                border: 'none',
                borderRadius: '8px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
              className="upcoming-trailer-card"
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 26px rgba(0, 0, 0, 0.65)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.45)';
              }}
            >
              {/* Poster / Backdrop Trailer Cover Container */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16 / 9.2',
                  backgroundColor: '#0a0a0c',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={movie.backdropUrl || movie.posterUrl}
                  alt={movie.title}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />

                {/* Dark Gradient Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.4) 100%)',
                  }}
                />

                {/* Top-Left: Category Badge (ANIME / HH3D) */}
                <div
                  style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    zIndex: 2,
                  }}
                >
                  <span
                    style={{
                      background: movie.category === 'hh3d' ? '#3b82f6' : '#6366f1',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.4px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
                      display: 'inline-block',
                    }}
                  >
                    {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                  </span>
                </div>

                {/* Top-Right: Ngày / Năm Ra Mắt */}
                {movie.expectedRelease && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      zIndex: 2,
                    }}
                  >
                    <span
                      style={{
                        background: 'rgba(0, 0, 0, 0.75)',
                        backdropFilter: 'blur(6px)',
                        color: '#ffffff',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '4px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
                        display: 'inline-block',
                      }}
                    >
                      {movie.expectedRelease}
                    </span>
                  </div>
                )}

                {/* Center: Circular Play Button Icon */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    zIndex: 2,
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'rgba(0, 0, 0, 0.65)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
                  }}
                >
                  <Play size={16} fill="#ffffff" color="#ffffff" style={{ marginLeft: '2px' }} />
                </div>
              </div>

              {/* Card Body: Title & Actions */}
              <div style={{ padding: '10px 12px 12px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                {/* Movie Title */}
                <h3
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 800,
                    color: '#ffffff',
                    lineHeight: 1.35,
                    margin: '0 0 8px 0',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  title={movie.title}
                >
                  {movie.title}
                </h3>

                {/* Bottom Actions Row: Nhắc tôi + Số hóng */}
                <div
                  style={{
                    marginTop: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  {/* Nút Nhắc Tôi */}
                  <button
                    suppressHydrationWarning
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleReminder(movie);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 9px',
                      borderRadius: '6px',
                      background: isReminded ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.06)',
                      border: 'none',
                      color: isReminded ? '#f59e0b' : '#cbd5e1',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!isReminded) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isReminded) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                    }}
                  >
                    {isReminded ? (
                      <>
                        <Check size={12} color="#f59e0b" />
                        <span>Đã nhắc</span>
                      </>
                    ) : (
                      <>
                        <Bell size={12} color="#94a3b8" />
                        <span>Nhắc tôi</span>
                      </>
                    )}
                  </button>

                  {/* Lượt Hóng */}
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      color: '#f59e0b',
                      fontSize: '11px',
                      fontWeight: 700,
                    }}
                  >
                    <Users size={12} color="#f59e0b" />
                    <span>{formatHypeCount(currentHype)} hóng</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Nút Xem Thêm / Thu Gọn trong Sidebar */}
      {hasMoreItems && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '14px' }}>
          <button
            suppressHydrationWarning
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              width: '100%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '10px 16px',
              minHeight: '38px',
              borderRadius: '4px',
              background: 'rgba(255, 255, 255, 0.06)',
              border: 'none',
              color: '#cbd5e1',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.color = '#f59e0b';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.color = '#cbd5e1';
            }}
          >
            <span>{isExpanded ? 'Thu Gọn Trailer' : 'Xem Thêm Trailer'}</span>
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      )}

      {/* ================= MODAL XEM TRAILER (PORTAL TO BODY - KHÔNG BỊ CHE BỞI HEADER) ================= */}
      {isMounted && activeTrailerMovie && createPortal(
        <div
          onClick={() => setActiveTrailerMovie(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.92)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            zIndex: 999999999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '80px 20px 20px',
            boxSizing: 'border-box',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#141418',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '860px',
              overflow: 'hidden',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.98)',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: 'calc(100vh - 100px)',
            }}
          >
            {/* Modal Header: Nổi bật, nút X to và màu đỏ khi hover */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              background: '#1a1a22',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Film size={18} color="#f59e0b" />
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: 0 }}>
                  Trailer: {activeTrailerMovie.title}
                </h3>
              </div>

              <button
                onClick={() => setActiveTrailerMovie(null)}
                aria-label="Đóng trailer"
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#ef4444'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)'; }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Video Player Box */}
            <div style={{ width: '100%', aspectRatio: '16 / 9', background: '#000' }}>
              {activeTrailerMovie.youtubeTrailerId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeTrailerMovie.youtubeTrailerId}?autoplay=1&rel=0`}
                  title={activeTrailerMovie.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
                />
              ) : activeTrailerMovie.trailerVideoUrl ? (
                <VideoPlayer
                  sources={[{
                    serverId: 'trailer',
                    serverName: 'Official Trailer HD',
                    type: 'hls',
                    quality: '1080p',
                    streamUrl: activeTrailerMovie.trailerVideoUrl,
                  }]}
                />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
                  Trailer đang được cập nhật
                </div>
              )}
            </div>

            {/* Modal Info & Actions Footer */}
            <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#cbd5e1' }}>
                  Dự kiến phát hành: <strong style={{ color: '#f59e0b' }}>{activeTrailerMovie.expectedRelease}</strong>
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  Studio: {activeTrailerMovie.studio}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {activeTrailerMovie.youtubeTrailerId && (
                  <a
                    href={`https://www.youtube.com/watch?v=${activeTrailerMovie.youtubeTrailerId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#ffffff',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      textDecoration: 'none',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; }}
                  >
                    <ExternalLink size={14} />
                    <span>Xem trên YouTube</span>
                  </a>
                )}

                <button
                  onClick={() => handleToggleReminder(activeTrailerMovie)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    background: remindedList.includes(activeTrailerMovie.id) ? 'rgba(245, 158, 11, 0.2)' : '#f59e0b',
                    border: 'none',
                    color: remindedList.includes(activeTrailerMovie.id) ? '#f59e0b' : '#000000',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {remindedList.includes(activeTrailerMovie.id) ? (
                    <>
                      <Check size={14} color="#f59e0b" />
                      <span>Đã đặt nhắc</span>
                    </>
                  ) : (
                    <>
                      <Bell size={14} />
                      <span>Đặt lịch nhắc</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};
