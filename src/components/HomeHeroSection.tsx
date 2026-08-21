'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle } from '@/services/movieApi';
import {
  Play,
  Plus,
  Check,
  Star,
  ChevronLeft,
  ChevronRight,
  Flame,
  ArrowRight,
} from 'lucide-react';

interface HomeHeroSectionProps {
  movies: Movie[];
  topHotMovies: Movie[];
  isLoading?: boolean;
}

interface ScheduleItem {
  movie: Movie;
  label: string;
  time: string;
}

export const HomeHeroSection: React.FC<HomeHeroSectionProps> = ({
  movies = [],
  topHotMovies = [],
  isLoading = false,
}) => {
  const { watchlist, toggleWatchlist } = useUser();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([]);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  const heroList = movies.slice(0, 6);

  // Gộp nguồn để luôn đủ 10 item; rank 2–11 (featured #1 ở cột trái)
  const rankedPool = (() => {
    const seen = new Set<string>();
    const pool: Movie[] = [];
    for (const m of [...topHotMovies, ...movies]) {
      const key = String(m.id || m.slug);
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push(m);
    }
    return pool;
  })();
  const topList = rankedPool.length >= 11
    ? rankedPool.slice(1, 11)
    : rankedPool.slice(0, 10);
  const rankStart = rankedPool.length >= 11 ? 2 : 1;

  const currentMovie = heroList[currentIndex] || heroList[0];
  const isBookmarked = currentMovie ? watchlist.includes(currentMovie.id) : false;

  const nextSlide = () => {
    if (heroList.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % heroList.length);
  };

  const prevSlide = () => {
    if (heroList.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + heroList.length) % heroList.length);
  };

  useEffect(() => {
    if (isHovered || heroList.length <= 1) return;
    autoPlayRef.current = setInterval(nextSlide, 6000);
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [currentIndex, isHovered, heroList.length]);

  useEffect(() => {
    let isSubscribed = true;
    const today = new Date().getDay();
    const tomorrow = (today + 1) % 7;

    fetch('/api/schedule?category=all')
      .then((res) => res.json())
      .then((json) => {
        if (!isSubscribed || !json.success || !json.data) return;

        const items: ScheduleItem[] = [];
        const todayMovies = (json.data[today] || []) as Movie[];
        const tomorrowMovies = (json.data[tomorrow] || []) as Movie[];

        todayMovies.slice(0, 3).forEach((movie) => {
          items.push({
            movie,
            label: 'Hôm nay',
            time: movie.releaseSchedule?.time || '20:00',
          });
        });
        tomorrowMovies.slice(0, 3).forEach((movie) => {
          items.push({
            movie,
            label: 'Ngày mai',
            time: movie.releaseSchedule?.time || '18:30',
          });
        });

        setScheduleItems(items.slice(0, 5));
      })
      .catch((err) => console.error('Failed to load hero schedule:', err));

    return () => {
      isSubscribed = false;
    };
  }, []);

  if (isLoading && heroList.length === 0) {
    return (
      <div className="home-hero-grid" style={{ marginBottom: '28px' }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: '100%',
              minHeight: i === 0 ? '280px' : '240px',
              borderRadius: 'var(--radius-card)',
              backgroundColor: '#121316',
              overflow: 'hidden',
            }}
          >
            <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
          </div>
        ))}
      </div>
    );
  }

  if (!currentMovie) return null;

  return (
    <section style={{ marginBottom: '28px' , padding: '20px 20px 26px 20px', backgroundColor:'#040404',borderRadius:'4px'}}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '14px',
}}>
        <Flame size={16} color="#ef4444" />
        <h2 style={{
          fontSize: '15px',
          fontWeight: 800,
          color: '#fff',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          margin: 0,
        }}>
          Đang Hot Hôm Nay
        </h2>
      </div>

      <div className="home-hero-grid">
        {/* ================= CỘT 1: FEATURED #1 ================= */}
        <div
          className="home-hero-featured"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            background: 'var(--bg-secondary, #18191d)',
            borderRadius: 'var(--radius-card)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            minHeight: '350px',
          }}
        >
          <div style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16 / 9',
            maxHeight: '240px',
            flexShrink: 0,
            background: '#0c0c0c',
            overflow: 'hidden',
          }}>
            <img
              src={currentMovie.backdropUrl || currentMovie.posterUrl}
              alt={currentMovie.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 22%',
              }}
            />
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 55%)',
            }} />

            <div style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              background: '#f59e0b',
              color: '#000',
              fontSize: '12px',
              fontWeight: 900,
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              zIndex: 2,
            }}>
              #1
            </div>

            <div style={{
              position: 'absolute',
              bottom: '8px',
              left: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              background: 'rgba(0,0,0,0.7)',
              padding: '2px 7px',
              borderRadius: 'var(--radius-sm)',
              zIndex: 2,
              fontSize: '11px',
              fontWeight: 800,
              color: '#f59e0b',
            }}>
              <Star size={11} fill="#f59e0b" />
              {currentMovie.rating || 9.2}
            </div>

            {heroList.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.preventDefault(); prevSlide(); }}
                  style={{
                    position: 'absolute',
                    left: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.5)',
                    border: 'none',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    zIndex: 5,
                    opacity: isHovered ? 1 : 0.3,
                    transition: 'opacity 0.2s',
                  }}
                  aria-label="Previous"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={(e) => { e.preventDefault(); nextSlide(); }}
                  style={{
                    position: 'absolute',
                    right: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.5)',
                    border: 'none',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    zIndex: 5,
                    opacity: isHovered ? 1 : 0.3,
                    transition: 'opacity 0.2s',
                  }}
                  aria-label="Next"
                >
                  <ChevronRight size={16} />
                </button>
              </>
            )}
          </div>

          <div style={{
            padding: '16px 16px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flex: 1,
            minHeight: '160px',
            minWidth: 0,
          }}>
            <Link href={`/movie/${currentMovie.slug}`} style={{ textDecoration: 'none', minWidth: 0, overflow: 'hidden' }}>
              <h1 style={{
                fontSize: 'clamp(14px, 1.7vw, 17px)',
                fontWeight: 900,
                color: '#fff',
                lineHeight: 1.25,
                margin: 0,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#f59e0b')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#fff')}
              title={normalizeMovieTitle(currentMovie.slug, currentMovie.title)}
              >
                {normalizeMovieTitle(currentMovie.slug, currentMovie.title)}
              </h1>
            </Link>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              color: 'var(--text-muted)',
              flexWrap: 'wrap',
            }}>
              <span>{currentMovie.releaseYear || 2024}</span>
              {currentMovie.genres && currentMovie.genres.length > 0 && (
                <>
                  <span>•</span>
                  <span>{currentMovie.genres.slice(0, 3).join(', ')}</span>
                </>
              )}
            </div>

            {currentMovie.overview && (
              <p style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.5)',
                margin: 0,
                lineHeight: 1.45,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {currentMovie.overview}
              </p>
            )}

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: 'auto',
              paddingTop: '4px',
              flexWrap: 'wrap',
            }}>
              <Link
                href={`/watch/${currentMovie.slug}/${currentMovie.currentEpisode || 1}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '7px 14px',
                  borderRadius: 'var(--radius-btn-sm)',
                  background: '#f59e0b',
                  color: '#000',
                  fontSize: '12px',
                  fontWeight: 800,
                  textDecoration: 'none',
                }}
              >
                <Play size={12} fill="#000" />
                Xem ngay
              </Link>

              <button
                onClick={() => toggleWatchlist(currentMovie.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-btn-sm)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {isBookmarked ? <Check size={12} color="#f59e0b" /> : <Plus size={12} />}
                {isBookmarked ? 'Đã lưu' : 'Thư viện'}
              </button>
            </div>

            {heroList.length > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '4px',
                paddingTop: '2px',
              }}>
                {heroList.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    style={{
                      width: currentIndex === idx ? '14px' : '5px',
                      height: '5px',
                      borderRadius: '3px',
                      background: currentIndex === idx ? '#f59e0b' : 'rgba(255,255,255,0.25)',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                      transition: 'all 0.25s',
                    }}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ================= CỘT 2: TOP LIST — cùng height cột trái ================= */}
        <div className="home-hero-col-wrap">
          <div className="home-hero-col-fill home-top-list-scroll home-hero-col-scroll">
            {topList.map((movie, idx) => {
              const rank = idx + rankStart;
              return (
                <Link
                  key={movie.id || movie.slug}
                  href={`/movie/${movie.slug}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: idx === 0 ? '0 4px 10px' : '10px 4px',
                    textDecoration: 'none',
                    transition: 'opacity 0.2s',
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.75')}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
                >
                <div style={{
                  width: '32px',
                  flexShrink: 0,
                  fontSize: rank <= 3 ? '28px' : '24px',
                  fontWeight: 900,
                  color: rank <= 3 ? '#f59e0b' : '#ffffff',
                  lineHeight: 1,
                  textAlign: 'center',
                  fontVariantNumeric: 'tabular-nums',
                }}>
                  {rank}
                </div>

                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: '#0c0c0c',
                  }}>
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      color: '#fff',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      lineHeight: 1.3,
                    }}>
                      {normalizeMovieTitle(movie.slug, movie.title)}
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      marginTop: '4px',
                    }}>
                      <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                        color: '#f59e0b',
                        fontWeight: 700,
                      }}>
                        <Star size={12} fill="#f59e0b" />
                        {movie.rating || 9.0}
                      </span>
                      <span>•</span>
                      <span>
                        {movie.currentEpisode ? `Tập ${movie.currentEpisode}` : 'Full'}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ================= CỘT 3: LỊCH CHIẾU — cùng height (ẩn trên mobile) ================= */}
        <div className="home-hero-col-wrap home-hero-schedule-col">
          <div
            className="home-hero-col-fill"
            style={{
              background: 'var(--bg-secondary, #18191d)',
              borderRadius: 'var(--radius-card)',
              padding: '12px 14px',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              marginBottom: '2px',
              flexShrink: 0,
            }}>
              <h3 style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#fff',
                letterSpacing: '0.6px',
                textTransform: 'uppercase',
                margin: 0,
              }}>
                Lịch Chiếu Sắp Tới
              </h3>
              <Link
                href="/schedule"
                style={{
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                  textDecoration: 'none',
                  flexShrink: 0,
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#f59e0b')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                Xem tất cả <ArrowRight size={12} />
              </Link>
            </div>

            <div className="home-hero-col-scroll home-top-list-scroll">
              {scheduleItems.length === 0 ? (
                <div style={{
                  padding: '20px 4px',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '12px',
                }}>
                  Chưa có lịch chiếu gần đây.
                </div>
              ) : (
                scheduleItems.map((item, idx) => (
                  <Link
                    key={`${item.movie.id || item.movie.slug}-${idx}`}
                    href={`/movie/${item.movie.slug}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 0',
                      textDecoration: 'none',
                      background: 'transparent',
                      borderBottom: idx < scheduleItems.length - 1
                        ? '1px solid rgba(255,255,255,0.08)'
                        : 'none',
                      transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.75')}
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
                  >
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      flexShrink: 0,
                      background: '#0c0c0c',
                    }}>
                      <img
                        src={item.movie.posterUrl}
                        alt={item.movie.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        loading="lazy"
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#fff',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {normalizeMovieTitle(item.movie.slug, item.movie.title)}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        marginTop: '2px',
                      }}>
                        {item.movie.currentEpisode
                          ? `Tập ${item.movie.currentEpisode}`
                          : 'Tập mới'}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#f59e0b',
                        fontWeight: 700,
                        marginTop: '2px',
                      }}>
                        {item.label}, {item.time}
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
