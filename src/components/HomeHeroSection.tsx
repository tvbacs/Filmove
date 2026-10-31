'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle, cleanHtml, calculateHeroHotScore } from '@/services/movieApi';
import { getOptimizedImageUrl } from '@/lib/imageProxy';
import {
  Play,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Star,
  Flame,
  Tag,
} from 'lucide-react';

interface HomeHeroSectionProps {
  movies: Movie[];
  topHotMovies: Movie[];
  isLoading?: boolean;
}

interface HeroPosterImageProps {
  src?: string;
  alt: string;
  isActive?: boolean;
}

/**
 * Component hiển thị poster phim với hiệu ứng Skeleton Shimmer tự động.
 * Khi ảnh chưa load xong hoặc chưa được cấp src (ngoài tầm mắt), hiển thị shimmer thanh lịch.
 * Khi ảnh load xong, fade-in mượt mà, không bao giờ để lộ khoảng đen chết.
 */
const HeroPosterImage: React.FC<HeroPosterImageProps> = ({ src, alt, isActive = false }) => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [src]);

  return (
    <>
      {!loaded && (
        <div
          className="hero-skeleton-box"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
          }}
        />
      )}

      {src && (
        <img
          src={src}
          alt={alt}
          loading={isActive ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            display: 'block',
            filter: isActive ? 'brightness(1)' : 'brightness(0.72)',
            transition: 'filter 0.3s ease',
            position: 'relative',
            zIndex: 1,
          }}
        />
      )}
    </>
  );
};

const DESKTOP_CARD_WIDTH = 152;
const HH3D_DESKTOP_CARD_WIDTH = 192;
const HH3D_MOBILE_CARD_WIDTH = 148;
const HH3D_CARD_GAP = 14;
const DESKTOP_CARD_GAP = 12;

const MOBILE_CARD_WIDTH = 136;
const MOBILE_CARD_GAP = 10;

