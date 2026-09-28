'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { Play, History, X, CheckCircle2 } from 'lucide-react';
import { normalizeMovieTitle } from '@/services/movieApi';

export const ResumeWatchToast: React.FC = () => {
  const { resumeToastItem, setResumeToastItem } = useUser();
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (resumeToastItem) {
      // Don't show toast if user is already on that exact watch page
      if (pathname.startsWith(`/watch/${resumeToastItem.movieSlug}`)) {
        setIsVisible(false);
        setIsExiting(false);
        return;
      }

      setIsVisible(true);
      setIsExiting(false);
      const timer = setTimeout(() => {
        setIsExiting(true);
        setTimeout(() => {
          setIsVisible(false);
          setResumeToastItem(null);
        }, 320);
      }, 9000);

      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
      setIsExiting(false);
    }
  }, [resumeToastItem, pathname, setResumeToastItem]);

  if (!resumeToastItem || !isVisible) return null;

  const isNearEnd = Boolean(
    (
      resumeToastItem.skipOutroSeconds &&
      resumeToastItem.skipOutroSeconds > 0 &&
      resumeToastItem.currentTimeSeconds >= resumeToastItem.skipOutroSeconds
    ) || (
      resumeToastItem.durationSeconds > 60 &&
      (
        (resumeToastItem.durationSeconds - resumeToastItem.currentTimeSeconds <= 90) ||
        (resumeToastItem.currentTimeSeconds >= resumeToastItem.durationSeconds * 0.92)
      )
    )
  );

  const mins = Math.floor(resumeToastItem.currentTimeSeconds / 60);
  const secs = resumeToastItem.currentTimeSeconds % 60;
  const formattedTime = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  // Kiểm tra có tập tiếp theo thực tế không (tránh nhảy tập ảo khi xem đến tập cuối)
  const hasNext = Boolean(
    resumeToastItem.hasNextEpisode ?? (resumeToastItem.nextEpisodeNumber !== undefined)
  );
  const nextEpisodeNumber = resumeToastItem.nextEpisodeNumber || (resumeToastItem.episodeNumber + 1);

  const handleResumeClick = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      setResumeToastItem(null);
      if (isNearEnd && hasNext) {
        router.push(`/watch/${resumeToastItem.movieSlug}/tap-${nextEpisodeNumber}`);
      } else {
        router.push(`/watch/${resumeToastItem.movieSlug}/tap-${resumeToastItem.episodeNumber}`);
      }
    }, 280);
  };

  const handleReplayCurrentEpisode = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      setResumeToastItem(null);
      router.push(`/watch/${resumeToastItem.movieSlug}/tap-${resumeToastItem.episodeNumber}`);
    }, 280);
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      setResumeToastItem(null);
    }, 320);
  };

  return (
    <div
      className="resume-watch-toast-container"
      style={{
        position: 'fixed',
        top: '76px',
        right: '20px',
        zIndex: 9998,
        background: 'linear-gradient(135deg, rgba(20, 20, 24, 0.98), rgba(12, 12, 14, 0.98))',
        border: 'none',
        borderRadius: '12px',
        padding: '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(16px)',
        maxWidth: '310px',
        width: 'calc(100vw - 32px)',
        animation: isExiting
          ? 'slideOutRight 0.32s cubic-bezier(0.4, 0, 0.2, 1) forwards'
          : 'slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        transition: 'all 0.25s ease',
      }}
    >
      {/* Top Row: Poster + Thông tin + Nút Đóng */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
        {/* Poster Thumbnail Nhỏ */}
        <div
          style={{
            width: '36px',
            height: '48px',
            borderRadius: '6px',
            backgroundImage: `url(${resumeToastItem.posterUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundColor: '#181818',
            flexShrink: 0,
            boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
          }}
        />

        {/* Thông tin phim */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '2px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 800,
              color: isNearEnd ? '#34d399' : '#ffffff',
              background: isNearEnd ? 'rgba(52, 211, 153, 0.15)' : 'rgba(255, 255, 255, 0.1)',
              padding: '1px 6px',
              borderRadius: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.3px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}>
              {isNearEnd ? <CheckCircle2 size={11} /> : <History size={10} />}
              {isNearEnd
                ? `Đã Xong Tập ${resumeToastItem.episodeNumber}`
                : `Đang Xem Tập ${resumeToastItem.episodeNumber}`}
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
              {isNearEnd ? (hasNext ? 'Qua tập mới' : 'Mới nhất') : formattedTime}
            </span>
          </div>

          <h4 style={{
            fontSize: '13px',
            fontWeight: 800,
            color: '#ffffff',
            lineHeight: 1.25,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            margin: 0,
          }}>
            {normalizeMovieTitle(resumeToastItem.movieSlug, resumeToastItem.movieTitle)}
          </h4>
        </div>

        {/* Nút Đóng */}
        <button
          onClick={handleDismiss}
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#94a3b8',
            border: 'none',
            borderRadius: '50%',
            width: '24px',
            height: '24px',
            minWidth: '24px',
            minHeight: '24px',
            maxWidth: '24px',
            maxHeight: '24px',
            aspectRatio: '1 / 1',
            padding: 0,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#fff';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#94a3b8';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
          }}
          title="Đóng thông báo"
        >
          <X size={13} style={{ flexShrink: 0 }} />
        </button>
      </div>

      {/* Bottom Action: Nút Chính & Nút Xem Lại */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%' }}>
        <button
          onClick={handleResumeClick}
          style={{
            width: '100%',
            background: 'var(--primary, #0680FF)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '7px 12px',
            fontSize: '12px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            boxShadow: '0 4px 14px var(--primary-glow, rgba(6, 128, 255, 0.35))',
            transition: 'transform 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          <Play size={12} fill="#ffffff" color="#ffffff" />
          <span>
            {isNearEnd
              ? (hasNext ? `Phát Tập ${nextEpisodeNumber} Tiếp Theo` : `Xem Lại Tập ${resumeToastItem.episodeNumber}`)
              : `Xem Tiếp (Phút ${formattedTime})`}
          </span>
        </button>

        {isNearEnd && hasNext && (
          <button
            onClick={handleReplayCurrentEpisode}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              fontSize: '10.5px',
              fontWeight: 600,
              cursor: 'pointer',
              padding: '2px 0',
              textAlign: 'center',
              textDecoration: 'underline',
              transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#ffffff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; }}
          >
            Hoặc xem lại Tập {resumeToastItem.episodeNumber} từ đầu
          </button>
        )}
      </div>
    </div>
  );
};
