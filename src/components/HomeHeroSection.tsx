'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  Info,
} from 'lucide-react';

interface HomeHeroSectionProps {
  movies: Movie[];
  topHotMovies: Movie[];
  isLoading?: boolean;
}

export const HomeHeroSection: React.FC<HomeHeroSectionProps> = ({
  movies = [],
  topHotMovies = [],
  isLoading = false,
}) => {
  const router = useRouter();
  const { watchlist, toggleWatchlist, requireAuth } = useUser();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // Lọc và sắp xếp chuẩn danh sách 10 phim hot nhất theo điểm Đánh Giá (Rating cao nhất lên đầu)
  const rankedPool = (() => {
    const seen = new Set<string>();
    const pool: Movie[] = [];
    for (const m of [...topHotMovies, ...movies]) {
      const key = String(m.id || m.slug);
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push(m);
    }
    return pool.sort((a, b) => {
      const scoreA = (a.rating || 8.0) * 1000 + (a.ratingCount || a.views || 0) * 0.01;
      const scoreB = (b.rating || 8.0) * 1000 + (b.ratingCount || b.views || 0) * 0.01;
      return scoreB - scoreA;
    });
  })();

  const heroList = rankedPool.slice(0, 6);
  const top10List = rankedPool.slice(0, 10);
  const currentMovie = heroList[currentIndex] || heroList[0];
  const isBookmarked = currentMovie ? watchlist.includes(currentMovie.id) : false;

  const currentTitleRaw = currentMovie ? normalizeMovieTitle(currentMovie.slug, currentMovie.title) : '';
  const cleanTitle = currentTitleRaw.split(/[\(（]/)[0].replace(/[\(\)（）]/g, '').trim();
  const extractedParen = currentMovie?.title?.match(/[\(（]([^\)）]+)[\)）]/)?.[1]?.trim() || '';
  const rawOrigin = currentMovie?.originalTitle?.trim() || '';
  const subTitle =
    rawOrigin && rawOrigin.toLowerCase() !== cleanTitle.toLowerCase()
      ? rawOrigin
      : extractedParen && extractedParen.toLowerCase() !== cleanTitle.toLowerCase()
      ? extractedParen
      : '';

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

  if (isLoading && heroList.length === 0) {
    const shimmer: React.CSSProperties = {
      background: 'linear-gradient(90deg, #161922 0%, #252a38 50%, #161922 100%)',
      backgroundSize: '400% 100%',
      animation: 'shimmer 2.6s ease-in-out infinite',
    };
    const bar = (w: string, h: string, r = '4px', extra?: React.CSSProperties): React.CSSProperties => ({
      width: w,
      height: h,
      borderRadius: r,
      backgroundColor: '#161922',
      ...shimmer,
      ...extra,
    });

    return (
      <section id="hero-section" className="home-hero-section-wrapper" style={{ marginBottom: '28px' }}>
        <div
          style={{
            background: '#0b0b0b',
            borderRadius: '8px',
            padding: '24px 22px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={bar('160px', '18px')} />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
              gap: '20px',
              alignItems: 'stretch',
            }}
            className="home-hero-grid-2col"
          >
            {/* Cột Trái: Banner Skeleton chi tiết */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                borderRadius: '8px',
                overflow: 'hidden',
                background: '#12141c',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '24px',
                border: 'none',
                minHeight: '410px',
              }}
            >
              {/* Shimmer background */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  ...shimmer,
                  opacity: 0.35,
                }}
              />

              {/* Góc trên: 3 Badges Skeleton */}
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div style={bar('140px', '24px', '4px', { backgroundColor: '#1c202e' })} />
                <div style={bar('70px', '24px', '4px', { backgroundColor: '#1c202e' })} />
                <div style={bar('50px', '24px', '4px', { backgroundColor: '#1c202e' })} />
              </div>

              {/* Góc dưới: Title, Description, Buttons & Dots */}
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {/* Title */}
                <div style={bar('60%', '26px', '4px', { backgroundColor: '#202538' })} />
                {/* Subtitle / Genre info */}
                <div style={bar('40%', '14px', '4px')} />
                {/* Description lines */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '2px' }}>
                  <div style={bar('85%', '12px', '3px')} />
                  <div style={bar('65%', '12px', '3px')} />
                </div>

                {/* Action Buttons & Dots */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div style={bar('100px', '36px', '6px', { backgroundColor: '#202538' })} />
                    <div style={bar('90px', '36px', '6px')} />
                    <div style={bar('38px', '36px', '6px')} />
                  </div>
                  {/* Dots indicator */}
                  <div style={bar('60px', '8px', '4px')} />
                </div>
              </div>
            </div>

            {/* Cột Phải: 5 Items Xếp Hạng Chuẩn UI */}
            <div className="home-hero-right-col" style={{ minWidth: 0, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={bar('24px', '24px', '4px', { backgroundColor: '#1a1d28', flexShrink: 0 })} />
                  <div style={bar('52px', '52px', '6px', { backgroundColor: '#181c28', flexShrink: 0 })} />
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={bar('75%', '15px', '4px', { backgroundColor: '#1c202e' })} />
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <div style={bar('45px', '12px', '3px')} />
                      <div style={bar('55px', '12px', '3px')} />
                      <div style={bar('40px', '12px', '3px')} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!currentMovie) return null;

  return (
    <section
      id="hero-section"
      className="home-hero-section-wrapper"
      style={{ marginBottom: '32px' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        style={{
          background: '#0b0b0b',
          borderRadius: '8px',
          padding: '24px 22px',
        }}
      >
        {/* ================= HEADER CHUNG: TOP PHIM ĐANG HOT ================= */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            marginBottom: '16px',
          }}
        >
          <Flame size={18} color="#ef4444" fill="#ef4444" />
          <h2
            style={{
              fontSize: '15px',
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: '0.4px',
              textTransform: 'uppercase',
              margin: 0,
            }}
          >
            Top Phim Đang Hot
          </h2>
        </div>

        {/* ================= GRID 2 CỘT TỶ LỆ CÂN ĐỐI (1.72fr : 1fr) ================= */}
        {/* ================= GRID 2 CỘT TỶ LỆ CÂN ĐỐI (2fr : 1fr) ================= */}
        <div
          className="home-hero-grid-2col"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
            gap: '20px',
            alignItems: 'stretch',
          }}
        >
          {/* ================= CỘT TRÁI: BANNER CINEMATIC ĐẦY ĐỦ THÔNG TIN ================= */}
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%' }}>
            <div
              style={{
                position: 'relative',
                width: '100%',
                borderRadius: '8px',
                overflow: 'hidden',
                background: '#0a0a0c',
                height: '100%',
                minHeight: '410px',
              }}
            >
              {/* Backdrop Image */}
              <img
                src={currentMovie.backdropUrl || currentMovie.posterUrl}
                alt={currentMovie.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  transition: 'opacity 0.4s ease',
                }}
              />

              {/* Top Dark Gradient (nhẹ nhàng, tự nhiên) */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '65px',
                  background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.1) 50%, transparent 100%)',
                  zIndex: 2,
                  pointerEvents: 'none',
                }}
              />

              {/* Cinematic Multi-stop Gradient Overlay */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(8, 9, 12, 0.98) 0%, rgba(8, 9, 12, 0.75) 45%, rgba(8, 9, 12, 0.25) 80%, rgba(8, 9, 12, 0.1) 100%)',
                  zIndex: 2,
                }}
              />

              {/* Top Badges (Góc Trên Bên Trái - Độ tương phản cao, nổi bật trên mọi ảnh) */}
              <div
                style={{
                  position: 'absolute',
                  top: '18px',
                  left: '20px',
                  zIndex: 4,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    background: '#f59e0b',
                    color: '#000000',
                    fontSize: '11px',
                    fontWeight: 900,
                    padding: '5px 12px',
                    borderRadius: '4px',
                    letterSpacing: '0.4px',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.6)',
                  }}
                >
                  TOP {currentIndex + 1} THỊNH HÀNH
                </span>
                <span
                  style={{
                    background: '#2563eb',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '5px 10px',
                    borderRadius: '4px',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.6)',
                  }}
                >
                  HD Vietsub
                </span>
                <span
                  style={{
                    background: '#1e293b',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '4px 10px',
                    borderRadius: '4px',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.6)',
                  }}
                >
                  {currentMovie.currentEpisode ? `Tập ${currentMovie.currentEpisode}` : currentMovie.totalEpisodes ? `${currentMovie.totalEpisodes} Tập` : 'Full'}
                </span>
              </div>

              {/* Navigation Arrows on Left & Right */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevSlide();
                }}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '48%',
                  transform: 'translateY(-50%)',
                  zIndex: 5,
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'rgba(0, 0, 0, 0.65)',
                  backdropFilter: 'blur(6px)',
                  border: 'none',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(245, 158, 11, 0.9)';
                  e.currentTarget.style.color = '#000000';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.65)';
                  e.currentTarget.style.color = '#ffffff';
                }}
                aria-label="Previous slide"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextSlide();
                }}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '48%',
                  transform: 'translateY(-50%)',
                  zIndex: 5,
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'rgba(0, 0, 0, 0.65)',
                  backdropFilter: 'blur(6px)',
                  border: 'none',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(245, 158, 11, 0.9)';
                  e.currentTarget.style.color = '#000000';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.65)';
                  e.currentTarget.style.color = '#ffffff';
                }}
                aria-label="Next slide"
              >
                <ChevronRight size={16} />
              </button>

              {/* Bottom Content Area: Tiêu Đề, Metadata, Mô Tả & Action Buttons */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '20px',
                  right: '20px',
                  zIndex: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                {/* Movie Title */}
                <h3
                  style={{
                    fontSize: '30px',
                    fontWeight: 900,
                    color: '#ffffff',
                    lineHeight: 1.25,
                    margin: 0,
                    textShadow: '0 2px 10px rgba(0,0,0,0.95)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '75%',
                  }}
                >
                  {cleanTitle}
                </h3>

                {/* Tên Phụ / Tên Gốc / Tên Tiếng Anh / Romaji */}
                {subTitle && (
                  <div
                    style={{
                      fontSize: '13px',
                      color: '#cbd5e1',
                      fontWeight: 600,
                      marginTop: '1px',
                      marginBottom: '2px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '75%',
                      textShadow: '0 1px 4px rgba(0,0,0,0.85)',
                    }}
                  >
                    {subTitle}
                  </div>
                )}

                {/* Sub Metadata: Year • Genres • Rating */}
                <div
                  style={{
                    fontSize: '12px',
                    color: '#cbd5e1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    flexWrap: 'wrap',
                    maxWidth: '85%',
                  }}
                >
                  <span style={{ color: '#f59e0b', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                    <Star size={12} fill="#f59e0b" />
                    {currentMovie.rating || 9.3}
                  </span>
                  <span>•</span>
                  <span>{currentMovie.releaseYear || 2024}</span>
                  <span>•</span>
                  <span>
                    {currentMovie.genres && currentMovie.genres.length > 0
                      ? currentMovie.genres.slice(0, 3).join(' • ')
                      : 'Hành Động • Hoạt Hình'}
                  </span>
                  <span>•</span>
                  <span style={{ color: '#94a3b8' }}>
                    {(currentMovie.ratingCount || 1178).toLocaleString()} đánh giá
                  </span>
                </div>

                {/* Mô tả tóm tắt nội dung (Tối đa 1 dòng, 75% width) */}
                <p
                  style={{
                    fontSize: '12.5px',
                    color: '#94a3b8',
                    lineHeight: 1.45,
                    margin: '3px 0 6px 0',
                    display: '-webkit-box',
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '75%',
                    textShadow: '0 1px 4px rgba(0,0,0,0.9)',
                  }}
                >
                  {currentMovie.description
                    ? currentMovie.description.replace(/<[^>]*>?/gm, '').trim()
                    : `Theo dõi câu chuyện hấp dẫn của ${cleanTitle} trọn bộ full HD tại FILMOVE.`}
                </p>

                {/* Action Buttons Row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
                  {/* Nút Xem Ngay */}
                  <Link
                    href={`/movie/${currentMovie.slug}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '9px 20px',
                      borderRadius: '4px',
                      background: '#f59e0b',
                      color: '#000000',
                      fontSize: '13px',
                      fontWeight: 800,
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#fbbf24';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#f59e0b';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <Play size={14} fill="#000000" />
                    <span>Xem ngay</span>
                  </Link>

                  {/* Nút Thư Viện */}
                  <button
                    onClick={() => {
                      requireAuth(() => {
                        toggleWatchlist(currentMovie.id);
                      }, 'Vui lòng đăng nhập để lưu phim vào thư viện!');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '9px 16px',
                      borderRadius: '4px',
                      background: isBookmarked ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                      border: 'none',
                      color: isBookmarked ? '#f59e0b' : '#ffffff',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (!isBookmarked) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isBookmarked) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                    }}
                  >
                    {isBookmarked ? <Check size={14} /> : <Plus size={14} />}
                    <span>{isBookmarked ? 'Đã lưu' : 'Thư viện'}</span>
                  </button>

                  {/* Nút Chi Tiết */}
                  <Link
                    href={`/movie/${currentMovie.slug}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '9px 14px',
                      borderRadius: '4px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      color: '#cbd5e1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                      e.currentTarget.style.color = '#ffffff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.color = '#cbd5e1';
                    }}
                  >
                    <Info size={13} />
                    <span>Chi tiết</span>
                  </Link>
                </div>
              </div>

              {/* Slide Dots Indicator at Bottom Right */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '16px',
                  right: '20px',
                  zIndex: 5,
                  display: 'flex',
                  gap: '5px',
                }}
              >
                {heroList.map((_, i) => (
                  <div
                    key={i}
                    onClick={() => setCurrentIndex(i)}
                    style={{
                      width: currentIndex === i ? '16px' : '6px',
                      height: '4px',
                      borderRadius: '2px',
                      background: currentIndex === i ? '#f59e0b' : 'rgba(255, 255, 255, 0.3)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* ================= CỘT PHẢI: DANH SÁCH TOP 10 PHIM HOT ================= */}
          <div
            className="home-hero-right-col"
            style={{
              position: 'relative',
              minWidth: 0,
              minHeight: 0,
              height: '100%',
              width: '100%',
              background: 'transparent',
            }}
          >
            {/* Danh sách 10 Item Xếp Hạng - Có thể cuộn mượt mà xem trọn vẹn top 10 */}
            <div
              className="home-hero-top-list"
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                overflowY: 'auto',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                paddingRight: '2px',
              }}
            >
              {top10List.map((m, idx) => {
                const rank = idx + 1;
                const isTop3 = rank <= 3;
                const rankColor = rank === 1 ? '#f59e0b' : rank === 2 ? '#f97316' : rank === 3 ? '#fbbf24' : '#ffffff';

                return (
                  <Link
                    key={m.id || m.slug}
                    href={`/movie/${m.slug}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      textDecoration: 'none',
                      transition: 'all 0.15s ease',
                      boxSizing: 'border-box',
                      flexShrink: 0,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                      e.currentTarget.style.transform = 'translateX(0)';
                    }}
                  >
                    {/* Số thứ tự nghệ thuật (Không border, chữ to đậm) */}
                    <span
                      style={{
                        width: '24px',
                        fontSize: '20px',
                        fontWeight: 900,
                        fontStyle: 'italic',
                        textAlign: 'center',
                        color: rankColor,
                        textShadow: isTop3
                          ? '0 0 12px rgba(245, 158, 11, 0.45), 0 2px 4px rgba(0,0,0,0.8)'
                          : '0 2px 4px rgba(0,0,0,0.8)',
                        flexShrink: 0,
                        lineHeight: 1,
                      }}
                    >
                      {rank}
                    </span>

                    {/* Poster Thumbnail */}
                    <div
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        flexShrink: 0,
                        background: '#1a1c23',
                      }}
                    >
                      <img
                        src={m.posterUrl || m.backdropUrl}
                        alt={m.title}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </div>

                    {/* Movie Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4
                        style={{
                          fontSize: '15px',
                          fontWeight: 700,
                          color: '#ffffff',
                          margin: '0 0 5px 0',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          lineHeight: 1.35,
                        }}
                      >
                        {normalizeMovieTitle(m.slug, m.title)}
                      </h4>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                        <span style={{ color: '#f59e0b', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <Star size={12} fill="#f59e0b" />
                          {m.rating || 9.5}
                        </span>
                        <span style={{ color: '#64748b' }}>•</span>
                        <span style={{ color: '#94a3b8' }}>
                          {m.currentEpisode ? `Tập ${m.currentEpisode}` : m.totalEpisodes ? `${m.totalEpisodes} tập` : 'Full'} • Vietsub
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
