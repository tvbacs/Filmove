'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export const SourceDisclaimerBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const isDismissed = sessionStorage.getItem('filmove_source_banner_closed');
      if (!isDismissed) {
        setIsVisible(true);
      }
    } catch (e) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      sessionStorage.setItem('filmove_source_banner_closed', 'true');
    } catch (e) {
      // Ignore storage errors
    }
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label='Tuyên bố nguồn video và bản quyền'
      className='source-disclaimer-banner'
      style={{
        position: 'fixed',
        bottom: '16px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        width: 'calc(100% - 32px)',
        maxWidth: '860px',
        background: 'rgba(15, 17, 24, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: 'none',
        borderRadius: '14px',
        padding: '14px 18px',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.85), 0 0 1px rgba(255, 255, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        animation: 'slideUpFade 0.35s ease-out',
      }}
    >
      <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
        <div style={{
          color: '#f59e0b',
          fontWeight: 800,
          fontSize: '13px',
          marginBottom: '4px',
          letterSpacing: '0.2px',
        }}>
          Nguồn Dữ Liệu Video & Tuyên Bố Bản Quyền
        </div>
        <p style={{
          margin: 0,
          fontSize: '12px',
          lineHeight: 1.55,
          color: '#94a3b8',
        }}>
          Tất cả nội dung video, hình ảnh và lịch phát sóng trên <strong style={{ color: '#fff' }}>Filmove</strong> được tổng hợp tự động từ các dịch vụ phát trực tuyến công cộng trên Internet (PhimAPI, Ophim, TMDB...). Filmove hoàn toàn không sở hữu hay trực tiếp lưu trữ bất kỳ tệp video nào trên máy chủ. Mọi bản quyền thuộc về các nhà sản xuất gốc.
        </p>
      </div>

      <div className='source-disclaimer-actions' style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          type='button'
          onClick={handleDismiss}
          style={{
            padding: '7px 14px',
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            color: '#000000',
            border: 'none',
            borderRadius: '8px',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'transform 0.15s, filter 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.filter = 'brightness(1)'; }}
        >
          Đã hiểu
        </button>

        <button
          type='button'
          onClick={handleDismiss}
          aria-label='Đóng thông báo'
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            border: 'none',
            color: '#cbd5e1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 0.2s, color 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)';
            e.currentTarget.style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            e.currentTarget.style.color = '#cbd5e1';
          }}
        >
          <X size={16} />
        </button>
      </div>
    </aside>
  );
};
