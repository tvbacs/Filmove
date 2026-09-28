'use client';

import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        background: 'transparent',
        backgroundColor: 'transparent',
        paddingTop: '36px',
        paddingBottom: '36px',
        marginTop: '40px',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
      }}
    >
      <div className="container" style={{ maxWidth: '1080px', margin: '0 auto', textAlign: 'center' }}>
        {/* Tuyên bố miễn trừ trách nhiệm (Không background, tối giản, thanh lịch) */}
        <p
          style={{
            margin: '0 0 16px 0',
            fontSize: '12px',
            lineHeight: '1.7',
            color: '#64748b',
            maxWidth: '960px',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          Tất cả nội dung video, hình ảnh và lịch phát sóng trên <strong style={{ color: '#94a3b8' }}>Filmove</strong> được tổng hợp tự động từ các dịch vụ phát trực tuyến công cộng trên Internet. Filmove hoàn toàn không sở hữu hay trực tiếp lưu trữ bất kỳ tệp video nào trên máy chủ. Mọi bản quyền và quyền sở hữu trí tuệ thuộc về các nhà sản xuất và đơn vị phát hành gốc.
        </p>

        {/* Disclaimer & Copyright */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#64748b',
          }}
        >
          <span>© 2026 <strong style={{ color: '#cbd5e1' }}>FILMOVE</strong>. All rights reserved.</span>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            Made by <strong style={{ color: '#f59e0b' }}>Bac</strong>
          </span>
          <span>•</span>
          <a
            href="https://www.tiktok.com/@vuamoinhapdao?_r=1&_t=ZS-9A644sA8ObU"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              color: '#38bdf8',
              textDecoration: 'none',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#fe2c55')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#38bdf8')}
          >
            <span>Kênh TikTok</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
