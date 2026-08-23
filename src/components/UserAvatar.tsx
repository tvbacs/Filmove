'use client';

import React, { useState, useEffect } from 'react';
import { getAvatarFrame } from '@/data/cultivation';

interface UserAvatarProps {
  avatarUrl?: string;
  username?: string;
  frameId?: string;
  size?: number; // kích thước avatar (px), mặc định 38
  className?: string;
  style?: React.CSSProperties;
  showGlow?: boolean;
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #3b82f6, #1d4ed8)', // Blue
  'linear-gradient(135deg, #8b5cf6, #6d28d9)', // Purple
  'linear-gradient(135deg, #ec4899, #be185d)', // Pink
  'linear-gradient(135deg, #10b981, #047857)', // Emerald
  'linear-gradient(135deg, #f59e0b, #d97706)', // Amber
  'linear-gradient(135deg, #06b6d4, #0e7490)', // Cyan
  'linear-gradient(135deg, #f97316, #c2410c)', // Orange
  'linear-gradient(135deg, #6366f1, #4338ca)', // Indigo
  'linear-gradient(135deg, #14b8a6, #0f766e)', // Teal
  'linear-gradient(135deg, #e11d48, #9f1239)', // Rose
];

function getInitialGradient(name: string): string {
  if (!name) return AVATAR_GRADIENTS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  avatarUrl,
  username = 'Đạo Hữu',
  frameId = 'default',
  size = 38,
  className = '',
  style = {},
  showGlow = true,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  const frame = getAvatarFrame(frameId);
  const cleanName = (username || '').trim();
  const initial = (cleanName[0] || 'D').toUpperCase();
  const frameSize = Math.round(size * 1.48); // Khung to hơn avatar để ôm trọn họa tiết bên ngoài
  const offset = -Math.round((frameSize - size) / 2);

  const hasValidAvatar = Boolean(avatarUrl && avatarUrl.trim() && !imgError);
  const bgGradient = getInitialGradient(cleanName || 'D');

  return (
    <div
      className={`user-avatar-container ${className}`}
      style={{
        position: 'relative',
        width: `${size}px`,
        height: `${size}px`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...style,
      }}
    >
      {/* 1. Base Avatar Circle */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          background: hasValidAvatar ? '#18191d' : bgGradient,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: 800,
          fontSize: `${Math.max(11, Math.round(size * 0.42))}px`,
          overflow: 'hidden',
          boxShadow: showGlow && frame.glowColor ? `0 0 ${Math.round(size * 0.25)}px ${frame.glowColor}` : 'none',
          zIndex: 1,
          userSelect: 'none',
        }}
      >
        {hasValidAvatar ? (
          <img
            src={avatarUrl}
            alt={cleanName}
            onError={() => setImgError(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ) : (
          <span style={{ lineHeight: 1, textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}>
            {initial}
          </span>
        )}
      </div>

      {/* 2. Graphic Avatar Frame Overlay (Họa tiết đè lên trên) */}
      {frame.id !== 'none' && frame.svgArt && (
        <div
          style={{
            position: 'absolute',
            top: `${offset}px`,
            left: `${offset}px`,
            width: `${frameSize}px`,
            height: `${frameSize}px`,
            pointerEvents: 'none',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            filter: showGlow ? `drop-shadow(0 0 ${Math.max(2, Math.round(size * 0.15))}px ${frame.glowColor})` : 'none',
          }}
          dangerouslySetInnerHTML={{ __html: frame.svgArt }}
        />
      )}
    </div>
  );
};
