'use client';

import React, { useState, useEffect } from 'react';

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
        background: 'var(--bg-card, #1f2127)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '14px',
        padding: '14px 18px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        animation: 'slideUpFade 0.35s ease-out',
      }}
    >
      <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
        <p style={{
          margin: 0,
          fontSize: '12.5px',
          lineHeight: 1.55,
          color: '#cbd5e1',
        }}>
          Tất cả nội dung video, hình ảnh và lịch phát sóng trên <strong style={{ color: '#fff' }}>Filmove</strong> được tổng hợp tự động từ các dịch vụ phát trực tuyến công cộng trên Internet. Filmove hoàn toàn không sở hữu hay trực tiếp lưu trữ bất kỳ tệp video nào trên máy chủ. Mọi bản quyền thuộc về các nhà sản xuất gốc.
        </p>
      </div>

      <div className='source-disclaimer-actions' style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          type='button'
          onClick={handleDismiss}
          style={{
            padding: '7px 18px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            color: '#ffffff',
            borderRadius: '8px',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
        >
          Đã hiểu
        </button>
      </div>
    </aside>
  );
};
