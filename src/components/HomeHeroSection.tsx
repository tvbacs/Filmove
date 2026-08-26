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
  Flame,
  Info,
} from 'lucide-react';

// ================= DESIGN TOKENS (HỆ THỐNG BIẾN CHUNG DỄ DÀNG TUỲ CHỈNH) =================
export const HERO_THEME = {
  // Màu sắc nền
  bgContainer: '#0e0e12',
  bgCard: '#141418',
  bgCardHover: '#1c1d24',
  bgSpotlight: '#09090c',
  bgPill: 'rgba(255, 255, 255, 0.08)',
  bgPillActive: 'rgba(245, 158, 11, 0.15)',

  // Màu sắc chủ đạo & Accent
  colorBrand: '#f59e0b',
  colorBrandGradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
  colorDanger: '#ef4444',
  colorDangerGradient: 'linear-gradient(135deg, #ef4444, #dc2626)',
  colorBadgeBlue: '#2563eb',
  colorSuccess: '#10b981',

  // Màu chữ & Typography
  textPrimary: '#ffffff',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  textDim: '#475569',

  // Bo góc (Border Radius)
  radiusContainer: '8px',
  radiusCard: '6px',
  radiusBadge: '4px',
  radiusPill: '3px',

  // Khoảng cách & Kích thước
  cardLeftHeight: '82px',
  thumbnailWidth: '36%',
  gridGap: '14px',
  gapSm: '8px',
  gapMd: '10px',
  gapLg: '12px',
};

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
  const { activeCategory, watchlist, toggleWatchlist, requireAuth } = useUser();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [rightTab, setRightTab] = useState<'newest' | 'highlight'>('highlight');
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // Lọc và sắp xếp chuẩn danh sách 10 phim hot nhất theo logic code cũ trên git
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

  const top10List = rankedPool.slice(0, 10);
  const activeMovie = top10List[selectedIndex] || top10List[0];
  const isBookmarked = activeMovie ? watchlist.includes(activeMovie.id) : false;

  // Phim hiển thị ở cột bên phải theo Tab: Mới nhất | Nổi bật
  const displayedRightMovie = (() => {
    if (top10List.length === 0) return null;
    if (rightTab === 'newest') {
      const pool = [...movies, ...topHotMovies];
      const sortedByNew = pool.sort((a, b) => {
        const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.releaseYear || 2020) * 10000;
        const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.releaseYear || 2020) * 10000;
        return timeB - timeA;
      });
      return sortedByNew[0] || top10List[0];
    }
    const sortedByRating = [...top10List].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return sortedByRating[0] || top10List[0];
  })();

  // Autoplay cuộn phim ở giữa
  useEffect(() => {
    if (isHovered || top10List.length <= 1) return;
    autoPlayRef.current = setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % top10List.length);
    }, 6000);
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [selectedIndex, isHovered, top10List.length]);

  // ================= SKELETON LOADING (SỬ DỤNG DESIGN TOKENS) =================
  if (isLoading && top10List.length === 0) {
    return (
      <section
        className="home-master-hero-hub"
        style={{ marginBottom: '32px', width: '100%' }}
      >
        <div
          style={{
            background: HERO_THEME.bgContainer,
            borderRadius: HERO_THEME.radiusContainer,
            padding: '16px',
            border: 'none',
            boxShadow: 'none',
          }}
        >
          <div
            className="master-hero-grid-3col"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(260px, 1.15fr) minmax(0, 2.3fr) minmax(260px, 1.15fr)',
              gap: HERO_THEME.gridGap,
              alignItems: 'stretch',
              minHeight: '440px',
            }}
          >
            {/* ================= CỘT TRÁI SKELETON: ANIME ĐƯỢC ĐÁNH GIÁ CAO + BẢN QUYỀN ================= */}
            <div className="hero-col-left" style={{ display: 'flex', flexDirection: 'column', gap: HERO_THEME.gapLg, height: '100%' }}>
              <div
                className="hero-rated-card"
                style={{
                  flex: '1 1 0',
                  background: HERO_THEME.bgCard,
                  borderRadius: HERO_THEME.radiusContainer,
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 0' }}>
                  <div
                    className="hero-skeleton-box"
                    style={{ width: '150px', height: '16px', borderRadius: HERO_THEME.radiusBadge }}
                  />
                  <div
                    className="hero-skeleton-box"
                    style={{
                      width: '100%',
                      flex: '1 1 0',
                      minHeight: '140px',
                      borderRadius: HERO_THEME.radiusCard,
                    }}
                  />
                  <div
                    className="hero-skeleton-box"
                    style={{ width: '70%', height: '16px', borderRadius: HERO_THEME.radiusPill }}
                  />
                  <div
                    className="hero-skeleton-box"
                    style={{ width: '40%', height: '12px', borderRadius: HERO_THEME.radiusPill }}
                  />
                </div>
              </div>
              <div
                className="hero-skeleton-box"
                style={{
                  height: '46px',
                  borderRadius: HERO_THEME.radiusContainer,
                  background: HERO_THEME.bgCard,
                }}
              />
            </div>

            {/* ================= CỘT GIỮA SKELETON ================= */}
            <div className="hero-col-center" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div
                className="hero-skeleton-box"
                style={{
                  width: '100%',
                  height: '100%',
                  flex: '1 1 0',
                  minHeight: '380px',
                  borderRadius: HERO_THEME.radiusContainer,
                }}
              />
            </div>

            {/* ================= CỘT PHẢI SKELETON: TOP PHIM ĐANG HOT ================= */}
            <div className="hero-col-right" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div
                className="hero-skeleton-box"
                style={{
                  width: '130px',
                  height: '18px',
                  borderRadius: HERO_THEME.radiusBadge,
                  marginBottom: '14px',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: HERO_THEME.gapSm, flex: '1 1 0' }}>
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={i >= 3 ? 'hero-skeleton-desktop-only' : ''}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: HERO_THEME.gapMd,
                      padding: '0 10px 0 0',
                      minHeight: HERO_THEME.cardLeftHeight,
                      borderRadius: HERO_THEME.radiusCard,
                      background: HERO_THEME.bgCard,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      className="hero-skeleton-box"
                      style={{
                        width: HERO_THEME.thumbnailWidth,
                        minWidth: '95px',
                        maxWidth: '110px',
                        aspectRatio: '16 / 10',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: HERO_THEME.gapSm }}>
                      <div
                        className="hero-skeleton-box"
                        style={{ height: '14px', width: '80%', borderRadius: HERO_THEME.radiusPill }}
                      />
                      <div
                        className="hero-skeleton-box"
                        style={{ height: '10px', width: '45%', borderRadius: HERO_THEME.radiusPill }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="hero-section"
      className="home-master-hero-hub"
      style={{ marginBottom: '32px', width: '100%' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        style={{
          background: HERO_THEME.bgContainer,
          borderRadius: HERO_THEME.radiusContainer,
          padding: '16px',
          border: 'none',
          boxShadow: 'none',
        }}
      >
        {/* ================= BỐ CỤC 3 CỘT LINH HOẠT TỶ LỆ FR & % ================= */}
        <div
          className="master-hero-grid-3col"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(260px, 1.15fr) minmax(0, 2.3fr) minmax(260px, 1.15fr)',
            gap: HERO_THEME.gridGap,
            alignItems: 'stretch',
            minHeight: '440px',
          }}
        >
          {/* ================= 1. CỘT TRÁI: PHIM ĐƯỢC ĐÁNH GIÁ CAO / MỚI NHẤT + THÔNG TIN BẢN QUYỀN ================= */}
          <div
            className="hero-col-left"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: HERO_THEME.gapLg,
              minWidth: 0,
              height: '100%',
            }}
          >
            {displayedRightMovie && (
              <div
                className="hero-rated-card"
                style={{
                  flex: '1 1 0',
                  minHeight: 0,
                  background: HERO_THEME.bgCard,
                  borderRadius: HERO_THEME.radiusContainer,
                  padding: '14px',
                  border: 'none',
                  boxShadow: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minHeight: 0 }}>
                  {/* Header Khối */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginBottom: '10px',
                      flexShrink: 0,
                    }}
                  >
                    <Flame size={15} color={HERO_THEME.colorDanger} fill={HERO_THEME.colorDanger} />
                    <h3
                      style={{
                        fontSize: '12px',
                        fontWeight: 900,
                        color: HERO_THEME.textPrimary,
                        letterSpacing: '0.4px',
                        textTransform: 'uppercase',
                        margin: 0,
                      }}
                    >
                      {activeCategory === 'hh3d' ? 'HH3D' : 'ANIME'} {rightTab === 'newest' ? 'MỚI NHẤT' : 'ĐƯỢC ĐÁNH GIÁ CAO'}
                    </h3>
                  </div>

                  {/* Card Phim */}
                  <Link
                    href={`/movie/${displayedRightMovie.slug}`}
                    style={{
                      textDecoration: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: '1 1 0',
                      minHeight: 0,
                    }}
                  >
                    {/* Poster lớn bo góc dãn linh hoạt theo không gian */}
                    <div
                      className="hero-rated-poster"
                      style={{
                        position: 'relative',
                        width: '100%',
                        flex: '1 1 0',
                        minHeight: '140px',
                        borderRadius: HERO_THEME.radiusCard,
                        overflow: 'hidden',
                        backgroundImage: `url(${displayedRightMovie.posterUrl || displayedRightMovie.backdropUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center 20%',
                        marginBottom: '10px',
                        boxShadow: 'none',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 60%)',
                        }}
                      />
                    </div>

                    {/* Tên phim */}
                    <h4
                      style={{
                        fontSize: '15px',
                        fontWeight: 800,
                        color: HERO_THEME.textPrimary,
                        margin: '0 0 3px 0',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        flexShrink: 0,
                      }}
                    >
                      {normalizeMovieTitle(displayedRightMovie.slug, displayedRightMovie.title)}
                    </h4>

                    <p
                      style={{
                        fontSize: '11.5px',
                        color: HERO_THEME.textMuted,
                        margin: '0 0 8px 0',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        flexShrink: 0,
                      }}
                    >
                      {displayedRightMovie.originalTitle || displayedRightMovie.genres.slice(0, 2).join(' • ')}
                    </p>

                    {/* Thông số ⭐ Rating • Tập ... • Năm ... */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '11.5px',
                        color: HERO_THEME.textSecondary,
                        fontWeight: 700,
                        marginBottom: '4px',
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: HERO_THEME.colorBrand }}>
                        <Star size={12} fill={HERO_THEME.colorBrand} color={HERO_THEME.colorBrand} />
                        <span>{displayedRightMovie.rating ? Number(displayedRightMovie.rating).toFixed(1) : '9.5'}</span>
                      </div>
                      <span style={{ color: HERO_THEME.textDim }}>•</span>
                      <span style={{ color: HERO_THEME.textMuted }}>
                        {displayedRightMovie.status === 'completed'
                          ? 'Hoàn tất'
                          : displayedRightMovie.currentEpisode
                          ? `Tập ${displayedRightMovie.currentEpisode}`
                          : 'Đang phát'}
                      </span>
                      <span style={{ color: HERO_THEME.textDim }}>•</span>
                      <span style={{ color: HERO_THEME.textMuted }}>{displayedRightMovie.releaseYear || 2024}</span>
                    </div>
                  </Link>
                </div>

                {/* Tab Mới nhất | Nổi bật */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    paddingTop: '8px',
                    flexShrink: 0,
                  }}
                >
                  <button
                    onClick={() => setRightTab('newest')}
                    style={{
                      background: rightTab === 'newest' ? HERO_THEME.bgPillActive : 'transparent',
                      border: 'none',
                      padding: '4px 8px',
                      borderRadius: HERO_THEME.radiusBadge,
                      fontSize: '11.5px',
                      fontWeight: 800,
                      color: rightTab === 'newest' ? HERO_THEME.colorBrand : HERO_THEME.textMuted,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Mới nhất
                  </button>
                  <button
                    onClick={() => setRightTab('highlight')}
                    style={{
                      background: rightTab === 'highlight' ? HERO_THEME.bgPillActive : 'transparent',
                      border: 'none',
                      padding: '4px 8px',
                      borderRadius: HERO_THEME.radiusBadge,
                      fontSize: '11.5px',
                      fontWeight: 800,
                      color: rightTab === 'highlight' ? HERO_THEME.colorBrand : HERO_THEME.textMuted,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Nổi bật
                  </button>
                </div>
              </div>
            )}

            {/* KHỐI DƯỚI: THÔNG TIN BẢN QUYỀN & TÁC GIẢ */}
            <div
              className="hero-copyright-box"
              style={{
                background: HERO_THEME.bgCard,
                borderRadius: HERO_THEME.radiusContainer,
                padding: '12px 14px',
                border: 'none',
                boxShadow: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                textAlign: 'center',
                boxSizing: 'border-box',
                flexShrink: 0,
              }}
            >
              <p
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: HERO_THEME.textMuted,
                  margin: 0,
                  letterSpacing: '0.2px',
                }}
              >
                © 2026 FILMOVE. All rights reserved.
              </p>
              <p
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  color: HERO_THEME.textSecondary,
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                Made with <span style={{ color: HERO_THEME.colorDanger }}>❤️</span> by{' '}
                <span style={{ color: HERO_THEME.colorBrand, fontWeight: 900 }}>Bac</span>
              </p>
            </div>
          </div>

          {/* ================= 2. Ở GIỮA: BANNER SPOTLIGHT FULL CHIỀU CAO (NỘI DUNG DỒN XUỐNG DƯỚI) ================= */}
          <div
            className="hero-col-center"
            style={{
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              height: '100%',
            }}
          >
            {activeMovie && (
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  flex: '1 1 0',
                  minHeight: '400px',
                  borderRadius: HERO_THEME.radiusContainer,
                  overflow: 'hidden',
                  background: HERO_THEME.bgSpotlight,
                  border: 'none',
                  boxShadow: 'none',
                }}
              >
                {/* Backdrop Image */}
                <img
                  src={activeMovie.backdropUrl || activeMovie.posterUrl}
                  alt={activeMovie.title}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    transition: 'all 0.5s ease',
                  }}
                />

                {/* Dark Gradient Overlay (tối ở trên cho badges và dồn đậm ở đáy cho title/buttons) */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(to top, rgba(10, 10, 14, 0.98) 0%, rgba(10, 10, 14, 0.8) 45%, rgba(10, 10, 14, 0.2) 75%, transparent 100%), linear-gradient(to bottom, rgba(10, 10, 14, 0.6) 0%, transparent 30%)',
                  }}
                />

                {/* Nội dung bên trong banner: Badges ở TOP, Title + Buttons ở BOTTOM */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    height: '100%',
                    padding: '24px 28px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* TẦNG TRÊN (TOP): Badges: TOP # THỊNH HÀNH (MÀU ĐỎ) | HD Vietsub | Tập ... */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: HERO_THEME.gapSm, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: HERO_THEME.radiusBadge,
                        background: HERO_THEME.colorDangerGradient,
                        color: HERO_THEME.textPrimary,
                        fontSize: '11px',
                        fontWeight: 900,
                        letterSpacing: '0.4px',
                        textTransform: 'uppercase',
                        boxShadow: 'none',
                      }}
                    >
                      TOP {selectedIndex + 1} THỊNH HÀNH
                    </span>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: HERO_THEME.radiusBadge,
                        background: HERO_THEME.colorBadgeBlue,
                        color: HERO_THEME.textPrimary,
                        fontSize: '11px',
                        fontWeight: 800,
                      }}
                    >
                      HD Vietsub
                    </span>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: HERO_THEME.radiusBadge,
                        background: 'rgba(255, 255, 255, 0.1)',
                        color: HERO_THEME.textPrimary,
                        fontSize: '11px',
                        fontWeight: 800,
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      {activeMovie.status === 'completed'
                        ? 'Hoàn tất'
                        : activeMovie.currentEpisode
                        ? `Tập ${activeMovie.currentEpisode}`
                        : 'Đang phát'}
                    </span>
                  </div>

                  {/* TẦNG DƯỚI (BOTTOM): Title & Metadata & Action Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h1
                      style={{
                        fontSize: '24px',
                        fontWeight: 900,
                        color: HERO_THEME.textPrimary,
                        margin: 0,
                        lineHeight: 1.25,
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                        textShadow: '0 2px 10px rgba(0,0,0,0.9)',
                        maxWidth: '92%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {normalizeMovieTitle(activeMovie.slug, activeMovie.title).replace(/\s*\(.*?\)\s*/g, '').trim()}
                    </h1>

                  {/* Metadata */}
                  <div
                    style={{
                      fontSize: '12px',
                      color: HERO_THEME.textMuted,
                      margin: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      flexWrap: 'wrap',
                    }}
                  >
                    {activeMovie.originalTitle && <span>{activeMovie.originalTitle}</span>}
                    {activeMovie.originalTitle && <span>•</span>}
                    <span style={{ color: HERO_THEME.colorBrand, fontWeight: 800 }}>⭐ {activeMovie.rating ? Number(activeMovie.rating).toFixed(1) : '8.5'}</span>
                    <span>•</span>
                    <span>{activeMovie.releaseYear || 2026}</span>
                    <span>•</span>
                    <span>{activeMovie.genres.slice(0, 3).join(' • ')}</span>
                  </div>

                  {/* Mô Tả Phim (Overview / Description) */}
                  {(() => {
                    const raw = activeMovie.overview || activeMovie.description || '';
                    const cleanDesc = raw
                      .replace(/&quot;/g, '"')
                      .replace(/&amp;/g, '&')
                      .replace(/&lt;/g, '<')
                      .replace(/&gt;/g, '>')
                      .replace(/&#39;/g, "'")
                      .replace(/&apos;/g, "'")
                      .replace(/&nbsp;/g, ' ')
                      .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
                      .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))
                      .replace(/<[^>]+>/g, '')
                      .trim();
                    if (!cleanDesc) return null;
                    return (
                      <p
                        style={{
                          fontSize: '13px',
                          color: '#cbd5e1',
                          lineHeight: 1.5,
                          margin: '2px 0 0 0',
                          maxWidth: '92%',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          textShadow: '0 1px 6px rgba(0,0,0,0.8)',
                        }}
                      >
                        {cleanDesc}
                      </p>
                    );
                  })()}

                  {/* Action Buttons: Xem ngay | Thư viện | Chi tiết (Đồng bộ chuẩn height 32px + Hover Effect) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: HERO_THEME.gapSm, flexWrap: 'wrap', marginTop: '4px' }}>
                    <Link
                      href={`/watch/${activeMovie.slug}/${activeMovie.episodes?.[0]?.slug || 'tap-1'}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        height: '32px',
                        padding: '0 16px',
                        borderRadius: HERO_THEME.radiusBadge,
                        background: HERO_THEME.colorBrand,
                        color: '#000000',
                        fontSize: '12px',
                        fontWeight: 900,
                        textDecoration: 'none',
                        cursor: 'pointer',
                        lineHeight: 1,
                        boxSizing: 'border-box',
                        transition: 'all 0.2s ease',
                        boxShadow: 'none',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = '0 3px 12px rgba(245, 158, 11, 0.35)';
                        e.currentTarget.style.filter = 'brightness(1.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = 'none';
                        e.currentTarget.style.filter = 'brightness(1)';
                      }}
                    >
                      <Play size={13} fill="currentColor" />
                      <span>Xem ngay</span>
                    </Link>

                    <button
                      onClick={() => requireAuth(() => toggleWatchlist(activeMovie.id))}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        height: '32px',
                        padding: '0 14px',
                        borderRadius: HERO_THEME.radiusBadge,
                        background: HERO_THEME.bgPill,
                        color: HERO_THEME.textPrimary,
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: 'none',
                        lineHeight: 1,
                        boxSizing: 'border-box',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#f59e0b';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = HERO_THEME.textPrimary;
                        e.currentTarget.style.background = HERO_THEME.bgPill;
                      }}
                    >
                      {isBookmarked ? <Check size={13} color={HERO_THEME.colorSuccess} /> : <Plus size={13} color="currentColor" />}
                      <span>{isBookmarked ? 'Đã lưu' : 'Thư viện'}</span>
                    </button>

                    <Link
                      href={`/movie/${activeMovie.slug}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        height: '32px',
                        padding: '0 14px',
                        borderRadius: HERO_THEME.radiusBadge,
                        background: HERO_THEME.bgPill,
                        color: HERO_THEME.textPrimary,
                        fontSize: '12px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        lineHeight: 1,
                        boxSizing: 'border-box',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#f59e0b';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = HERO_THEME.textPrimary;
                        e.currentTarget.style.background = HERO_THEME.bgPill;
                      }}
                    >
                      <Info size={13} color="currentColor" />
                      <span>Chi tiết</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

          {/* ================= 3. CỘT PHẢI: LIST 10 PHIM CUỘN LINH HOẠT ================= */}
          <div
            className="hero-col-right"
            style={{
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              height: '100%',
            }}
          >
            {/* Header Cột Phải */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: HERO_THEME.gapSm,
                marginBottom: HERO_THEME.gapMd,
                paddingLeft: '4px',
                flexShrink: 0,
              }}
            >
              <Flame size={18} color={HERO_THEME.colorDanger} fill={HERO_THEME.colorDanger} />
              <h2
                style={{
                  fontSize: '14px',
                  fontWeight: 900,
                  color: HERO_THEME.textPrimary,
                  letterSpacing: '0.6px',
                  textTransform: 'uppercase',
                  margin: 0,
                }}
              >
                Top Phim Đang Hot
              </h2>
            </div>

            {/* Danh sách 10 phim co giãn linh hoạt chiếm trọn chiều cao (Flex 1) */}
            <div
              className="top10-scroll-list"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: HERO_THEME.gapSm,
                overflowY: 'auto',
                flex: '1 1 0',
                minHeight: 0,
                paddingRight: '2px',
              }}
            >
              {top10List.map((movie, idx) => {
                const isSelected = selectedIndex === idx;
                const normalizedTitle = normalizeMovieTitle(movie.slug, movie.title);
                const epText = movie.status === 'completed'
                  ? 'Hoàn tất'
                  : movie.currentEpisode
                  ? `Tập ${movie.currentEpisode}`
                  : 'Đang phát';

                return (
                  <div
                    key={movie.id || movie.slug || idx}
                    onClick={() => setSelectedIndex(idx)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      gap: HERO_THEME.gapMd,
                      padding: '0 10px 0 0',
                      flex: '0 0 auto',
                      minHeight: HERO_THEME.cardLeftHeight,
                      borderRadius: HERO_THEME.radiusCard,
                      overflow: 'hidden',
                      background: isSelected ? HERO_THEME.bgCardHover : HERO_THEME.bgCard,
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                      boxShadow: 'none',
                    }}
                  >
                    {/* Thumbnail ảnh poster */}
                    <div
                      style={{
                        position: 'relative',
                        width: HERO_THEME.thumbnailWidth,
                        minWidth: '95px',
                        maxWidth: '110px',
                        aspectRatio: '16 / 10',
                        height: '100%',
                        backgroundImage: `url(${movie.posterUrl || movie.backdropUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center 20%',
                        backgroundColor: '#1e1e24',
                        flexShrink: 0,
                      }}
                    >
                      {/* Badge số thứ hạng */}
                      <div
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          padding: '2px 7px',
                          borderTopLeftRadius: HERO_THEME.radiusCard,
                          borderBottomRightRadius: HERO_THEME.radiusBadge,
                          background: isSelected
                            ? HERO_THEME.colorBrandGradient
                            : idx === 0
                            ? '#f59e0b'
                            : idx === 1
                            ? '#eab308'
                            : idx === 2
                            ? '#f97316'
                            : 'rgba(34, 34, 42, 0.95)',
                          color: isSelected || idx < 3 ? '#000000' : HERO_THEME.textPrimary,
                          fontSize: '11px',
                          fontWeight: 900,
                          lineHeight: 1.2,
                          zIndex: 2,
                          boxShadow: 'none',
                        }}
                      >
                        #{idx + 1}
                      </div>
                    </div>

                    {/* Title & Info */}
                    <div style={{ flex: 1, minWidth: 0, padding: '6px 0' }}>
                      <h4
                        style={{
                          fontSize: '13px',
                          fontWeight: 800,
                          color: isSelected ? HERO_THEME.colorBrand : HERO_THEME.textPrimary,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          margin: '0 0 4px 0',
                          lineHeight: 1.25,
                        }}
                      >
                        {normalizedTitle}
                      </h4>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '11px',
                          color: HERO_THEME.textMuted,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: HERO_THEME.colorBrand }}>
                          <Star size={10} fill={HERO_THEME.colorBrand} color={HERO_THEME.colorBrand} />
                          <span style={{ fontWeight: 800 }}>
                            {movie.rating ? Number(movie.rating).toFixed(1) : '8.5'}
                          </span>
                        </div>
                        <span>•</span>
                        <span>{epText}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
