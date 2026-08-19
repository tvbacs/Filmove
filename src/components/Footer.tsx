'use client';

import React from 'react';
import { Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer style={{
      backgroundColor: '#050505',
      borderTop: '1px solid var(--border-subtle)',
      paddingTop: '28px',
      paddingBottom: '28px',
      marginTop: '50px',
      color: 'var(--text-secondary)',
    }}>
      <div className="container">
        {/* Tuyên bố miễn trừ trách nhiệm */}
        <div style={{
          padding: '14px 18px',
          background: 'rgba(255, 255, 255, 0.02)',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          marginBottom: '18px',
          fontSize: '12px',
          lineHeight: '1.65',
          color: '#848492',
        }}>
          <p style={{ margin: 0 }}>
            Tất cả nội dung video, hình ảnh và lịch phát sóng trên <strong>Filmove</strong> được tổng hợp tự động từ các dịch vụ phát trực tuyến công cộng trên Internet (PhimAPI, Ophim, TMDB...). Filmove hoàn toàn không sở hữu hay trực tiếp lưu trữ bất kỳ tệp video nào trên máy chủ. Mọi bản quyền và quyền sở hữu trí tuệ thuộc về các nhà sản xuất và đơn vị phát hành gốc.
          </p>
        </div>

        {/* Disclaimer & Copyright */}
        <div style={{
          paddingTop: '16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontSize: '12px',
          color: 'var(--text-muted)',
        }}>
          <div>
            © 2026 <strong>FILMOVE</strong>. All rights reserved.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Made with</span> <Heart size={13} color="#ef4444" fill="#ef4444" /> <span>by</span> <strong style={{ color: '#ffffff' }}>Bac</strong>
          </div>
        </div>
      </div>
    </footer>
  );
};
