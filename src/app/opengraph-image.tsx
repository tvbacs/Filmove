import { ImageResponse } from 'next/og';

export const alt = 'Filmove - Nền Tảng Xem Phim Anime & Hoạt Hình 3D Đỉnh Cao';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0a0a0a',
          backgroundImage: 'radial-gradient(circle at 50% 30%, #1e1b18 0%, #080808 100%)',
          position: 'relative',
          padding: '60px',
        }}
      >
        {/* Glow Effect Top */}
        <div
          style={{
            position: 'absolute',
            top: '-80px',
            width: '600px',
            height: '300px',
            background: 'radial-gradient(ellipse, rgba(245, 158, 11, 0.25), transparent 70%)',
          }}
        />

        {/* Center Card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(20, 20, 20, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '28px',
            padding: '48px 64px',
            boxShadow: '0 30px 80px rgba(0, 0, 0, 0.8)',
            maxWidth: '1000px',
            width: '100%',
          }}
        >
          {/* Top Badges */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '28px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 18px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                color: '#000000',
                fontSize: '15px',
                fontWeight: 900,
                letterSpacing: '0.5px',
              }}
            >
              4K ULTRA HD • VIETSUB & THUYẾT MINH
            </div>

            <div
              style={{
                display: 'flex',
                padding: '8px 16px',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#e2e8f0',
                fontSize: '14px',
                fontWeight: 700,
              }}
            >
              MIỄN PHÍ 100%
            </div>
          </div>

          {/* Logo Title Brand */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '18px',
              marginBottom: '20px',
            }}
          >
            {/* Play Button Icon */}
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #fbbf24, #f59e0b, #d97706)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 30px rgba(245, 158, 11, 0.5)',
              }}
            >
              <div
                style={{
                  width: '0',
                  height: '0',
                  borderTop: '16px solid transparent',
                  borderBottom: '16px solid transparent',
                  borderLeft: '26px solid #000',
                  marginLeft: '6px',
                }}
              />
            </div>

            {/* Logo Text */}
            <div
              style={{
                fontSize: '64px',
                fontWeight: 900,
                letterSpacing: '3px',
                color: '#ffffff',
                display: 'flex',
              }}
            >
              FILM<span style={{ color: '#f59e0b' }}>OVE</span>
            </div>
          </div>

          {/* Slogan */}
          <div
            style={{
              fontSize: '26px',
              fontWeight: 800,
              color: '#f8fafc',
              textAlign: 'center',
              marginBottom: '16px',
              lineHeight: 1.3,
            }}
          >
            Nền Tảng Xem Phim Hoạt Hình 3D & Anime Đỉnh Cao
          </div>

          {/* Sub description */}
          <div
            style={{
              fontSize: '16px',
              color: '#94a3b8',
              textAlign: 'center',
              maxWidth: '750px',
              lineHeight: 1.5,
            }}
          >
            Tiên Nghịch • Đấu Phá Thương Khung • Thế Giới Hoàn Mỹ • Thôn Phệ Tinh Không • Solo Leveling • Kimetsu no Yaiba
          </div>
        </div>

        {/* Footer domain */}
        <div
          style={{
            position: 'absolute',
            bottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '15px',
            color: '#64748b',
            fontWeight: 600,
            letterSpacing: '1px',
          }}
        >
          <span>🌐 filmove.vercel.app</span>
          <span>•</span>
          <span>Hệ thống Cảnh giới Tu tiên độc quyền</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
