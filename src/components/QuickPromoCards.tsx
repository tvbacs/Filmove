'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Flame, ChevronRight } from 'lucide-react';

// Fallback anime summer characters banner
const SUMMER_CHARACTERS_BANNER = 'https://image.tmdb.org/t/p/original/qJeU7KM4nT2C1WpOrwPcSDGFUWE.jpg';

export const QuickPromoCards: React.FC = () => {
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

  return (
    <section className="quick-promo-section" style={{ marginBottom: '32px' }}>
      <div
        className="quick-promo-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 2.35fr) minmax(290px, 1fr)',
          gap: '16px',
          alignItems: 'stretch',
        }}
      >
        {/* ================= CARD 1: ANIME MÙA HÈ 2026 (WIDE BANNER) ================= */}
        <Link
          href="/season/summer-2026"
          className="promo-card-item promo-card-season"
          style={{
            background: '#141418',
            borderRadius: '12px',
            padding: '22px 26px',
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
            minHeight: '142px',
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
                  fontSize: '10px',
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
                fontSize: '17px',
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
                fontSize: '12px',
                color: 'rgba(255,255,255,0.75)',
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
                gap: '6px',
                marginTop: '4px',
                padding: '6px 14px',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 800,
                width: 'fit-content',
                border: '1px solid rgba(255,255,255,0.18)',
                background: 'rgba(0, 0, 0, 0.45)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <Play size={12} fill="#ffffff" />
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
              borderRadius: '12px',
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
                borderRadius: '12px',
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
                borderRadius: '12px',
                background:
                  'linear-gradient(90deg, #141418 0%, #141418 25%, rgba(20,20,24,0.92) 50%, rgba(20,20,24,0.5) 75%, rgba(20,20,24,0.15) 100%)',
              }}
            />
          </div>
        </Link>

        {/* ================= CARD 2: CỘNG ĐỒNG FILMOVE ================= */}
        <Link
          href="/community"
          className="promo-card-item promo-card-community"
          style={{
            background: '#141418',
            borderRadius: '12px',
            padding: '20px 22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px',
            textDecoration: 'none',
            border: 'none',
            outline: 'none',
            position: 'relative',
            overflow: 'hidden',
            transition: 'transform 0.25s ease, box-shadow 0.25s ease',
            minHeight: '142px',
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
              <Flame size={16} color="#f59e0b" fill="#f59e0b" />
              <h3
                style={{
                  fontSize: '14px',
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
                fontSize: '11.5px',
                color: '#94a3b8',
                margin: 0,
                lineHeight: 1.4,
              }}
            >
              Thảo luận, chia sẻ và kết nối cùng cộng đồng yêu phim.
            </p>
          </div>

          {/* Middle: 4 cái avatar */}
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
                    border: '2px solid #141418',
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

          {/* Bottom: Nút Tham gia ngay */}
          <div
            style={{
              width: '100%',
              height: '34px',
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
