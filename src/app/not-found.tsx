'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Home, Search, Compass, RotateCcw } from 'lucide-react';

export default function NotFound() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#050505',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        position: 'relative',
        overflow: 'hidden',
        textAlign: 'center',
      }}
    >
      {/* Ambient glow background */}
      <div
        style={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
          borderRadius: '50%',
        }}
      />

      {/* 404 Giant Number */}
      <div
        style={{
          fontSize: 'clamp(100px, 20vw, 180px)',
          fontWeight: 900,
          fontFamily: 'var(--font-display)',
          lineHeight: 1,
          letterSpacing: '-4px',
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 40%, rgba(245,158,11,0.3) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '8px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.6s ease, transform 0.6s ease',
          userSelect: 'none',
          filter: 'drop-shadow(0 0 40px rgba(245,158,11,0.3))',
        }}
      >
        404
      </div>

      {/* Decorative film strip line */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '28px',
          opacity: mounted ? 1 : 0,
          transition: 'opacity 0.6s ease 0.1s',
        }}
      >
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: i === 4 ? '32px' : '12px',
              height: '6px',
              borderRadius: '3px',
              background: i === 4 ? '#f59e0b' : 'rgba(255,255,255,0.12)',
              transition: 'all 0.3s',
            }}
          />
        ))}
      </div>

      {/* Main message */}
      <h1
        style={{
          fontSize: 'clamp(20px, 4vw, 28px)',
          fontWeight: 900,
          color: '#ffffff',
          marginBottom: '12px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 0.6s ease 0.15s, transform 0.6s ease 0.15s',
        }}
      >
        Trang Này Không Tồn Tại
      </h1>

      <p
        style={{
          fontSize: '15px',
          color: '#64748b',
          lineHeight: 1.6,
          maxWidth: '440px',
          marginBottom: '40px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(12px)',
          transition: 'opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s',
        }}
      >
        Bộ phim hoặc trang bạn tìm kiếm đã bị xóa, đổi tên hoặc chưa từng tồn tại trong hệ thống.
        Hãy thử tìm kiếm lại hoặc quay về trang chủ.
      </p>

      {/* Action buttons */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(12px)',
          transition: 'opacity 0.6s ease 0.28s, transform 0.6s ease 0.28s',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 26px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            color: '#000',
            fontSize: '14px',
            fontWeight: 800,
            textDecoration: 'none',
            boxShadow: '0 0 24px rgba(245,158,11,0.45)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 0 32px rgba(245,158,11,0.65)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 0 24px rgba(245,158,11,0.45)';
          }}
        >
          <Home size={16} />
          <span>Trang Chủ</span>
        </Link>

        <button
          onClick={() => window.history.back()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 26px',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.07)',
            color: '#cbd5e1',
            fontSize: '14px',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
            e.currentTarget.style.color = '#cbd5e1';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <RotateCcw size={15} />
          <span>Quay Lại</span>
        </button>
      </div>

      {/* Quick links */}
      <div
        style={{
          marginTop: '52px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
          opacity: mounted ? 1 : 0,
          transition: 'opacity 0.6s ease 0.35s',
        }}
      >
        <span style={{ fontSize: '12px', color: '#334155', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px' }}>
          Hoặc khám phá
        </span>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { href: '/filter?category=hh3d', icon: <Compass size={13} />, label: 'HH3D Tu Tiên' },
            { href: '/filter?category=anime', icon: <Compass size={13} />, label: 'Anime' },
            { href: '/schedule', icon: <Search size={13} />, label: 'Lịch Chiếu' },
          ].map(({ href, icon, label }) => (
            <Link
              key={href}
              href={href}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 16px',
                borderRadius: '999px',
                background: 'rgba(255,255,255,0.05)',
                color: '#94a3b8',
                fontSize: '12px',
                fontWeight: 700,
                textDecoration: 'none',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(245,158,11,0.12)';
                e.currentTarget.style.color = '#f59e0b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                e.currentTarget.style.color = '#94a3b8';
              }}
            >
              {icon}
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
