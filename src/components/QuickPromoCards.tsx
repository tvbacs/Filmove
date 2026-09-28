'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Flame, ChevronRight, QrCode, ExternalLink, X } from 'lucide-react';

const TikTokIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.86 4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.02z"/>
  </svg>
);

// Banner Bleach Anime Huyết Chiến Ngàn Năm
const BLEACH_BANNER = 'https://phimimg.com/uploads/movies/20260805/su-menh-than-chet-huyet-chien-ngan-nam-xung-khac-thumb.webp';
const TIKTOK_URL = 'https://www.tiktok.com/@vuamoinhapdao?_r=1&_t=ZS-9A644sA8ObU';

export const QuickPromoCards: React.FC = () => {
  const [currentBanner, setCurrentBanner] = useState<string>(BLEACH_BANNER);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  useEffect(() => {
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
      <div className="quick-promo-grid">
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
                e.currentTarget.src = BLEACH_BANNER;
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

        {/* ================= CARD 2: KÊNH TIKTOK @iswordandyou ================= */}
        <div
          className="promo-card-item promo-card-community"
          style={{
            background: 'linear-gradient(135deg, #141418 0%, #171520 100%)',
            borderRadius: '12px',
            padding: '20px 22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            position: 'relative',
            overflow: 'hidden',
            transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
            minHeight: '142px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(254, 44, 85, 0.25)';
            e.currentTarget.style.borderColor = 'rgba(254, 44, 85, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
          }}
        >
          {/* Subtle neon glow in the background */}
          <div
            style={{
              position: 'absolute',
              top: '-30px',
              right: '-30px',
              width: '130px',
              height: '130px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(254, 44, 85, 0.2) 0%, rgba(37, 244, 238, 0.1) 50%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Header & Desc */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
                  KÊNH TIKTOK CHÍNH THỨC
                </h3>
              </div>

              <span
                style={{
                  background: 'linear-gradient(135deg, #00f2fe, #fe2c55)',
                  color: '#ffffff',
                  fontSize: '9.5px',
                  fontWeight: 900,
                  padding: '2px 7px',
                  borderRadius: '4px',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                }}
              >
                OFFICIAL
              </span>
            </div>

            <p
              style={{
                fontSize: '11.5px',
                color: '#94a3b8',
                margin: 0,
                lineHeight: 1.4,
                textAlign: 'center',
              }}
            >
              Xem phim fullHD mỗi ngày!
            </p>
          </div>

          {/* Middle: Profile Preview */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', position: 'relative', zIndex: 1 }}>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '9px', textDecoration: 'none' }}
            >
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #00f2fe, #fe2c55)',
                  padding: '2px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    backgroundColor: '#090a0f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                  }}
                >
                  <TikTokIcon size={16} />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
                  Kênh TikTok Filmove
                </span>
                <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 700 }}>
                  Theo dõi video mới mỗi ngày
                </span>
              </div>
            </a>
          </div>

          {/* Bottom Actions */}
          <div style={{ display: 'flex', gap: '8px', width: '100%', position: 'relative', zIndex: 1 }}>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: 1,
                height: '34px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: 'linear-gradient(135deg, #fe2c55, #d91c42)',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 800,
                textDecoration: 'none',
                boxShadow: '0 3px 12px rgba(254, 44, 85, 0.35)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.1)')}
              onMouseLeave={(e) => (e.currentTarget.style.filter = 'brightness(1)')}
            >
              <TikTokIcon size={14} />
              <span>Ghé thăm TikTok</span>
              <ExternalLink size={13} />
            </a>

            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setIsQrModalOpen(true)}
              style={{
                height: '34px',
                padding: '0 14px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                borderRadius: '6px',
                color: '#e2e8f0',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)')}
            >
              <QrCode size={14} color="#fe2c55" />
              <span>Quét mã QR</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODAL PHÓNG TO MÃ QR TIKTOK ================= */}
      {isQrModalOpen && (
        <div
          onClick={() => setIsQrModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999999,
            backgroundColor: 'rgba(0, 0, 0, 0.82)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '340px',
              backgroundColor: '#121318',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(254, 44, 85, 0.25)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '24px 20px 20px',
            }}
          >
            {/* Nút đóng */}
            <button
              onClick={() => setIsQrModalOpen(false)}
              aria-label="Đóng"
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#94a3b8',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>

            {/* Header info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <span style={{ color: '#fe2c55', display: 'inline-flex' }}>
                <TikTokIcon size={18} />
              </span>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900, color: '#ffffff' }}>
                Quét mã QR TikTok
              </h3>
            </div>

            {/* Ảnh mã QR */}
            <div
              style={{
                width: '100%',
                maxWidth: '260px',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#ffffff',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                marginBottom: '14px',
              }}
            >
              <img
                src="/tiktok_qr.jpg"
                alt="TikTok QR"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>

            <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: '#94a3b8', textAlign: 'center', lineHeight: 1.45 }}>
              Mở ứng dụng TikTok trên điện thoại và quét mã QR để theo dõi kênh!
            </p>

            {/* Action button */}
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                width: '100%',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #fe2c55, #d91c42)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: 800,
                textDecoration: 'none',
                boxShadow: '0 4px 14px rgba(254, 44, 85, 0.4)',
              }}
            >
              <TikTokIcon size={15} />
              <span>Mở ứng dụng TikTok</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      )}
    </section>
  );
};
