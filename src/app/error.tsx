'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Home, RotateCcw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '90vh',
        background: '#121212',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '110px 20px 60px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 1. KHỐI BẢN ĐỒ VIỆT NAM KHẲNG ĐỊNH CHỦ QUYỀN */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: '28px',
          maxWidth: '380px',
          width: '100%',
        }}
      >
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
            src='/vietnammap.png'
            alt='Bản đồ Việt Nam - Hoàng Sa và Trường Sa là của Việt Nam'
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </div>

        <div
          style={{
            fontSize: '15px',
            fontWeight: 900,
            color: '#f87171',
            letterSpacing: '0.3px',
            marginBottom: '4px',
            textAlign: 'center',
          }}
        >
          Hoàng Sa & Trường Sa Là Của Việt Nam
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

      {/* 2. THÔNG BÁO LỖI */}
      <div style={{ maxWidth: '460px', width: '100%' }}>
        <div
          style={{
            fontSize: '26px',
            fontWeight: 900,
            color: '#fff',
            marginBottom: '8px',
          }}
        >
          Đã Xảy Ra Sự Cố
        </div>

        <p
          style={{
            fontSize: '13.5px',
            color: '#64748b',
            lineHeight: 1.6,
            marginBottom: '26px',
          }}
        >
          Hệ thống gặp gián đoạn tạm thời khi tải nội dung này. Vui lòng thử tải lại hoặc quay về trang chủ.
        </p>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <button
            type='button'
            onClick={() => reset()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '11px 24px',
              borderRadius: '8px',
              background: 'var(--primary, #0680FF)',
              color: '#ffffff',
              fontSize: '13.5px',
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(6, 128, 255, 0.35)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(6, 128, 255, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(6, 128, 255, 0.35)';
            }}
          >
            <RotateCcw size={16} color="#ffffff" />
            <span>Thử Tải Lại</span>
          </button>

          <Link
            href='/'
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
              textDecoration: 'none',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.color = '#cbd5e1';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <Home size={15} color="#ffffff" />
            <span>Về Trang Chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
