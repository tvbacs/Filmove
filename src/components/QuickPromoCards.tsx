'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Users, ChevronRight, Sparkles } from 'lucide-react';

// Danh sách banner Anime chất lượng cao, độ phân giải cao & 100% ổn định
const RELIABLE_ANIME_BANNERS = [
  // 1. Solo Leveling - Sung Jinwoo Shadow Monarch
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1600&auto=format&fit=crop&q=85',
  // 2. Frieren - Beyond Journey\'s End / Fantasy World
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=85',
  // 3. Jujutsu Kaisen / Cyberpunk Shibuya
  'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1600&auto=format&fit=crop&q=85',
  // 4. Kimetsu no Yaiba / Demon Slayer Flame
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=85',
  // 5. Anime Summer Sky & Ocean
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&auto=format&fit=crop&q=85',
  // 6. Anime Night Fireworks & Stars
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1600&auto=format&fit=crop&q=85',
  // 7. Attack on Titan / Epic Sunset Sky
  'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=85',
  // 8. Makoto Shinkai Summer Clouds
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=85',
];

const FALLBACK_BANNER = RELIABLE_ANIME_BANNERS[0];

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
  const [bannerIndex, setBannerIndex] = useState(0);
  const [seasonInfo, setSeasonInfo] = useState(getCurrentSeasonInfo());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const randomIdx = Math.floor(Math.random() * RELIABLE_ANIME_BANNERS.length);
    setBannerIndex(randomIdx);
    setSeasonInfo(getCurrentSeasonInfo());
    setIsLoaded(true);

    const interval = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % RELIABLE_ANIME_BANNERS.length);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const currentBanner = RELIABLE_ANIME_BANNERS[bannerIndex] || FALLBACK_BANNER;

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
            maxWidth: '60%',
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
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}>
                <Sparkles size={11} />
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
              color: 'rgba(255,255,255,0.75)',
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
              background: 'rgba(0, 0, 0, 0.45)',
              backdropFilter: 'blur(6px)',
            }}>
              <Play size={12} fill="#fff" />
              Khám phá ngay
            </div>
          </div>

          {/* Anime Season Banner bên phải với Gradient mượt mà */}
          <div
            className="promo-card-visual"
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: '56%',
              zIndex: 1,
              overflow: 'hidden',
            }}
          >
            <img
              key={currentBanner}
              src={currentBanner}
              alt="Anime Season Banner"
              loading="lazy"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                if (target.src !== FALLBACK_BANNER) {
                  target.src = FALLBACK_BANNER;
                }
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                filter: 'brightness(0.9)',
                transition: 'opacity 0.5s ease',
                opacity: isLoaded ? 1 : 0,
              }}
            />
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, var(--bg-secondary, #18191d) 0%, rgba(24,25,29,0.85) 30%, rgba(24,25,29,0.3) 65%, transparent 100%)',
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
