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
        minHeight: '92vh',
        background: '#090a0f',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '50px 20px',
        position: 'relative',
        overflow: 'hidden',
        textAlign: 'center',
      }}
    >
      {/* Ambient glow background */}
      <div
        style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '640px',
          height: '640px',
          background: 'radial-gradient(circle, rgba(239, 68, 68, 0.07) 0%, rgba(245, 158, 11, 0.04) 45%, transparent 70%)',
          pointerEvents: 'none',
          borderRadius: '50%',
        }}
      />

      {/* 1. KHỐI BẢN ĐỒ VIỆT NAM KHẲNG ĐỊNH CHỦ QUYỀN */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: '28px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 0.6s ease, transform 0.6s ease',
          maxWidth: '380px',
          width: '100%',
        }}
      >
        {/* Ảnh bản đồ Việt Nam (Hoàng Sa - Trường Sa) */}
        <div
          style={{
            width: '190px',
            height: '240px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.7)',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <img
            src='/vietnam-map.png'
            alt='Bản đồ Việt Nam - Hoàng Sa và Trường Sa là của Việt Nam'
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </div>

        {/* Khẳng định chủ quyền */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '15px',
            fontWeight: 900,
            color: '#f87171',
            letterSpacing: '0.3px',
            marginBottom: '4px',
          }}
        >
          <span style={{ fontSize: '18px' }}>🇻🇳</span>
          <span>Hoàng Sa & Trường Sa Là Của Việt Nam</span>
        </div>
        <p style={{
          fontSize: '12px',
          color: '#94a3b8',
          margin: 0,
          lineHeight: 1.45,
          textAlign: 'center',
        }}>
          Chủ quyền biển đảo thiêng liêng và bất khả xâm phạm
        </p>
      </div>

      {/* 2. THÔNG BÁO LỖI / 404 */}
      <div
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 0.6s ease 0.15s, transform 0.6s ease 0.15s',
          maxWidth: '460px',
          width: '100%',
        }}
      >
        <div
          style={{
            fontSize: '32px',
            fontWeight: 900,
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '6px',
            letterSpacing: '1px',
          }}
        >
          404 - Trang Không Tồn Tại
        </div>

        <p
          style={{
            fontSize: '13.5px',
            color: '#64748b',
            lineHeight: 1.6,
            marginBottom: '26px',
            margin: '0 auto 26px auto',
          }}
        >
          Nội dung hoặc trang bạn tìm kiếm đã bị gỡ bỏ, đổi tên hoặc tạm thời không khả dụng trên hệ thống Filmove.
        </p>

        {/* Nút điều hướng (Không viền - Borderless) */}
        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginBottom: '36px',
          }}
        >
          <Link
            href='/'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '11px 24px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: '#000000',
              fontSize: '13.5px',
              fontWeight: 800,
              textDecoration: 'none',
              border: 'none',
              boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 0 28px rgba(245, 158, 11, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(245, 158, 11, 0.4)';
            }}
          >
            <Home size={16} />
            <span>Về Trang Chủ</span>
          </Link>

          <button
            type='button'
            onClick={() => window.history.back()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '11px 22px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#cbd5e1',
              fontSize: '13.5px',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
              transition: 'background 0.2s, color 0.2s, transform 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.color = '#cbd5e1';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <RotateCcw size={15} />
            <span>Quay Lại</span>
          </button>
        </div>

        {/* Khám phá nhanh */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { href: '/filter?category=hh3d', icon: <Compass size={13} />, label: 'HH3D Tu Tiên' },
            { href: '/filter?category=anime', icon: <Compass size={13} />, label: 'Anime Nhật Bản' },
            { href: '/schedule', icon: <Search size={13} />, label: 'Lịch Chiếu Tuần' },
          ].map(({ href, icon, label }) => (
            <Link
              key={href}
              href={href}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#94a3b8',
                fontSize: '12px',
                fontWeight: 700,
                textDecoration: 'none',
                border: 'none',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(245, 158, 11, 0.15)';
                e.currentTarget.style.color = '#f59e0b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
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
