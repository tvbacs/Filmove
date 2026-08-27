import React from 'react';

export default function RootLoading() {
  return (
    <div className="home-page-container" style={{ paddingTop: '84px', paddingBottom: '32px', minHeight: '100vh' }}>
      <div className="container">
        {/* ================= 1. HOME HERO SECTION SKELETON (CAROUSEL CARD CAO ĐỨNG) ================= */}
        <section id="hero-section" className="home-master-hero-hub" style={{ marginBottom: '28px', width: '100%' }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '14px',
              padding: '0 4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                className="hero-skeleton-box"
                style={{ width: '18px', height: '18px', borderRadius: '50%' }}
              />
              <div
                className="hero-skeleton-box"
                style={{ width: '160px', height: '18px', borderRadius: '4px' }}
              />
            </div>
          </div>

          {/* Carousel Track Skeleton */}
          <div
            style={{
              display: 'flex',
              gap: '14px',
              overflowX: 'hidden',
              paddingBottom: '8px',
            }}
          >
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: '182px',
                  flexShrink: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  background: '#141418',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255, 255, 255, 0.04)',
                }}
              >
                <div
                  className="hero-skeleton-box"
                  style={{
                    width: '100%',
                    aspectRatio: '2 / 2.85',
                    background: '#1e1e24',
                  }}
                />
                <div style={{ padding: '10px 12px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="hero-skeleton-box" style={{ width: '85%', height: '14px', borderRadius: '4px' }} />
                  <div className="hero-skeleton-box" style={{ width: '55%', height: '11px', borderRadius: '3px' }} />
                  <div className="hero-skeleton-box" style={{ width: '95%', height: '24px', borderRadius: '3px' }} />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <div className="hero-skeleton-box" style={{ flex: 1, height: '30px', borderRadius: '4px' }} />
                    <div className="hero-skeleton-box" style={{ width: '30px', height: '30px', borderRadius: '4px' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= 2. QUICK PROMO CARDS SKELETON (3 CỘT) ================= */}
        <section className="quick-promo-section" style={{ marginBottom: '32px' }}>
          <div
            className="quick-promo-grid-3col"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 2fr) minmax(0, 1.05fr)',
              gap: '14px',
            }}
          >
            {/* Card 1 Skeleton: Welcome */}
            <div
              style={{
                background: '#141418',
                borderRadius: '10px',
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                minHeight: '130px',
              }}
            >
              <div
                className="hero-skeleton-box"
                style={{ width: '54px', height: '54px', borderRadius: '50%', flexShrink: 0 }}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="hero-skeleton-box" style={{ width: '60%', height: '12px', borderRadius: '3px' }} />
                <div className="hero-skeleton-box" style={{ width: '80%', height: '16px', borderRadius: '4px' }} />
                <div className="hero-skeleton-box" style={{ width: '100%', height: '12px', borderRadius: '3px' }} />
              </div>
            </div>

            {/* Card 2 Skeleton: Season Promo */}
            <div
              className="hero-skeleton-box"
              style={{
                borderRadius: '10px',
                minHeight: '130px',
              }}
            />

            {/* Card 3 Skeleton: Community */}
            <div
              style={{
                background: '#141418',
                borderRadius: '10px',
                padding: '18px 20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '130px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="hero-skeleton-box" style={{ width: '70%', height: '14px', borderRadius: '4px' }} />
                <div className="hero-skeleton-box" style={{ width: '90%', height: '12px', borderRadius: '3px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="hero-skeleton-box" style={{ width: '80px', height: '20px', borderRadius: '10px' }} />
                <div className="hero-skeleton-box" style={{ width: '60px', height: '14px', borderRadius: '4px' }} />
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. HOME MAIN SPLIT LAYOUT SKELETON ================= */}
        <div className="home-main-split-layout">
          {/* Cột Trái */}
          <div className="home-main-left-col">
            {/* Top 10 Anime Ranked Row Skeleton */}
            <div style={{ marginBottom: '38px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div
                  className="hero-skeleton-box"
                  style={{ width: '140px', height: '20px', borderRadius: '4px' }}
                />
                <div
                  className="hero-skeleton-box"
                  style={{ width: '60px', height: '20px', borderRadius: '4px' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '14px', overflowX: 'hidden' }}>
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="hero-skeleton-box"
                    style={{
                      width: '158px',
                      height: '240px',
                      borderRadius: '8px',
                      flexShrink: 0,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Discover Grid Header Skeleton */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <div
                className="hero-skeleton-box"
                style={{ width: '130px', height: '20px', borderRadius: '4px' }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="hero-skeleton-box"
                    style={{ width: '70px', height: '28px', borderRadius: '4px' }}
                  />
                ))}
              </div>
            </div>

            {/* Discover Movie Grid Skeleton */}
            <div className="movie-grid-auto" style={{ display: 'grid' }}>
              {Array.from({ length: 15 }).map((_, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: '#121316',
                  }}
                >
                  <div
                    className="hero-skeleton-box"
                    style={{
                      width: '100%',
                      aspectRatio: '2 / 2.85',
                    }}
                  />
                  <div style={{ padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div
                      className="hero-skeleton-box"
                      style={{ width: '80%', height: '14px', borderRadius: '3px' }}
                    />
                    <div
                      className="hero-skeleton-box"
                      style={{ width: '50%', height: '11px', borderRadius: '3px' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cột Phải (Sidebar) */}
          <div className="home-main-right-col">
            <div
              style={{
                background: '#141418',
                borderRadius: '8px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div
                className="hero-skeleton-box"
                style={{ width: '140px', height: '18px', borderRadius: '4px' }}
              />
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div
                    className="hero-skeleton-box"
                    style={{ width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div
                      className="hero-skeleton-box"
                      style={{ width: '90%', height: '12px', borderRadius: '3px' }}
                    />
                    <div
                      className="hero-skeleton-box"
                      style={{ width: '60%', height: '10px', borderRadius: '3px' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
