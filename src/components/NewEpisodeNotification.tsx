'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { Play, Flame, X } from 'lucide-react';
import { normalizeMovieTitle } from '@/services/movieApi';

interface NewEpisodeInfo {
  movieSlug: string;
  movieTitle: string;
  posterUrl: string;
  episodeNumber: number;
}

export const NewEpisodeNotification: React.FC = () => {
  const { watchlist, watchHistory } = useUser();
  const [notification, setNotification] = useState<NewEpisodeInfo | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Chỉ kiểm tra khi ở trên trình duyệt và không đang ở trang xem phim của chính phim đó
    if (typeof window === 'undefined') return;

    const checkNewEpisodes = async () => {
      try {
        // Tải danh sách phim mới cập nhật từ API
        const res = await fetch('/api/movies?category=all&page=1&limit=40');
        if (!res.ok) return;
        const data = await res.json();
        const movies: Movie[] = data.movies || [];
        if (movies.length === 0) return;

        // Đọc danh sách các tập phim đã thông báo trước đó để tránh spam lặp lại
        const notifiedRaw = localStorage.getItem('filmove_notified_episodes');
        const notifiedMap: Record<string, number> = notifiedRaw ? JSON.parse(notifiedRaw) : {};

        let detectedNewEpisode: NewEpisodeInfo | null = null;

        // 1. Kiểm tra các phim trong Lịch Sử Xem (Phim đã xem nhưng nay có tập mới hơn)
        for (const historyItem of watchHistory) {
          const matchedMovie = movies.find(m => m.slug === historyItem.movieSlug);
          if (matchedMovie && matchedMovie.currentEpisode > historyItem.episodeNumber) {
            const alreadyNotifiedEp = notifiedMap[matchedMovie.slug] || 0;
            if (matchedMovie.currentEpisode > alreadyNotifiedEp) {
              detectedNewEpisode = {
                movieSlug: matchedMovie.slug,
                movieTitle: matchedMovie.title,
                posterUrl: matchedMovie.posterUrl,
                episodeNumber: matchedMovie.currentEpisode,
              };
              break;
            }
          }
        }

        // 2. Nếu chưa tìm thấy ở lịch sử, kiểm tra tiếp trong Thư Viện Phim Đã Lưu (Watchlist)
        if (!detectedNewEpisode && watchlist.length > 0) {
          for (const savedKey of watchlist) {
            const matchedMovie = movies.find(m => m.slug === savedKey || m.id === savedKey);
            if (matchedMovie && matchedMovie.status === 'ongoing' && matchedMovie.currentEpisode > 1) {
              const alreadyNotifiedEp = notifiedMap[matchedMovie.slug] || 0;
              if (matchedMovie.currentEpisode > alreadyNotifiedEp) {
                // Kiểm tra xem người dùng đã xem tập này chưa
                const hasWatchedThisEp = watchHistory.some(
                  h => h.movieSlug === matchedMovie.slug && h.episodeNumber >= matchedMovie.currentEpisode
                );
                if (!hasWatchedThisEp) {
                  detectedNewEpisode = {
                    movieSlug: matchedMovie.slug,
                    movieTitle: matchedMovie.title,
                    posterUrl: matchedMovie.posterUrl,
                    episodeNumber: matchedMovie.currentEpisode,
                  };
                  break;
                }
              }
            }
          }
        }

        // Nếu phát hiện có tập mới, kích hoạt thông báo trượt
        if (detectedNewEpisode) {
          // Lưu lại tập đã thông báo để không hiện lại
          notifiedMap[detectedNewEpisode.movieSlug] = detectedNewEpisode.episodeNumber;
          localStorage.setItem('filmove_notified_episodes', JSON.stringify(notifiedMap));

          setNotification(detectedNewEpisode);
          setIsVisible(true);

          // Tự động ẩn sau 10 giây
          const hideTimer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(() => setNotification(null), 350);
          }, 10000);

          return () => clearTimeout(hideTimer);
        }
      } catch (err) {
        console.error('Lỗi khi quét tập phim mới:', err);
      }
    };

    // Đợi 2.5 giây sau khi vào trang để web tải mượt mà rồi mới quét
    const delayTimer = setTimeout(checkNewEpisodes, 2500);
    return () => clearTimeout(delayTimer);
  }, [watchlist, watchHistory]);

  // Không hiển thị nếu đang xem phim đó
  if (!notification || !isVisible || pathname.startsWith(`/watch/${notification.movieSlug}`)) {
    return null;
  }

  const handleWatchNow = () => {
    setIsVisible(false);
    setNotification(null);
    router.push(`/watch/${notification.movieSlug}/tap-${notification.episodeNumber}`);
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(false);
    setTimeout(() => setNotification(null), 350);
  };

  return (
    <div
      className="new-episode-toast-container"
      onClick={handleWatchNow}
      style={{
        position: 'fixed',
        top: '76px',
        right: '20px',
        zIndex: 9997,
        background: 'linear-gradient(135deg, rgba(20, 20, 24, 0.98), rgba(12, 12, 14, 0.98))',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '14px',
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(16px)',
        cursor: 'pointer',
        maxWidth: '420px',
        width: 'calc(100vw - 32px)',
        animation: 'slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        transition: 'all 0.25s ease',
      }}
    >
      {/* Poster Thumbnail */}
      <div
        style={{
          width: '46px',
          height: '62px',
          borderRadius: '8px',
          backgroundImage: `url(${notification.posterUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundColor: '#181818',
          flexShrink: 0,
          boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Play size={16} fill="#ffffff" color="#ffffff" />
        </div>
      </div>

      {/* Content Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
          <span style={{
            fontSize: '10px',
            fontWeight: 800,
            color: '#f87171',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            padding: '2px 7px',
            borderRadius: '4px',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <Flame size={11} fill="currentColor" /> TẬP MỚI RA MẮT
          </span>
        </div>

        <h4 style={{
          fontSize: '13.5px',
          fontWeight: 800,
          color: '#ffffff',
          lineHeight: 1.25,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          marginBottom: '2px',
        }}>
          {normalizeMovieTitle(notification.movieSlug, notification.movieTitle)}
        </h4>

        <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>
          Vừa cập nhật <span style={{ color: '#ffffff', fontWeight: 700 }}>Tập {notification.episodeNumber}</span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {/* Nút Xem Ngay */}
        <button
          onClick={handleWatchNow}
          style={{
            background: 'var(--primary, #0680FF)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '6px 12px',
            fontSize: '12px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            boxShadow: '0 2px 10px rgba(6, 128, 255, 0.3)',
            transition: 'all 0.2s',
          }}
        >
          <Play size={11} fill="#ffffff" color="#ffffff" />
          <span>Xem Ngay</span>
        </button>

        {/* Nút Đóng (Không bị méo trên mobile) */}
        <button
          onClick={handleDismiss}
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#94a3b8',
            border: 'none',
            borderRadius: '50%',
            width: '26px',
            height: '26px',
            minWidth: '26px',
            minHeight: '26px',
            maxWidth: '26px',
            maxHeight: '26px',
            aspectRatio: '1 / 1',
            padding: 0,
            boxSizing: 'border-box',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#fff';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#94a3b8';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
          }}
          title="Đóng thông báo"
        >
          <X size={14} style={{ flexShrink: 0 }} />
        </button>
      </div>
    </div>
  );
};
