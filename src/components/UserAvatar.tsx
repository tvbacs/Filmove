'use client';

import React from 'react';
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

export const UserAvatar: React.FC<UserAvatarProps> = ({
  avatarUrl,
  username = 'Filmove',
  frameId = 'default',
  size = 38,
  className = '',
  style = {},
  showGlow = true,
}) => {
  const frame = getAvatarFrame(frameId);
  const initial = (username[0] || 'F').toUpperCase();
  const frameSize = Math.round(size * 1.48); // Khung to hơn avatar để ôm trọn họa tiết bên ngoài
  const offset = -Math.round((frameSize - size) / 2);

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
          backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none',
          backgroundColor: avatarUrl ? 'transparent' : '#1e1e24',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: 800,
          fontSize: `${Math.max(11, Math.round(size * 0.4))}px`,
          overflow: 'hidden',
          boxShadow: showGlow && frame.glowColor ? `0 0 ${Math.round(size * 0.25)}px ${frame.glowColor}` : 'none',
          zIndex: 1,
        }}
      >
        {!avatarUrl && <span>{initial}</span>}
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
