'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { Play, History, X, Sparkles } from 'lucide-react';

export const ResumeWatchToast: React.FC = () => {
  const { resumeToastItem, setResumeToastItem } = useUser();
  const [isVisible, setIsVisible] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (resumeToastItem) {
      // Don't show toast if user is already on that exact watch page
      const currentWatchPath = `/watch/${resumeToastItem.movieSlug}/tap-${resumeToastItem.episodeNumber}`;
      if (pathname.startsWith(`/watch/${resumeToastItem.movieSlug}`)) {
        setIsVisible(false);
        return;
      }

      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => setResumeToastItem(null), 300);
      }, 9000);

      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [resumeToastItem, pathname, setResumeToastItem]);

  if (!resumeToastItem || !isVisible) return null;

  const mins = Math.floor(resumeToastItem.currentTimeSeconds / 60);
  const secs = resumeToastItem.currentTimeSeconds % 60;
  const formattedTime = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  const handleResumeClick = () => {
    setIsVisible(false);
    setResumeToastItem(null);
    router.push(`/watch/${resumeToastItem.movieSlug}/tap-${resumeToastItem.episodeNumber}`);
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(false);
    setTimeout(() => setResumeToastItem(null), 300);
  };

  return (
    <div
      className="resume-watch-toast-container"
      onClick={handleResumeClick}
      style={{
        position: 'fixed',
        top: '76px',
        right: '20px',
        zIndex: 9998,
        background: 'linear-gradient(135deg, rgba(24, 24, 27, 0.95), rgba(12, 12, 12, 0.98))',
        border: '1px solid rgba(245, 158, 11, 0.45)',
        borderRadius: '14px',
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.85), 0 0 20px rgba(245, 158, 11, 0.25)',
        backdropFilter: 'blur(16px)',
        cursor: 'pointer',
        maxWidth: '420px',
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
          backgroundImage: `url(${resumeToastItem.posterUrl})`,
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
          <Play size={16} fill="#f59e0b" color="#f59e0b" />
        </div>
      </div>

      {/* Content Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
          <span style={{
            fontSize: '10.5px',
            fontWeight: 800,
            color: '#f59e0b',
            background: 'rgba(245, 158, 11, 0.15)',
            padding: '2px 6px',
            borderRadius: '4px',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
          }}>
            <History size={11} /> Đã Lưu Tiến Độ
          </span>
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
            ({formattedTime})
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
          marginBottom: '3px',
        }}>
          {resumeToastItem.movieTitle} - Tập {resumeToastItem.episodeNumber}
        </h4>

        <div style={{ fontSize: '11.5px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ color: '#f59e0b', fontWeight: 700 }}>Nhấn để xem tiếp</span>
          <span>→</span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {/* Nút Xem Tiếp */}
        <button
          onClick={handleResumeClick}
          style={{
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            color: '#000000',
            border: 'none',
            borderRadius: '8px',
            padding: '6px 12px',
            fontSize: '12px',
            fontWeight: 900,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: '0 2px 10px rgba(245, 158, 11, 0.4)',
          }}
        >
          <Play size={12} fill="#000" />
          <span>Xem Tiếp</span>
        </button>

        {/* Nút Đóng */}
        <button
          onClick={handleDismiss}
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#94a3b8',
            border: 'none',
            borderRadius: '50%',
            width: '26px',
            height: '26px',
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
          <X size={14} />
        </button>
      </div>
    </div>
  );
};
