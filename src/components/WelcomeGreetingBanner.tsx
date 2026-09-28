'use client';

import React from 'react';
import { useUser } from '@/context/UserContext';

function getDisplayName(username?: string, nickname?: string): string {
  const raw = (nickname || username || '').trim();
  const cleaned = raw
    .replace(/^Đạo Hữu\s*/i, '')
    .replace(/^Tân_Đạo_Hữu$/i, '')
    .replace(/^Tân Tiến Đạo Hữu$/i, '')
    .replace(/^Vô Danh$/i, '')
    .replace(/^Đạo Hữu Vô Danh$/i, '')
    .trim();
  return cleaned || username || 'Bạn';
}

export const WelcomeGreetingBanner: React.FC = () => {
  const { isLoggedIn, userProfile, setIsAuthModalOpen } = useUser();

  return (
    <section className="welcome-greeting-section" style={{ marginBottom: '20px', marginTop: '0' }}>
      {isLoggedIn ? (
        <div>
          <p style={{
            fontSize: '15px',
            fontWeight: 800,
            color: '#ffffff',
            margin: '0 0 4px',
            letterSpacing: '0.2px',
            lineHeight: 1.3,
          }}>
            Chào{' '}
            <span style={{ color: 'var(--primary, #0680FF)', fontWeight: 900 }}>
              {getDisplayName(userProfile.username, userProfile.nickname)}
            </span>
            !
          </p>
          <p style={{
            fontSize: '12.5px',
            color: '#94a3b8',
            lineHeight: 1.5,
            margin: 0,
          }}>
            Chúc bạn có những giây phút xem phim thư giãn và vui vẻ! Đừng quên điểm danh nhận EXP mỗi ngày nhé.
          </p>
        </div>
      ) : (
        <div>
          <p style={{
            fontSize: '15px',
            fontWeight: 800,
            color: '#ffffff',
            margin: '0 0 4px',
            letterSpacing: '0.2px',
            lineHeight: 1.3,
          }}>
            Chào Mừng Bạn Đến Với{' '}
            <span style={{ color: 'var(--primary, #0680FF)', fontWeight: 900 }}>Filmove</span>!
          </p>
          <p style={{
            fontSize: '12.5px',
            color: '#94a3b8',
            lineHeight: 1.5,
            margin: 0,
          }}>
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#ffffff',
                fontWeight: 800,
                textDecoration: 'underline',
                cursor: 'pointer',
                fontSize: 'inherit',
              }}
            >
              Đăng nhập
            </button>
            {' '}để lưu phim yêu thích, theo dõi lịch sử xem và trải nghiệm đầy đủ tính năng. Chưa có tài khoản?{' '}
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#ffffff',
                fontWeight: 800,
                textDecoration: 'underline',
                cursor: 'pointer',
                fontSize: 'inherit',
              }}
            >
              Đăng ký ngay
            </button>
            .
          </p>
        </div>
      )}
    </section>
  );
};
