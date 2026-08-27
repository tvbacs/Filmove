'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Flame, ChevronRight } from 'lucide-react';
import { useUser } from '@/context/UserContext';
import { UserAvatar } from '@/components/UserAvatar';

// Fallback anime summer characters banner
const SUMMER_CHARACTERS_BANNER = 'https://image.tmdb.org/t/p/original/qJeU7KM4nT2C1WpOrwPcSDGFUWE.jpg';

function getDisplayName(username?: string, nickname?: string): string {
  const raw = (nickname || username || '').trim();
  const cleaned = raw
    .replace(/^Đạo Hữu\s*/i, '')
    .replace(/^Tân_Đạo_Hữu$/i, '')
    .replace(/^Tân Tiến Đạo Hữu$/i, '')
    .replace(/^Vô Danh$/i, '')
    .replace(/^Đạo Hữu Vô Danh$/i, '')
    .trim();
  return cleaned || username || 'Đạo Hữu';
}

export const QuickPromoCards: React.FC = () => {
  const { isLoggedIn, userProfile, setIsAuthModalOpen } = useUser();
  const [currentBanner, setCurrentBanner] = useState<string>(SUMMER_CHARACTERS_BANNER);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Fetch banner phim anime hot
    fetch('/api/movies?category=anime&limit=12&sort=modified')
      .then((r) => r.json())
      .then((data) => {
        const urls: string[] = (data.movies || data.data || [])
          .map((m: { backdropUrl?: string; posterUrl?: string }) => m.backdropUrl || m.posterUrl)
          .filter(Boolean);
        if (urls.length > 0) {
          setCurrentBanner(urls[0]);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoaded(true));
  }, []);

  const isUserAuthenticated = isLoggedIn && Boolean(userProfile?.username);
  const displayName = isUserAuthenticated
    ? getDisplayName(userProfile?.username, userProfile?.nickname)
    : 'Đạo Hữu';

  return (
    <section className="quick-promo-section" style={{ marginBottom: '32px' }}>
      <div
        className="quick-promo-grid-3col"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 2fr) minmax(0, 1.05fr)',
          gap: '14px',
          alignItems: 'stretch',
        }}
      >
        {/* ================= CARD 1: CHÀO MỪNG NGƯỜI DÙNG ================= */}
        <div
          className="promo-card-item promo-card-welcome"
          style={{
            background: '#141418',
            borderRadius: '10px',
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: isUserAuthenticated ? '14px' : '0',
            border: 'none',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Avatar Profile (chỉ hiển thị khi đã đăng nhập) */}
          {isUserAuthenticated && (
            <UserAvatar
              avatarUrl={userProfile.avatar}
              username={userProfile.username}
              frameId={userProfile.avatarFrameId}
              size={52}
              showGlow={true}
            />
          )}

          {/* Text Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: '11.5px', color: '#94a3b8', fontWeight: 600 }}>
              {isUserAuthenticated ? 'Chào mừng trở lại,' : 'Chào mừng bạn đến với'}
            </p>
            <h3
              style={{
                margin: 0,
                fontSize: '15px',
                fontWeight: 900,
                color: '#ffffff',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              {isUserAuthenticated ? (
                <span>{displayName}!</span>
              ) : (
                <>
                  <span style={{ color: '#f59e0b', fontWeight: 900 }}>Filmove</span>
                  <span>!</span>
                </>
              )}
            </h3>
            <p
              style={{
                margin: '2px 0 0 0',
                fontSize: '11.5px',
                color: '#94a3b8',
                lineHeight: 1.45,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {isLoggedIn ? (
                'Chúc bạn xem phim vui vẻ! Đừng quên điểm danh nhận thưởng EXP mỗi ngày nhé.'
              ) : (
                <span>
                  <button
                    type="button"
                    onClick={() => setIsAuthModalOpen(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#f59e0b',
                      fontWeight: 800,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      fontSize: 'inherit',
                    }}
                  >
                    Đăng nhập
                  </button>
                  {' '}để lưu phim yêu thích, theo dõi lịch sử xem và nhận EXP!
                </span>
              )}
            </p>
          </div>
        </div>

        {/* ================= CARD 2: ANIME MÙA HÈ 2026 (WIDE FULL BANNER) ================= */}
        <Link
          href="/season/summer-2026"
          className="promo-card-item promo-card-season"
          style={{
            background: '#141418',
            borderRadius: '10px',
            padding: '18px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            textDecoration: 'none',
            border: 'none',
            outline: 'none',
            position: 'relative',
            overflow: 'hidden',
            isolation: 'isolate',
            transition: 'transform 0.25s ease, box-shadow 0.25s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {/* Text Info bên trái */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              flex: 1,
              zIndex: 2,
              maxWidth: '65%',
              position: 'relative',
            }}
          >
            <div>
              <span
                style={{
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#ffffff',
                  fontSize: '9.5px',
                  fontWeight: 900,
                  padding: '3px 8px',
                  borderRadius: '4px',
                  letterSpacing: '0.6px',
                  textTransform: 'uppercase',
                  display: 'inline-block',
                }}
              >
                SỰ KIỆN MÙA HÈ 2026
              </span>
            </div>

            <h3
              style={{
                fontSize: '16px',
                fontWeight: 900,
                color: '#ffffff',
                letterSpacing: '0.4px',
                textTransform: 'uppercase',
                margin: 0,
              }}
            >
              ANIME MÙA HÈ 2026
            </h3>

            <p
              className="season-promo-desc"
              style={{
                fontSize: '11.5px',
                color: 'rgba(255,255,255,0.7)',
                margin: 0,
                lineHeight: 1.45,
              }}
            >
              Những bộ anime hot nhất mùa hè — cập nhật Vietsub mỗi tuần!
            </p>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                marginTop: '4px',
                padding: '6px 12px',
                borderRadius: '4px',
                color: '#ffffff',
                fontSize: '11.5px',
                fontWeight: 800,
                width: 'fit-content',
                border: '1px solid rgba(255,255,255,0.15)',
                background: 'rgba(0, 0, 0, 0.45)',
                backdropFilter: 'blur(6px)',
              }}
            >
              <Play size={11} fill="#ffffff" />
              <span>Khám phá ngay</span>
            </div>
          </div>

          {/* Visual Image trải rộng toàn bộ card từ trái sang phải */}
          <div
            className="promo-card-visual"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              borderRadius: '10px',
              zIndex: 1,
              overflow: 'hidden',
            }}
          >
            <img
              src={currentBanner}
              alt="Anime Mùa Hè 2026"
              loading="lazy"
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '10px',
                objectFit: 'cover',
                objectPosition: 'right 30%',
                filter: 'brightness(0.9)',
                transition: 'opacity 0.5s ease',
                opacity: isLoaded ? 1 : 0.8,
              }}
              onError={(e) => {
                e.currentTarget.src = SUMMER_CHARACTERS_BANNER;
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '10px',
                background:
                  'linear-gradient(90deg, #141418 0%, #141418 18%, rgba(20,20,24,0.92) 42%, rgba(20,20,24,0.5) 68%, rgba(20,20,24,0.15) 100%)',
              }}
            />
          </div>
        </Link>

        {/* ================= CARD 3: CỘNG ĐỒNG FILMOVE ================= */}
        <Link
          href="/community"
          className="promo-card-item promo-card-community"
          style={{
            background: '#191b24',
            borderRadius: '10px',
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '10px',
            textDecoration: 'none',
            border: 'none',
            outline: 'none',
            position: 'relative',
            overflow: 'hidden',
            transition: 'transform 0.25s ease, box-shadow 0.25s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {/* Header & Desc */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Flame size={15} color="#f59e0b" fill="#f59e0b" />
              <h3
                style={{
                  fontSize: '13.5px',
                  fontWeight: 900,
                  color: '#ffffff',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  margin: 0,
                }}
              >
                CỘNG ĐỒNG FILMOVE
              </h3>
            </div>
            <p
              style={{
                fontSize: '11px',
                color: '#94a3b8',
                margin: 0,
                lineHeight: 1.4,
              }}
            >
              Thảo luận, chia sẻ và kết nối cùng cộng đồng yêu phim.
            </p>
          </div>

          {/* Middle: 4 cái avatar to hơn đưa lên trên */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {[
                { seed: 'Felix', bg: '#38bdf8' },
                { seed: 'Aneka', bg: '#f59e0b' },
                { seed: 'Milo', bg: '#a855f7' },
                { seed: 'Zoe', bg: '#ec4899' },
              ].map((item, i) => (
                <div
                  key={item.seed}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    background: item.bg,
                    border: '2px solid #191b24',
                    marginLeft: i === 0 ? 0 : '-10px',
                    overflow: 'hidden',
                    flexShrink: 0,
                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  <img
                    src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${item.seed}&backgroundColor=transparent`}
                    alt="Member avatar"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              ))}
            </div>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 800,
                color: '#f59e0b',
              }}
            >
              +2.4K thành viên
            </span>
          </div>

          {/* Bottom: Nút Tham gia ngay ở dưới, full width, chỉ có border trắng, background trong suốt */}
          <div
            style={{
              width: '100%',
              height: '32px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 800,
              boxSizing: 'border-box',
              transition: 'all 0.2s ease',
            }}
          >
            <span>Tham gia ngay</span>
            <ChevronRight size={14} />
          </div>
        </Link>
      </div>
    </section>
  );
};
