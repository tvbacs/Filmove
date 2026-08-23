'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Users, ChevronRight } from 'lucide-react';

const RANDOM_ANIME_BANNERS = [
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1600&auto=format&fit=crop&q=80', // Solo Leveling
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=80', // Jujutsu Kaisen
  'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1600&auto=format&fit=crop&q=80', // Frieren
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80', // Kimetsu no Yaiba
  'https://phimimg.com/upload/vod/20240310-1/d61250d0c1670917fd783a1b48cbb29c.jpg',               // One Piece
  'https://phimimg.com/upload/vod/20251005-1/ecd8450b64e6a6b4efb36f406942864a.jpg',               // SPY x FAMILY
  'https://phimimg.com/upload/vod/20250102-1/a4452e3663ed4c4439218795eef657f1.jpg',               // Blue Lock
];

function getCurrentSeasonInfo() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  if (month >= 1 && month <= 3) {
    return {
      slug: `winter-${year}`,
      gradient: 'linear-gradient(135deg, #38bdf8, #2563eb)',
      badge: `Mùa Đông ${year}`,
      title: `Anime Mùa Đông ${year}`,
    };
  }
  if (month >= 4 && month <= 6) {
    return {
      slug: `spring-${year}`,
      gradient: 'linear-gradient(135deg, #10b981, #059669)',
      badge: `Mùa Xuân ${year}`,
      title: `Anime Mùa Xuân ${year}`,
    };
  }
  if (month >= 7 && month <= 9) {
    return {
      slug: `summer-${year}`,
      gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
      badge: `Mùa Hè ${year}`,
      title: `Anime Mùa Hè ${year}`,
    };
  }
  return {
    slug: `fall-${year}`,
    gradient: 'linear-gradient(135deg, #f97316, #dc2626)',
    badge: `Mùa Thu ${year}`,
    title: `Anime Mùa Thu ${year}`,
  };
}

export const QuickPromoCards: React.FC = () => {
  const [randomBanner, setRandomBanner] = useState(RANDOM_ANIME_BANNERS[0]);
  const [seasonInfo, setSeasonInfo] = useState(getCurrentSeasonInfo());

  useEffect(() => {
    const idx = Math.floor(Math.random() * RANDOM_ANIME_BANNERS.length);
    setRandomBanner(RANDOM_ANIME_BANNERS[idx]);
    setSeasonInfo(getCurrentSeasonInfo());
  }, []);

  return (
    <section className="quick-promo-section" style={{ marginBottom: '36px' }}>
      <div className="quick-promo-grid">
        {/* Card 1: Anime Theo Mùa Tự Động (wide) */}
        <Link
          href={`/season/${seasonInfo.slug}`}
          className="promo-card-item promo-card-wide"
          style={{ position: 'relative', overflow: 'hidden' }}
        >
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flex: 1,
            zIndex: 2,
            maxWidth: '58%',
            position: 'relative',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                background: seasonInfo.gradient,
                color: '#fff',
                fontSize: '10px',
                fontWeight: 900,
                padding: '2px 8px',
                borderRadius: '4px',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
              }}>
                {seasonInfo.badge}
              </span>
            </div>

            <h3 style={{
              fontSize: '16px',
              fontWeight: 900,
              color: '#fff',
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              margin: 0,
            }}>
              {seasonInfo.title}
            </h3>
            <p style={{
              fontSize: '12px',
              color: 'rgba(255,255,255,0.7)',
              margin: 0,
              lineHeight: 1.5,
            }}>
              Những bộ anime hot nhất mùa này — cập nhật Vietsub mỗi tuần!
            </p>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '6px',
              padding: '7px 14px',
              borderRadius: 'var(--radius-sm)',
              color: 'white',
              fontSize: '12px',
              fontWeight: 800,
              width: 'fit-content',
              border: '1.5px solid rgba(255,255,255,0.2)',
              background: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(4px)',
            }}>
              <Play size={12} fill="#fff" />
              Khám phá ngay
            </div>
          </div>

          {/* Random Anime Banner bên phải */}
          <div
            className="promo-card-visual"
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: '52%',
              zIndex: 1,
              overflow: 'hidden',
            }}
          >
            <img
              src={randomBanner}
              alt="Anime Summer Banner"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                filter: 'brightness(0.85)',
              }}
            />
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, var(--bg-secondary, #18191d) 0%, rgba(24,25,29,0.8) 25%, rgba(24,25,29,0.25) 60%, transparent 100%)',
            }} />
          </div>
        </Link>

        {/* Card 2: Cộng Đồng Filmove */}
        <Link
          href="/community"
          className="promo-card-item promo-card-community"
        >
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flex: 1,
            zIndex: 2,
            position: 'relative',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className="promo-card-icon" style={{
                color: 'var(--accent-primary)',
              }}>
                <Users size={16} />
              </div>
              <h3 style={{
                fontSize: '13px',
                fontWeight: 800,
                color: '#fff',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                margin: 0,
              }}>
                Cộng Đồng Filmove
              </h3>
            </div>
            <p style={{
              fontSize: '12px',
              color: 'var(--text-muted)',
              margin: 0,
              lineHeight: 1.45,
            }}>
              Thảo luận cùng cộng đồng.
            </p>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              marginTop: '4px',
              flexWrap: 'wrap',
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                borderRadius: 'var(--radius-sm)',
                color: 'white',
                fontSize: '12px',
                fontWeight: 800,
              }}>
                Tham gia ngay <ChevronRight size={13} />
              </div>

              {/* Avatar stack */}
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {['#f59e0b', '#0284c7', '#10b981', '#a855f7'].map((bg, i) => (
                  <div
                    key={bg}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: bg,
                      border: '2px solid #18191d',
                      marginLeft: i === 0 ? 0 : '-8px',
                    }}
                  />
                ))}
                <span style={{
                  marginLeft: '6px',
                  fontSize: '11px',
                  fontWeight: 800,
                  color: 'var(--text-muted)',
                }}>
                  +2.4K
                </span>
              </div>
            </div>
          </div>
          <div className="promo-card-bg-shape"/>
        </Link>
      </div>
    </section>
  );
};