export const HomeHeroSection: React.FC<HomeHeroSectionProps> = ({
  movies = [],
  topHotMovies = [],
  isLoading = false,
}) => {
  const router = useRouter();
  const { activeCategory, watchlist, toggleWatchlist, requireAuth } = useUser();
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const cardWidth = isMobile ? MOBILE_CARD_WIDTH : DESKTOP_CARD_WIDTH;
  const cardGap = isMobile ? MOBILE_CARD_GAP : DESKTOP_CARD_GAP;
  const cardPitch = cardWidth + cardGap;
  const cardHalf = cardWidth / 2;

  const hh3dCardWidth = isMobile ? '148px' : `calc((100% - ${4 * HH3D_CARD_GAP}px) / 5)`;

  const hh3dScrollRef = useRef<HTMLDivElement>(null);
  const scrollHH3D = (direction: 'left' | 'right') => {
    if (!hh3dScrollRef.current) return;
    const clientWidth = hh3dScrollRef.current.clientWidth;
    const offset = direction === 'left' ? -clientWidth * 0.85 : clientWidth * 0.85;
    hh3dScrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  // Sắp xếp và lấy danh sách phim hot hàng đầu: 15 phim chuẩn 2026
  const rankedPool = useMemo(() => {
    const seen = new Set<string>();
    const pool: Movie[] = [];

    for (const m of [...movies, ...topHotMovies]) {
      const key = String(m.id || m.slug);
      if (seen.has(key)) continue;
      if (activeCategory === 'hh3d' && m.category !== 'hh3d') continue;
      if (activeCategory === 'anime' && m.category !== 'anime') continue;

      seen.add(key);
      pool.push(m);
    }

    // Nếu là Anime, giữ nguyên đúng thứ tự đề cử chuẩn 2026 từ Git
    if (activeCategory === 'anime' || activeCategory === 'hh3d') {
      return pool;
    }

    return pool.sort((a, b) => calculateHeroHotScore(b) - calculateHeroHotScore(a));
  }, [movies, topHotMovies, activeCategory]);

  const displayList = useMemo(() => rankedPool.slice(0, 12), [rankedPool]);
  const baseCount = displayList.length;

  // Infinite list: nhân 3 để cuộn mượt mà vô tận
  const virtualCards = useMemo(() => {
    if (baseCount === 0) return [];
    return [...displayList, ...displayList, ...displayList];
  }, [displayList, baseCount]);

  // Virtual index bắt đầu từ khối giữa: baseCount + 5
  const [virtualIndex, setVirtualIndex] = useState<number>(baseCount > 0 ? baseCount + 5 : 5);
  const [enableTransition, setEnableTransition] = useState<boolean>(true);

  // Khoảng cách card cần tải trước: Mobile tải 3 card mỗi bên (tổng 7), Laptop màn rộng tải 5 card mỗi bên (tổng 11 card, bao phủ toàn bộ chiều ngang màn hình)
  const preloadDistance = isMobile ? 3 : 5;

  // Tập hợp các virtual index đã từng nằm trong tầm nhìn để kích hoạt tải ảnh
  // Tối ưu giúp giảm tối đa lượng request ảnh đồng thời, triệt tiêu nghẽn mạng ban đầu
  // Một khi đã tải thì lưu lại để khi người dùng trượt qua lại không bị chớp hay tải lại
  const [loadedIndices, setLoadedIndices] = useState<Set<number>>(() => new Set());

  // Cập nhật khi virtualIndex hoặc preloadDistance thay đổi
  useEffect(() => {
    if (baseCount === 0) return;
    setLoadedIndices((prev) => {
      const next = new Set(prev);
      for (let offset = -preloadDistance; offset <= preloadDistance; offset++) {
        next.add(virtualIndex + offset);
      }
      return next;
    });
  }, [virtualIndex, baseCount, preloadDistance]);

  // Cập nhật khi baseCount thay đổi hoặc category đổi
  useEffect(() => {
    if (baseCount > 0) {
      setEnableTransition(false);
      const initialIdx = baseCount + 5;
      setVirtualIndex(initialIdx);

      // Khởi tạo mở khóa đúng các card trong tầm nhìn tương ứng theo thiết bị (Mobile: 7, Laptop: 11)
      const initialSet = new Set<number>();
      for (let offset = -preloadDistance; offset <= preloadDistance; offset++) {
        initialSet.add(initialIdx + offset);
      }
      setLoadedIndices(initialSet);

      const timer = setTimeout(() => {
        setEnableTransition(true);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeCategory, baseCount, preloadDistance]);

  // Reset về khối giữa khi transition kết thúc nếu trượt ra ngoài
  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
    if (baseCount === 0) return;
    if (virtualIndex < baseCount || virtualIndex >= baseCount * 2) {
      const resetIdx = (virtualIndex % baseCount) + baseCount;
      setEnableTransition(false);
      setVirtualIndex(resetIdx);
      setLoadedIndices((prev) => {
        const next = new Set(prev);
        for (let offset = -preloadDistance; offset <= preloadDistance; offset++) {
          next.add(resetIdx + offset);
        }
        return next;
      });
      setTimeout(() => {
        setEnableTransition(true);
      }, 30);
    }
  };

  const activeIndex = baseCount > 0 ? ((virtualIndex % baseCount) + baseCount) % baseCount : 0;
  const currentMovie = displayList[activeIndex] || displayList[0];
  const currentRank = activeIndex + 1;

  const handlePrev = () => {
    setEnableTransition(true);
    setVirtualIndex((prev) => prev - 1);
  };

  const handleNext = () => {
    setEnableTransition(true);
    setVirtualIndex((prev) => prev + 1);
  };

  const handleCardClick = (vIdx: number, slug: string) => {
    const distance = Math.abs(vIdx - virtualIndex);
    if (distance === 0) {
      router.push(`/movie/${slug}`);
    } else {
      setEnableTransition(true);
      setVirtualIndex(vIdx);
    }
  };

  const currentEpText = currentMovie
    ? currentMovie.status === 'completed'
      ? 'Hoàn tất'
      : currentMovie.currentEpisode && currentMovie.currentEpisode > 0
      ? `Cập nhật Tập ${currentMovie.currentEpisode}`
      : 'Đang phát sóng'
    : '';

  const cleanCurrentDesc = currentMovie
    ? cleanHtml(currentMovie.overview || currentMovie.description || '')
    : '';

  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isPageVisible, setIsPageVisible] = useState<boolean>(true);

  // Theo dõi trạng thái tab hiển thị để không auto scroll ngầm khi user chuyển tab
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Tự động chuyển phim 8.5s một lần (tạm dừng khi rê chuột vào dải card hoặc chuyển tab)
  useEffect(() => {
    if (baseCount <= 1 || isHovered || !isPageVisible) return;

    const timer = setTimeout(() => {
      setEnableTransition(true);
      setVirtualIndex((prev) => prev + 1);
    }, 8500);

    return () => clearTimeout(timer);
  }, [baseCount, isHovered, isPageVisible, virtualIndex]);

  const bgImage = currentMovie?.backdropUrl || currentMovie?.posterUrl;
  const optimizedBgImage = useMemo(() => getOptimizedImageUrl(bgImage, 1920, 95), [bgImage]);

  // Preload ảnh banner nền hiện tại và phim tiếp theo để khi auto-slide hoặc click không bị khựng
  useEffect(() => {
    if (!displayList || displayList.length === 0) return;
    const nextMovie = displayList[(activeIndex + 1) % displayList.length];
    const nextBackdrop = nextMovie?.backdropUrl || nextMovie?.posterUrl;
    const preloadUrls = [
      optimizedBgImage,
      nextBackdrop ? getOptimizedImageUrl(nextBackdrop, 1920, 95) : '',
    ].filter(Boolean);

    preloadUrls.forEach((url) => {
      if (typeof window !== 'undefined' && url) {
        const img = new Image();
        img.src = url;
      }
    });
  }, [optimizedBgImage, activeIndex, displayList]);

  // ================= 🌟 GIAO DIỆN RIÊNG CHO HH3D: 1 ROW CARD DUY NHẤT (THEO YÊU CẦU) =================
  if (activeCategory === 'hh3d') {
    if (isLoading || displayList.length === 0) {
      return (
        <section
          id="hh3d-hero-section"
          className="container"
          suppressHydrationWarning
          style={{
            paddingTop: isMobile ? '74px' : '88px',
            paddingBottom: '16px',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div className="hero-skeleton-box" style={{ width: '200px', height: '30px', borderRadius: '6px' }} />
          </div>
          <div style={{ display: 'flex', gap: `${HH3D_CARD_GAP}px`, overflow: 'hidden' }}>
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} style={{ width: hh3dCardWidth, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="hero-skeleton-box" style={{ width: '100%', aspectRatio: '2 / 2.9', borderRadius: '10px' }} />
                <div className="hero-skeleton-box" style={{ width: '80%', height: '16px', borderRadius: '4px' }} />
              </div>
            ))}
          </div>
        </section>
      );
    }

    return (
      <section
        id="hh3d-hero-section"
        className="container"
        suppressHydrationWarning
        style={{
          paddingTop: isMobile ? '74px' : '88px',
          paddingBottom: '16px',
          width: '100%',
          position: 'relative',
        }}
      >
        {/* Tiêu đề: Top phim nổi bật */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Flame size={24} color="#f59e0b" fill="#f59e0b" />
            <h2
              style={{
                fontSize: isMobile ? '19px' : '23px',
                fontWeight: 900,
                color: '#ffffff',
                margin: 0,
                letterSpacing: '-0.3px',
              }}
            >
              Top phim nổi bật
            </h2>
          </div>
        </div>

        {/* Khung Carousel có 2 nút cuộn ở giữa 2 đầu (trái & phải) */}
        <div style={{ position: 'relative', width: '100%' }}>
          {/* Nút cuộn Trái */}
          <button
            onClick={() => scrollHH3D('left')}
            aria-label="Cuộn sang trái"
            style={{
              position: 'absolute',
              left: isMobile ? '2px' : '-20px',
              top: 'calc(50% - 14px)',
              transform: 'translateY(-50%)',
              zIndex: 10,
              width: isMobile ? '36px' : '44px',
              height: isMobile ? '36px' : '44px',
              borderRadius: '50%',
              background: 'rgba(18, 19, 22, 0.88)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--primary, #0680FF)';
              e.currentTarget.style.borderColor = 'var(--primary, #0680FF)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(18, 19, 22, 0.88)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronLeft size={isMobile ? 20 : 24} />
          </button>

          {/* 1 Row Cards (Rating Circle ở giữa + Số thứ tự to bên trái khối Star/Tên/Tag y hệt mẫu) */}
          <div
            ref={hh3dScrollRef}
            style={{
              display: 'flex',
              gap: `${HH3D_CARD_GAP}px`,
              overflowX: 'auto',
              scrollBehavior: 'smooth',
              paddingTop: '18px',
              paddingBottom: '12px',
              scrollbarWidth: 'none',
            }}
          >
            {displayList.map((movie, idx) => {
              const rank = idx + 1;
              const normalizedTitle = normalizeMovieTitle(movie.slug, movie.title);
              const posterSrc = movie.posterUrl || movie.backdropUrl;

              return (
                <Link
                  key={movie.id || movie.slug}
                  href={`/movie/${movie.slug}`}
                  style={{
                    width: hh3dCardWidth,
                    flexShrink: 0,
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    cursor: 'pointer',
                    transition: 'transform 0.25s cubic-bezier(0.2, 0, 0, 1)',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  {/* Poster Wrapper with Floating Rating Badge */}
                  <div style={{ position: 'relative', width: '100%' }}>
                    {/* Badge Rating Tròn Vàng ở giữa đỉnh poster */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '-13px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 4,
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                        border: '2.5px solid #0f1015',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 3px 8px rgba(0, 0, 0, 0.5)',
                        letterSpacing: '-0.3px',
                      }}
                    >
                      {movie.rating ? movie.rating.toFixed(1) : '9.6'}
                    </div>

                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        aspectRatio: '2 / 2.9',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        background: '#181920',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)',
                      }}
                    >
                      <HeroPosterImage
                        src={getOptimizedImageUrl(posterSrc, 320)}
                        alt={movie.title}
                        isActive={idx < 4}
                      />

                      {/* Episode */}
                      <div
                        style={{
                          position: 'absolute',
                          bottom: '8px',
                          right: '8px',
                          padding: '2px 7px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: 'rgba(0, 0, 0, 0.75)',
                          backdropFilter: 'blur(4px)',
                          WebkitBackdropFilter: 'blur(4px)',
                          color: '#e2e8f0',
                        }}
                      >
                        {movie.status === 'completed'
                          ? 'Hoàn tất'
                          : movie.currentEpisode
                          ? `Tập ${movie.currentEpisode}`
                          : 'Đang chiếu'}
                      </div>
                    </div>
                  </div>

                  {/* Bố cục: Con số thứ tự to bên trái + Khối (Tên phim, 5 sao, Thể loại) bên phải y hệt mẫu */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: isMobile ? '8px' : '10px',
                      marginTop: '4px',
                      width: '100%',
                    }}
                  >
                    {/* Con số to màu vàng kem in nghiêng bên trái */}
                    <div
                      style={{
                        fontSize: isMobile ? '34px' : '42px',
                        fontWeight: 900,
                        fontStyle: 'italic',
                        color: '#fed776',
                        lineHeight: 1,
                        flexShrink: 0,
                        minWidth: isMobile ? '24px' : '30px',
                        textAlign: 'center',
                        userSelect: 'none',
                        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        letterSpacing: '-1.5px',
                        textShadow: '0 2px 8px rgba(0, 0, 0, 0.6)',
                      }}
                    >
                      {rank}
                    </div>

                    {/* Khối bên phải gồm: Tên phim, 5 sao, Thể loại */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      {/* Tên phim (1 row duy nhất) */}
                      <h3
                        style={{
                          fontSize: isMobile ? '13px' : '14px',
                          fontWeight: 700,
                          color: '#ffffff',
                          margin: 0,
                          lineHeight: 1.3,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                        title={movie.title}
                      >
                        {normalizedTitle}
                      </h3>

                      {/* 5 Ngôi sao đánh giá thực tế theo điểm số rating */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2.5px', marginTop: '1px' }}>
                        {[1, 2, 3, 4, 5].map((s) => {
                          const rawRating = typeof movie.rating === 'number' && movie.rating > 0 ? movie.rating : 8.0;
                          const starScore = rawRating / 2;
                          const isFull = starScore >= s - 0.25;

                          return (
                            <Star
                              key={s}
                              size={11}
                              fill={isFull ? '#f59e0b' : 'rgba(255, 255, 255, 0.18)'}
                              color="transparent"
                              style={{ display: 'block', flexShrink: 0 }}
                            />
                          );
                        })}
                      </div>

                      {/* Thể loại / Tag kèm icon Tag */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11.5px',
                          color: '#94a3b8',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          marginTop: '1px',
                        }}
                      >
                        <Tag size={11} color="#64748b" style={{ flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {Array.isArray(movie.genres) && movie.genres.length > 0
                            ? movie.genres.slice(0, 2).join(' • ')
                            : 'Tu Tiên • Huyền Huyễn'}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Nút cuộn Phải */}
          <button
            onClick={() => scrollHH3D('right')}
            aria-label="Cuộn sang phải"
            style={{
              position: 'absolute',
              right: isMobile ? '2px' : '-20px',
              top: 'calc(50% - 14px)',
              transform: 'translateY(-50%)',
              zIndex: 10,
              width: isMobile ? '36px' : '44px',
              height: isMobile ? '36px' : '44px',
              borderRadius: '50%',
              background: 'rgba(18, 19, 22, 0.88)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--primary, #0680FF)';
              e.currentTarget.style.borderColor = 'var(--primary, #0680FF)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(18, 19, 22, 0.88)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronRight size={isMobile ? 20 : 24} />
          </button>
        </div>
      </section>
    );
  }

  if (isLoading || displayList.length === 0) {
    return (
      <section
        id="hero-section"
        className="home-master-hero-hub"
        suppressHydrationWarning
        style={{
          marginBottom: '0px',
          width: '100%',
          position: 'relative',
          background: '#121316',
          height: isMobile ? '520px' : 'clamp(640px, 72vh, 700px)',
          minHeight: isMobile ? '520px' : '640px',
          maxHeight: isMobile ? '540px' : '720px',
          padding: '0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          className="container hero-inner-container"
          style={{
            width: '100%',
            height: '100%',
            padding: isMobile ? '64px 16px 14px' : '80px 24px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            gap: isMobile ? '8px' : '14px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              maxWidth: '720px',
              display: 'flex',
              flexDirection: 'column',
              gap: isMobile ? '6px' : '8px',
            }}
          >
            <div className="hero-skeleton-box" style={{ width: '70%', height: isMobile ? '26px' : '40px', borderRadius: '6px' }} />
            <div className="hero-skeleton-box" style={{ width: '220px', height: '18px', borderRadius: '4px' }} />
            <div className="hero-skeleton-box" style={{ width: '160px', height: '16px', borderRadius: '4px' }} />
            <div className="hero-synopsis-desc hero-skeleton-box" style={{ width: '85%', height: '36px', borderRadius: '4px' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '2px' }}>
              <div className="hero-skeleton-box" style={{ width: '120px', height: '38px', borderRadius: '24px' }} />
              <div className="hero-skeleton-box" style={{ width: '38px', height: '38px', borderRadius: '50%' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', overflow: 'hidden' }}>
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: `${cardWidth}px`,
                  flexShrink: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div
                  className="hero-skeleton-box"
                  style={{
                    width: '100%',
                    aspectRatio: '2 / 2.9',
                    borderRadius: '6px',
                  }}
                />
                <div
                  className="hero-skeleton-box"
                  style={{
                    width: '80%',
                    height: '14px',
                    borderRadius: '3px',
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="hero-section"
      className="home-master-hero-hub"
      suppressHydrationWarning
      style={{
        marginBottom: '0px',
        width: '100%',
        position: 'relative',
        background: '#121316',
        height: isMobile ? '520px' : 'clamp(640px, 72vh, 700px)',
        minHeight: isMobile ? '520px' : '640px',
        maxHeight: isMobile ? '540px' : '720px',
        overflow: 'hidden',
      }}
    >
      {/* ================= 1. FULL-WIDTH CINEMATIC BACKGROUND BANNER ================= */}
      {/* Nền Ambient Glow ánh xanh than nhẹ khi ảnh nền đang tải */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 70% 30%, #1e222e 0%, #121316 70%)',
          zIndex: 0,
        }}
      />

      <div
        key={currentMovie.slug}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${optimizedBgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 20%',
          filter: 'brightness(0.92)',
          transform: 'scale(1.02)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          zIndex: 1,
        }}
      />

      {/* Multi-layered Vignette Gradients for Legibility (Fades seamlessly into #121316) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `
            linear-gradient(to right, rgba(18, 19, 22, 0.88) 0%, rgba(18, 19, 22, 0.5) 32%, rgba(18, 19, 22, 0.05) 58%, transparent 100%),
            linear-gradient(to top, #121316 0%, #121316 6%, rgba(18, 19, 22, 0.9) 18%, rgba(18, 19, 22, 0.35) 32%, transparent 55%),
            linear-gradient(to bottom, rgba(18, 19, 22, 0.8) 0%, rgba(18, 19, 22, 0.3) 22%, transparent 50%)
          `,
          zIndex: 2,
        }}
      />

      {/* ================= 2. HERO INNER CONTAINER ================= */}
      <div
        className="container hero-inner-container"
        suppressHydrationWarning
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: isMobile ? '64px 16px 14px' : '80px 24px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: isMobile ? '8px' : '14px',
          boxSizing: 'border-box',
        }}
      >
        {/* TOP LEFT: MOVIE INFO (CLEAN, MINIMAL YOUKU STYLE) */}
        <div
          style={{
            maxWidth: '720px',
            display: 'flex',
            flexDirection: 'column',
            gap: isMobile ? '6px' : '8px',
          }}
        >
          {/* Movie Big Title */}
          <Link
            href={`/movie/${currentMovie.slug}`}
            style={{ textDecoration: 'none', display: 'inline-block', maxWidth: '100%' }}
          >
            <h1
              style={{
                fontSize: isMobile ? '20px' : 'clamp(22px, 2.6vw, 32px)',
                fontWeight: 900,
                color: '#ffffff',
                lineHeight: 1.25,
                letterSpacing: '-0.3px',
                margin: 0,
                textShadow: '0 2px 14px rgba(0, 0, 0, 0.9)',
                transition: 'color 0.2s ease',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                minHeight: isMobile ? '26px' : '40px',
              }}
              title={`Xem chi tiết phim: ${currentMovie.title}`}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#38bdf8'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#ffffff'; }}
            >
              {normalizeMovieTitle(currentMovie.slug, currentMovie.title)}
            </h1>
          </Link>

          {/* Minimal Tags Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', minHeight: '22px' }}>
            <span
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                color: '#e2e8f0',
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '4px',
              }}
            >
              {currentMovie.category === 'hh3d' ? 'Hoạt Hình 3D' : 'Anime'}
            </span>

            <span
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                color: '#e2e8f0',
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '4px',
              }}
            >
              {currentMovie.releaseYear || 2026}
            </span>

            <span
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                color: '#e2e8f0',
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '4px',
              }}
            >
              {currentEpText}
            </span>
          </div>

          {/* Rank Line */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#f59e0b', fontWeight: 700, margin: '2px 0', minHeight: '18px' }}>
            <Trophy size={14} />
            <span>BXH Phim Hot 2026 • TOP {currentRank}</span>
          </div>

          {/* Movie Description / Synopsis (script phim tóm tắt - ẩn trên mobile) */}
          <p
            className="hero-synopsis-desc"
            style={{
              fontSize: '13.5px',
              lineHeight: 1.55,
              color: 'rgba(255, 255, 255, 0.82)',
              margin: '2px 0 4px 0',
              maxWidth: '620px',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textShadow: '0 1px 8px rgba(0, 0, 0, 0.8)',
              minHeight: '42px',
              visibility: cleanCurrentDesc ? 'visible' : 'hidden',
            }}
          >
            {cleanCurrentDesc || ' '}
          </p>

          {/* Action Buttons: Nằm cùng cụm nội dung, vị trí cố định không nhảy trên cả PC & Mobile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', minHeight: '38px' }}>
            <Link
              href={`/watch/${currentMovie.slug}/1`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#ffffff',
                color: '#000000',
                fontSize: isMobile ? '13.5px' : '14px',
                fontWeight: 800,
                padding: isMobile ? '9px 24px' : '10px 28px',
                borderRadius: '24px',
                textDecoration: 'none',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#0680FF';
                e.currentTarget.style.transform = 'scale(1.03)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#000000';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <Play size={15} fill="currentColor" />
              Phát Ngay
            </Link>

            {/* Nút Lưu Phim: Icon 1 mình tròn mờ kính */}
            {(() => {
              const movieKey = String(currentMovie.id || currentMovie.slug);
              const isSaved = watchlist.includes(movieKey) || watchlist.includes(currentMovie.slug);
              return (
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    requireAuth(() => {
                      toggleWatchlist(movieKey);
                    }, 'Vui lòng đăng nhập để lưu phim vào thư viện!');
                  }}
                  title={isSaved ? 'Đã lưu trong thư viện' : 'Lưu phim vào thư viện'}
                  aria-label="Lưu phim"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: isSaved ? 'rgba(6, 128, 255, 0.25)' : 'rgba(255, 255, 255, 0.18)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: isSaved ? '1px solid rgba(6, 128, 255, 0.6)' : '1px solid rgba(255, 255, 255, 0.28)',
                    color: isSaved ? '#0680FF' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = isSaved ? 'rgba(6, 128, 255, 0.38)' : 'rgba(255, 255, 255, 0.3)';
                    e.currentTarget.style.transform = 'scale(1.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = isSaved ? 'rgba(6, 128, 255, 0.25)' : 'rgba(255, 255, 255, 0.18)';
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  <Bookmark size={17} fill={isSaved ? '#0680FF' : 'none'} />
                </button>
              );
            })()}
          </div>
        </div>

        {/* ================= 3. BOTTOM CAROUSEL ROW (YOUKU STYLE - SMOOTH INFINITE CENTER) ================= */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsHovered(true)}
          onTouchEnd={() => {
            setTimeout(() => setIsHovered(false), 2000);
          }}
          style={{ position: 'relative', width: '100%', marginTop: '0' }}
        >
          {/* Viewport with fade mask on edges */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              overflow: 'hidden',
              paddingTop: '10px',
              paddingBottom: '12px',
              maskImage: 'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
            }}
          >
            {/* Sliding Track with GPU hardware acceleration */}
            <div
              onTransitionEnd={handleTransitionEnd}
              style={{
                display: 'flex',
                gap: `${cardGap}px`,
                transform: `translateX(calc(50% - ${(virtualIndex * cardPitch) + cardHalf}px))`,
                transition: enableTransition ? 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)' : 'none',
                willChange: 'transform',
              }}
            >
              {virtualCards.map((movie, vIdx) => {
                const distance = Math.abs(vIdx - virtualIndex);
                const isActive = distance === 0;
                const origIdx = vIdx % baseCount;
                const rank = origIdx + 1;
                const normalizedTitle = normalizeMovieTitle(movie.slug, movie.title);

                // CHỈ TẢI ẢNH CHO CÁC CARD TRONG VÙNG NHÌN THẤY HOẶC ĐÃ TỪNG NHÌN THẤY
                // Tự động thích ứng: Mobile tải 7 card, Laptop tải 11 card (bao trọn chiều ngang màn hình)
                const shouldLoadImage = distance <= preloadDistance || loadedIndices.has(vIdx);
                const rawPoster = movie.posterUrl || movie.backdropUrl;
                const cardImgSrc = shouldLoadImage ? getOptimizedImageUrl(rawPoster, 320) : undefined;

                return (
                  <div
                    key={`${vIdx}-${movie.id || movie.slug}`}
                    onClick={() => handleCardClick(vIdx, movie.slug)}
                    className={`hero-carousel-card ${isActive ? 'is-active' : ''}`}
                    title={isActive ? `Xem chi tiết: ${movie.title}` : `Chọn: ${movie.title}`}
                    style={{
                      width: `${cardWidth}px`,
                      flexShrink: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'transform 0.35s ease, opacity 0.35s ease',
                      transform: isActive ? (isMobile ? 'scale(1.04)' : 'scale(1.06)') : 'scale(1.0)',
                      opacity: distance > 3 ? 0.35 : distance === 3 ? 0.6 : distance === 2 ? 0.82 : 1,
                    }}
                  >
                    {/* Card Poster */}
                    <div
                      className="hero-carousel-poster"
                      style={{
                        position: 'relative',
                        width: '100%',
                        aspectRatio: '2 / 2.9',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        background: '#15161c',
                        border: isActive ? '2px solid #ffffff' : 'none',
                        boxShadow: isActive ? '0 8px 24px rgba(0, 0, 0, 0.8)' : '0 2px 8px rgba(0,0,0,0.4)',
                        transition: 'border-color 0.2s ease, filter 0.2s ease, box-shadow 0.2s ease, transform 0.25s ease',
                      }}
                    >
                      <HeroPosterImage
                        src={cardImgSrc}
                        alt={movie.title}
                        isActive={isActive}
                      />

                      {/* Gradient Overlay */}
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 50%)',
                        }}
                      />

                      {/* Rank Badge */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '4px',
                          left: '4px',
                          padding: '1px 5px',
                          borderRadius: '3px',
                          fontSize: '9.5px',
                          fontWeight: 900,
                          background:
                            rank === 1 ? '#ef4444'
                            : rank === 2 ? '#f59e0b'
                            : rank === 3 ? '#0680FF'
                            : 'rgba(0, 0, 0, 0.7)',
                          color: '#ffffff',
                          lineHeight: 1.2,
                        }}
                      >
                        TOP {rank}
                      </div>

                      {/* Rating Badge (Top Right) */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '4px',
                          right: '4px',
                          padding: '1px 5px',
                          borderRadius: '3px',
                          fontSize: '9.5px',
                          fontWeight: 800,
                          background: 'rgba(0, 0, 0, 0.72)',
                          backdropFilter: 'blur(4px)',
                          WebkitBackdropFilter: 'blur(4px)',
                          color: '#f59e0b',
                          lineHeight: 1.2,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2.5px',
                        }}
                      >
                        <Star size={9.5} fill="#f59e0b" color="#f59e0b" />
                        <span>{movie.rating ? movie.rating.toFixed(1) : '9.6'}</span>
                      </div>

                      {/* Episode / Status */}
                      <div
                        style={{
                          position: 'absolute',
                          bottom: '4px',
                          right: '6px',
                          fontSize: '9.5px',
                          color: '#e2e8f0',
                          fontWeight: 600,
                        }}
                      >
                        {movie.status === 'completed'
                          ? 'Hoàn tất'
                          : movie.currentEpisode
                          ? `Tập ${movie.currentEpisode}`
                          : 'Mới'}
                      </div>
                    </div>

                    {/* Title */}
                    <span
                      style={{
                        fontSize: isMobile ? '11px' : '12px',
                        fontWeight: isActive ? 800 : 500,
                        color: isActive ? '#ffffff' : '#94a3b8',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        textAlign: 'left',
                        paddingLeft: '2px',
                        transition: 'color 0.2s ease',
                      }}
                      title={movie.title}
                    >
                      {normalizedTitle}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Floating Navigation Arrows on Left & Right */}
          <button
            onClick={handlePrev}
            aria-label="Trước"
            style={{
              position: 'absolute',
              left: isMobile ? '2px' : '-8px',
              top: '40%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              width: isMobile ? '32px' : '38px',
              height: isMobile ? '32px' : '38px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.35)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.4)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.22)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronLeft size={isMobile ? 18 : 22} />
          </button>

          <button
            onClick={handleNext}
            aria-label="Tiếp"
            style={{
              position: 'absolute',
              right: isMobile ? '2px' : '-8px',
              top: '40%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              width: isMobile ? '32px' : '38px',
              height: isMobile ? '32px' : '38px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.35)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.4)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.22)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronRight size={isMobile ? 18 : 22} />
          </button>
        </div>
      </div>
    </section>
  );
};
