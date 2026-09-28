'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle } from '@/services/movieApi';
import { 
  ArrowUpRight, 
  Play, 
  Info,
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Star,
  History,
  Clock,
  Bookmark,
  Check
} from 'lucide-react';

interface EditorialHeroSectionProps {
  movies: Movie[];
  isLoading?: boolean;
}

// Global memory cache cho lịch chiếu để không bao giờ bị load lại/lag khi chuyển trang
let globalCachedSchedule: Record<number, Movie[]> | null = null;

export const EditorialHeroSection: React.FC<EditorialHeroSectionProps> = ({
  movies = [],
  isLoading = false,
}) => {
  const router = useRouter();
  const { isLoggedIn, setIsAuthModalOpen, userProfile, watchHistory, watchlist, toggleWatchlist, removeHistoryItem, showToast } = useUser();
  const [isMounted, setIsMounted] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const historyScrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isAutoScrollPaused, setIsAutoScrollPaused] = useState(false);

  // Quản lý ngày xem lịch chiếu (mặc định là hôm nay)
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    return new Date().getDay();
  });
  const [currentDayOfWeek, setCurrentDayOfWeek] = useState<number>(0);
  const [weekSchedule, setWeekSchedule] = useState<Record<number, Movie[]>>(() => {
    return globalCachedSchedule || {};
  });

  useEffect(() => {
    setIsMounted(true);
    const today = new Date().getDay();
    setSelectedDay(today);
    setCurrentDayOfWeek(today);

    // Nếu đã có cache thì dùng ngay lập tức không cần fetch
    if (globalCachedSchedule && Object.keys(globalCachedSchedule).length > 0) {
      setWeekSchedule(globalCachedSchedule);
      return;
    }

    let isSubscribed = true;
    fetch('/api/schedule?category=all')
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && json.data) {
          globalCachedSchedule = json.data;
          setWeekSchedule(json.data);
        }
      })
      .catch((err) => console.error('Failed to load schedule in hero:', err));

    return () => {
      isSubscribed = false;
    };
  }, []);

  // Lấy danh sách Top 10 phim thịnh hành
  const showcaseMovies = movies && movies.length > 0 ? movies.slice(0, 10) : [];
  const scheduledMovies = weekSchedule[selectedDay] || [];

  // Tự động cuộn 10 card thịnh hành mượt mà (dừng khi hover hoặc tương tác)
  useEffect(() => {
    if (isLoading || showcaseMovies.length === 0 || isAutoScrollPaused || isDragging) return;

    const interval = setInterval(() => {
      if (!scrollContainerRef.current) return;
      const container = scrollContainerRef.current;
      const maxScroll = container.scrollWidth - container.clientWidth;

      if (maxScroll <= 0) return;

      // Khoảng cách cuộn mỗi lần = 1 card + khoảng cách gap
      const step = container.firstElementChild
        ? ((container.firstElementChild as HTMLElement).offsetWidth + 14)
        : 180;

      if (container.scrollLeft >= maxScroll - 15) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 3200);

    return () => clearInterval(interval);
  }, [isLoading, showcaseMovies.length, isAutoScrollPaused, isDragging]);

  // Cuộn thanh Top 10 sang trái / phải theo độ rộng khung nhìn (5 card/lần)
  const scrollTrack = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.85;
      scrollContainerRef.current.scrollBy({ 
        left: direction === 'left' ? -scrollAmount : scrollAmount, 
        behavior: 'smooth' 
      });
    }
  };

  // Cuộn thanh Tiếp Tục Xem sang trái / phải
  const scrollHistory = (direction: 'left' | 'right') => {
    if (historyScrollRef.current) {
      const scrollAmount = 320 * 2;
      historyScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  // Drag-to-scroll handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollContainerRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - scrollContainerRef.current.offsetLeft);
    setScrollLeftState(scrollContainerRef.current.scrollLeft);
    setDragOffset(0);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX) * 1.4;
    setDragOffset(walk);
    scrollContainerRef.current.scrollLeft = scrollLeftState - walk;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <section className="editorial-hero-wrapper" style={{
      position: 'relative',
      width: '100%',
      backgroundColor: 'transparent',
      paddingTop: '88px',
      paddingBottom: '28px',
      overflow: 'hidden',
    }}>
      {/* Ambient Gradient Glow Lights (Cam Trái & Xanh Phải - Độ sáng êm dịu) */}
      <div style={{
        position: 'absolute',
        top: '-80px',
        left: '-100px',
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(245, 158, 11, 0.06) 0%, transparent 70%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />
      <div style={{
        position: 'absolute',
        top: '-100px',
        right: '-100px',
        width: '700px',
        height: '700px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(2, 132, 199, 0.06) 0%, transparent 70%)',
        filter: 'blur(90px)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      {/* Background màu đen sâu cho khu vực từ Khung Chào Mừng trở lên đỉnh trang */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '580px',
        background: 'linear-gradient(180deg, #07080a 0%, #090a0d 80%, rgba(9, 10, 13, 0) 100%)',
        zIndex: 0,
        pointerEvents: 'none',
      }} />

      {/* Top Hairline Separator */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '1380px',
        height: '1px',
        background: 'rgba(255, 255, 255, 0.06)',
        zIndex: 1,
      }} />

      <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: '4px' }}>
        
        {/* ================= 1. SHOWCASE: TOP PHIM NỔI BẬT (SCROLL + GIANT RANK NUMBER) ================= */}
        <div className="editorial-showcase-container" style={{
          position: 'relative',
          width: '100%',
          marginBottom: '16px',
        }}>
          {/* Header Title for Top Phim Nổi Bật */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                fontSize: '14px',
                fontWeight: 900,
                background: 'linear-gradient(90deg, #f97316 0%, #facc15 50%, #fb923c 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textTransform: 'uppercase',
                letterSpacing: '1.2px',
                textShadow: 'none',
                filter: 'drop-shadow(0 0 8px rgba(251, 146, 60, 0.4))',
              }}>
                Top Phim Nổi Bật
              </span>
            </div>
          </div>

          {/* Nút Cuộn Bên Trái (Floating Left End) */}
          <button
            type="button"
            onClick={() => {
              setIsAutoScrollPaused(true);
              scrollTrack('left');
              setTimeout(() => setIsAutoScrollPaused(false), 4000);
            }}
            aria-label="Cuộn sang trái"
            style={{
              position: 'absolute',
              left: '-6px',
              top: '40%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'rgba(15, 17, 24, 0.9)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.7)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(245, 158, 11, 0.95)';
              e.currentTarget.style.color = '#000000';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(15, 17, 24, 0.9)';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronLeft size={20} />
          </button>

          {/* Nút Cuộn Bên Phải (Floating Right End) */}
          <button
            type="button"
            onClick={() => {
              setIsAutoScrollPaused(true);
              scrollTrack('right');
              setTimeout(() => setIsAutoScrollPaused(false), 4000);
            }}
            aria-label="Cuộn sang phải"
            style={{
              position: 'absolute',
              right: '-6px',
              top: '40%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'rgba(15, 17, 24, 0.9)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.7)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(245, 158, 11, 0.95)';
              e.currentTarget.style.color = '#000000';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(15, 17, 24, 0.9)';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronRight size={20} />
          </button>

          {/* Cards Scroll Track (Tự động cuộn + Hỗ trợ vuốt/kéo mượt mà) */}
          <div
            ref={scrollContainerRef}
            className="editorial-scroll-track"
            onMouseEnter={() => setIsAutoScrollPaused(true)}
            onMouseLeave={() => {
              setIsAutoScrollPaused(false);
              handleMouseUp();
            }}
            onTouchStart={() => setIsAutoScrollPaused(true)}
            onTouchEnd={() => {
              setTimeout(() => setIsAutoScrollPaused(false), 3000);
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '14px',
              overflowX: 'auto',
              padding: '6px 4px 16px 4px',
              userSelect: 'none',
              cursor: isDragging ? 'grabbing' : 'grab',
              scrollbarWidth: 'none',
            }}
          >
            {isLoading || showcaseMovies.length === 0 ? (
              // Skeletons
              Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={`showcase-skel-${idx}`}
                  className="editorial-card-item"
                  style={{
                    flex: '0 0 calc((100% - 70px) / 6)',
                    width: 'calc((100% - 70px) / 6)',
                    maxWidth: 'calc((100% - 70px) / 6)',
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{
                    width: '100%',
                    aspectRatio: '3 / 4',
                    borderRadius: '12px',
                    backgroundColor: '#141722',
                    position: 'relative',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}>
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)',
                      animation: 'skeleton-shine 1.5s infinite linear',
                    }} />
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '6px', padding: '0 6px 0 10px' }}>
                    <div style={{ width: '22px', height: '26px', borderRadius: '4px', backgroundColor: '#141722' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ width: '80%', height: '11px', borderRadius: '4px', backgroundColor: '#141722', marginBottom: '4px' }} />
                      <div style={{ width: '50%', height: '9px', borderRadius: '4px', backgroundColor: '#141722' }} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              showcaseMovies.map((movie, idx) => {
                const isHovered = hoveredIdx === idx;
                const poster = movie.posterUrl || movie.backdropUrl || '/logof.png';
                const isBookmarked = watchlist.includes(movie.id);

                return (
                  <div
                    key={movie.id || `showcase-${idx}`}
                    className="editorial-card-item"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => {
                      if (Math.abs(dragOffset) > 8) return;
                      router.push(`/movie/${movie.slug}`);
                    }}
                    style={{
                      flex: '0 0 calc((100% - 70px) / 6)',
                      width: 'calc((100% - 70px) / 6)',
                      maxWidth: 'calc((100% - 70px) / 6)',
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      boxSizing: 'border-box',
                      cursor: 'pointer',
                      transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
                      transition: 'transform 0.25s cubic-bezier(0.2, 0.9, 0.3, 1)',
                    }}
                  >
                    {/* 1. Poster Container (aspect-ratio 3 / 4, rounded 12px) */}
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '3 / 4',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      backgroundColor: '#141722',
                      flexShrink: 0,
                      boxShadow: isHovered 
                        ? '0 12px 28px rgba(0, 0, 0, 0.8), 0 0 16px rgba(245, 158, 11, 0.2)' 
                        : '0 4px 16px rgba(0, 0, 0, 0.6)',
                      transition: 'all 0.3s cubic-bezier(0.2, 0.9, 0.3, 1)',
                    }}>
                      {/* Poster Image with Zoom */}
                      <img
                        src={poster}
                        alt={movie.title}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transform: isHovered ? 'scale(1.04)' : 'scale(1)',
                          transition: 'transform 0.4s cubic-bezier(0.2, 0.9, 0.3, 1)',
                        }}
                        loading="lazy"
                        draggable={false}
                      />

                      {/* Top-Left Category Badge */}
                      <span style={{
                        position: 'absolute',
                        top: '8px',
                        left: '8px',
                        fontSize: '9.5px',
                        fontWeight: 800,
                        padding: '2.5px 6.5px',
                        borderRadius: '4px',
                        background: 'rgba(0, 0, 0, 0.75)',
                        backdropFilter: 'blur(6px)',
                        color: '#f8fafc',
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                        zIndex: 3,
                      }}>
                        {movie.category === 'anime' ? 'Anime' : 'HH3D'}
                      </span>

                      {/* Top-Right Bookmark Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWatchlist(movie.id);
                        }}
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          width: '26px',
                          height: '26px',
                          borderRadius: '6px',
                          background: isBookmarked ? '#f59e0b' : 'rgba(0, 0, 0, 0.65)',
                          backdropFilter: 'blur(6px)',
                          border: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          zIndex: 6,
                          boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
                        }}
                        title={isBookmarked ? 'Bỏ lưu phim' : 'Lưu phim'}
                      >
                        <Bookmark
                          size={12}
                          color={isBookmarked ? '#000000' : '#ffffff'}
                          fill={isBookmarked ? '#000000' : 'none'}
                        />
                      </button>

                      {/* Bottom-Right Rating Badge (e.g. 4.6 sao) */}
                      <div style={{
                        position: 'absolute',
                        bottom: '8px',
                        right: '8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        padding: '2.5px 7px',
                        borderRadius: '6px',
                        background: 'rgba(0, 0, 0, 0.82)',
                        backdropFilter: 'blur(8px)',
                        fontSize: '11px',
                        fontWeight: 800,
                        color: '#fbbf24',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
                        zIndex: 3,
                      }}>
                        <Star size={10} fill="#fbbf24" color="#fbbf24" />
                        <span>{movie.rating > 0 ? movie.rating.toFixed(1) : '4.8'}</span>
                      </div>
                    </div>

                    {/* 2. Meta Info Under Poster (Rank Number + Titles) */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      marginTop: '6px',
                      padding: '0 6px 0 14px',
                    }}>
                      {/* Large Rank Number (Font Cinzel Cổ Điển Sắc Nét Như Cũ) */}
                      <span
                        style={{
                          fontSize: '46px',
                          fontWeight: 900,
                          lineHeight: 0.9,
                          color: '#f59e0b',
                          fontFamily: "'Cinzel', serif",
                          letterSpacing: '-1px',
                          minWidth: '28px',
                          textAlign: 'center',
                          textShadow: '0 2px 12px rgba(245, 158, 11, 0.4)',
                          flexShrink: 0,
                        }}
                      >
                        {idx + 1}
                      </span>

                      {/* Title & Subtitle */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4
                          title={movie.title}
                          style={{
                            fontSize: '13px',
                            fontWeight: 800,
                            color: isHovered ? '#f59e0b' : '#ffffff',
                            margin: 0,
                            marginBottom: '2px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            lineHeight: 1.3,
                            transition: 'color 0.2s ease',
                          }}
                        >
                          {movie.title}
                        </h4>
                        <p style={{
                          fontSize: '11px',
                          color: '#94a3b8',
                          margin: 0,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          lineHeight: 1.3,
                          fontWeight: 500,
                        }}>
                          {movie.originalTitle || `Tập ${movie.currentEpisode || 1}${movie.totalEpisodes ? ` / ${movie.totalEpisodes}` : ''} • ${movie.hasThuyetMinh ? 'Thuyết Minh' : 'Vietsub'}`}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ================= 2. KHỐI CHÀO MỪNG CÁ NHÂN HÓA (ĐẶT DƯỚI THANH CUỘN TOP 10) ================= */}
        <div className="editorial-hero-welcome-box" style={{
          marginBottom: '20px',
          padding: '4px 0',
          background: 'transparent',
          border: 'none',
          boxShadow: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          {isLoggedIn ? (
            <div style={{ flex: 1, minWidth: '240px' }}>
              <p style={{
                fontSize: '15px',
                fontWeight: 800,
                color: '#ffffff',
                marginBottom: '4px',
                fontFamily: 'var(--font-display)',
                letterSpacing: '0.2px',
              }}>
                Chào <span style={{ color: '#f59e0b', fontWeight: 900 }}>
                  {(userProfile.username || userProfile.nickname || '')
                    .replace(/^Đạo Hữu\s*/i, '')
                    .replace(/^Tân_Đạo_Hữu$/i, '')
                    .replace(/^Tân Tiến Đạo Hữu$/i, '')
                    .replace(/^Vô Danh$/i, '')
                    .replace(/^Đạo Hữu Vô Danh$/i, '')
                    .trim() || userProfile.username || 'Bạn'}
                </span>!
              </p>
              <p style={{
                fontSize: '13px',
                color: '#94a3b8',
                lineHeight: 1.5,
                margin: 0,
              }}>
                Chúc bạn có những giây phút xem phim thư giãn và vui vẻ! Đừng quên điểm danh nhận Tu Vi EXP mỗi ngày nhé.
              </p>
            </div>
          ) : (
            <div style={{ flex: 1, minWidth: '240px' }}>
              <p style={{
                fontSize: '15px',
                fontWeight: 800,
                color: '#ffffff',
                marginBottom: '4px',
                fontFamily: 'var(--font-display)',
                letterSpacing: '0.2px',
              }}>
                Chào Mừng Bạn Đến Với <span style={{ color: 'var(--primary, #0680FF)', fontWeight: 900 }}>Filmove</span>!
              </p>
              <p style={{
                fontSize: '13px',
                color: '#94a3b8',
                lineHeight: 1.5,
                margin: 0,
              }}>
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#ffffff',
                    fontWeight: 800,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 'inherit',
                  }}
                >
                  Đăng Nhập
                </button>
                {' '}để lưu phim yêu thích, theo dõi lịch sử xem và trải nghiệm đầy đủ tính năng. Chưa có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#ffffff',
                    fontWeight: 800,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 'inherit',
                  }}
                >
                  Đăng Ký Miễn Phí
                </button>
              </p>
            </div>
          )}
        </div>

        {/* ================= 3. BOTTOM: UNIFIED CONTAINER (TIẾP TỤC XEM & LỊCH CHIẾU PHIM) ================= */}
        <div className="editorial-unified-activity-card" style={{
          width: '100%',
          padding: '20px 24px',
          borderRadius: '16px',
          background: 'var(--bg-card, #1f2127)',
          backdropFilter: 'blur(16px)',
          border: 'none',
          boxShadow: 'none',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}>

          {/* PHẦN 1: TIẾP TỤC XEM (Hiển thị khi có lịch sử xem) */}
          {isMounted && watchHistory && watchHistory.length > 0 && (
            <div style={{ width: '100%' }}>
              {/* Tiêu đề Tiếp Tục Xem & Điều khiển */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px',
                flexWrap: 'wrap',
                gap: '10px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <History size={18} color="#ffffff" />
                  <h3 style={{
                    fontSize: '15px',
                    fontWeight: 900,
                    color: '#ffffff',
                    margin: 0,
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                  }}>
                    Tiếp Tục Xem ({watchHistory.length})
                  </h3>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Link
                    href="/history"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#94a3b8',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: 'none',
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#ffffff';
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = '#94a3b8';
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                    }}
                  >
                    <span>Xem tất cả</span>
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>

              {/* Scroll Track Tiếp Tục Xem (Dạng Card Dọc) */}
              <div
                ref={historyScrollRef}
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  gap: '14px',
                  overflowX: 'auto',
                  paddingTop: '4px',
                  paddingBottom: '8px',
                  scrollbarWidth: 'none',
                }}
              >
                {watchHistory.map((item) => {
                  const percent = Math.min(100, Math.round((item.currentTimeSeconds / (item.durationSeconds || 1)) * 100));
                  const currentMinutes = Math.floor(item.currentTimeSeconds / 60);
                  const totalMinutes = Math.floor((item.durationSeconds || 0) / 60);
                  const secs = item.currentTimeSeconds % 60;

                  return (
                    <Link
                      key={`${item.movieId}-${item.episodeNumber}`}
                      href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                      className="history-scroll-card"
                      style={{
                        flexShrink: 0,
                        width: '145px',
                        background: 'transparent',
                        border: 'none',
                        borderRadius: '0px',
                        padding: '0',
                        marginRight: '4px',
                        display: 'flex',
                        flexDirection: 'column',
                        textDecoration: 'none',
                        cursor: 'pointer',
                        transition: 'transform 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      {/* Poster Thumbnail Dọc với Play button, Badge Tập, Nút Xóa và Thanh Tiến Trình */}
                      <div
                        style={{
                          width: '100%',
                          height: '200px',
                          borderRadius: '10px',
                          flexShrink: 0,
                          position: 'relative',
                          overflow: 'hidden',
                          backgroundColor: '#181818',
                          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
                        }}
                      >
                        <img
                          src={item.posterUrl}
                          alt={item.movieTitle}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />

                        {/* Nút Play Overlay - Frosted Glass Tinh Tế */}
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(0,0,0,0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: 'rgba(0, 0, 0, 0.65)',
                              backdropFilter: 'blur(6px)',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
                            }}
                          >
                            <Play size={13} fill="#ffffff" color="#ffffff" style={{ marginLeft: '2px' }} />
                          </div>
                        </div>

                        {/* Badge Tập */}
                        <span style={{
                          position: 'absolute',
                          top: '6px',
                          left: '6px',
                          background: 'rgba(0, 0, 0, 0.75)',
                          backdropFilter: 'blur(4px)',
                          color: '#f59e0b',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontWeight: 800,
                          fontSize: '11px',
                          border: '1px solid rgba(245, 158, 11, 0.3)',
                        }}>
                          Tập {item.episodeNumber}
                        </span>

                        {/* Nút Dấu Tích Xóa / Đánh dấu hoàn thành */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            removeHistoryItem(item.movieSlug, item.episodeNumber);
                            if (showToast) showToast(`Đã bỏ "${item.movieTitle}" khỏi Tiếp Tục Xem`);
                          }}
                          style={{
                            position: 'absolute',
                            top: '6px',
                            right: '6px',
                            width: '22px',
                            height: '22px',
                            borderRadius: '5px',
                            background: 'rgba(0, 0, 0, 0.7)',
                            backdropFilter: 'blur(4px)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: '#94a3b8',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            padding: 0,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(16, 185, 129, 0.35)';
                            e.currentTarget.style.color = '#10b981';
                            e.currentTarget.style.transform = 'scale(1.1)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)';
                            e.currentTarget.style.color = '#94a3b8';
                            e.currentTarget.style.transform = 'scale(1)';
                          }}
                          title="Bỏ khỏi Tiếp Tục Xem"
                        >
                          <Check size={12} strokeWidth={2.5} />
                        </button>

                        {/* Thanh Tiến Trình ở đáy Poster */}
                        <div
                          style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: '4px',
                            background: 'rgba(0, 0, 0, 0.6)',
                          }}
                        >
                          <div style={{
                            width: `${percent}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #f59e0b, #ef4444)',
                            borderRadius: '0 2px 2px 0',
                            boxShadow: '0 0 6px rgba(245, 158, 11, 0.7)',
                          }} />
                        </div>
                      </div>

                      {/* Tiêu đề & Thông tin thời lượng bên dưới */}
                      <div style={{ width: '100%', marginTop: '6px' }}>
                        <h4
                          style={{
                            fontSize: '12.5px',
                            fontWeight: 700,
                            color: '#ffffff',
                            margin: '0 0 2px 0',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            lineHeight: 1.3,
                          }}
                          title={normalizeMovieTitle(item.movieSlug, item.movieTitle)}
                        >
                          {normalizeMovieTitle(item.movieSlug, item.movieTitle)}
                        </h4>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: '11px',
                            color: '#94a3b8',
                          }}
                        >
                          <span>{currentMinutes}:{secs < 10 ? '0' : ''}{secs}</span>
                          <span>{percent}%</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Hairline Divider giữa Tiếp Tục Xem và Lịch Chiếu Phim nếu có lịch sử xem */}
          {isMounted && watchHistory && watchHistory.length > 0 && (
            <div style={{ width: '100%', height: '1px', background: 'rgba(255, 255, 255, 0.08)' }} />
          )}

          {/* PHẦN 2: LỊCH CHIẾU PHIM */}
          <div style={{ width: '100%' }}>
            {/* Schedule Bar Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              flexWrap: 'wrap',
              gap: '12px',
            }}>
              {/* Title & Today Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={18} color="#ffffff" />
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: 900,
                  color: '#ffffff',
                  margin: 0,
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                }}>
                  Lịch Chiếu Phim
                </h3>
              </div>

              {/* Day Selector Tabs (Thứ 2 -> Chủ Nhật) */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                overflowX: 'auto',
                maxWidth: '100%',
                paddingBottom: '2px',
              }}>
                {[
                  { day: 1, label: 'Thứ 2' },
                  { day: 2, label: 'Thứ 3' },
                  { day: 3, label: 'Thứ 4' },
                  { day: 4, label: 'Thứ 5' },
                  { day: 5, label: 'Thứ 6' },
                  { day: 6, label: 'Thứ 7' },
                  { day: 0, label: 'Chủ Nhật' },
                ].map((d) => {
                  const isSelected = selectedDay === d.day;
                  const isToday = currentDayOfWeek === d.day;

                  return (
                    <button
                      key={d.day}
                      onClick={() => setSelectedDay(d.day)}
                      style={{
                        position: 'relative',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: isSelected ? 800 : 600,
                        background: isSelected ? '#ffffff' : isToday ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                        color: isSelected ? '#000000' : isToday ? '#ffffff' : '#94a3b8',
                        border: 'none',
                        boxShadow: isSelected ? '0 2px 10px rgba(255, 255, 255, 0.2)' : 'none',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {d.label}
                      {isToday && (
                        <span style={{
                          position: 'absolute',
                          top: '-2px',
                          right: '-2px',
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: '#10b981',
                          boxShadow: '0 0 6px #10b981',
                        }} />
                      )}
                    </button>
                  );
                })}

                <Link
                  href="/schedule"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#94a3b8',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: 'none',
                    textDecoration: 'none',
                    marginLeft: '4px',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#94a3b8';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                  }}
                >
                  <span>Chi tiết</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>

            {/* Scheduled Movies Grid: Dạng Card Dọc (Lấp đầy đều 100% không bị hở ô) */}
            <div className="editorial-schedule-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '16px',
              width: '100%',
            }}>
              {scheduledMovies.length === 0 ? (
                <div style={{
                  padding: '24px',
                  textAlign: 'center',
                  width: '100%',
                  gridColumn: '1 / -1',
                  color: '#64748b',
                  fontSize: '13px',
                }}>
                  Hôm nay đang cập nhật dữ liệu lịch phát sóng mới nhất...
                </div>
              ) : (
                scheduledMovies.map((item, idx) => (
                  <Link
                    key={`${item.slug}-${idx}`}
                    href={`/movie/${item.slug}`}
                    className="schedule-vertical-card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      textDecoration: 'none',
                      transition: 'transform 0.2s ease',
                      width: '100%',
                      boxSizing: 'border-box',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-3px)';
                      const titleEl = e.currentTarget.querySelector('.schedule-card-title') as HTMLElement;
                      if (titleEl) titleEl.style.color = '#f59e0b';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      const titleEl = e.currentTarget.querySelector('.schedule-card-title') as HTMLElement;
                      if (titleEl) titleEl.style.color = '#ffffff';
                    }}
                  >
                    {/* Poster Dọc (aspectRatio: 2 / 3) */}
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '2 / 3',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      backgroundColor: '#18191f',
                      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.5)',
                    }}>
                      <img
                        src={item.posterUrl || '/logof.png'}
                        alt={item.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        loading="lazy"
                      />

                      {/* Khung giờ phát sóng (Top-Left Pill) */}
                      <span style={{
                        position: 'absolute',
                        top: '6px',
                        left: '6px',
                        fontSize: '9.5px',
                        fontWeight: 900,
                        color: '#000000',
                        background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                        padding: '2px 7px',
                        borderRadius: '4px',
                        boxShadow: '0 2px 8px rgba(245, 158, 11, 0.45)',
                        zIndex: 2,
                      }}>
                        {item.releaseSchedule?.time || '10:00'}
                      </span>

                      {/* Phân loại HH3D / Anime (Top-Right Pill) */}
                      <span style={{
                        position: 'absolute',
                        top: '6px',
                        right: '6px',
                        fontSize: '9.5px',
                        fontWeight: 800,
                        color: '#f8fafc',
                        background: 'rgba(0, 0, 0, 0.75)',
                        backdropFilter: 'blur(6px)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        zIndex: 2,
                        textTransform: 'uppercase',
                      }}>
                        {item.category === 'anime' ? 'Anime' : 'HH3D'}
                      </span>
                    </div>

                    {/* Tiêu đề & Tập mới */}
                    <div style={{ padding: '0 2px' }}>
                      <h4
                        className="schedule-card-title"
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 800,
                          color: '#ffffff',
                          margin: 0,
                          marginBottom: '3px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          lineHeight: 1.3,
                          transition: 'color 0.2s ease',
                        }}
                        title={normalizeMovieTitle(item.slug, item.title)}
                      >
                        {normalizeMovieTitle(item.slug, item.title)}
                      </h4>

                      <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
                        Tập mới nhất: <span style={{ color: '#ffffff', fontWeight: 700 }}>Tập {item.currentEpisode || 1}</span>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
