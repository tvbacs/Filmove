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
        background: '#090a0f',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '50px 20px',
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
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: '#000000',
              fontSize: '13.5px',
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)',
              transition: 'transform 0.2s',
            }}
          >
            <RotateCcw size={16} />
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
              transition: 'background 0.2s, color 0.2s',
            }}
          >
            <Home size={15} />
            <span>Về Trang Chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
