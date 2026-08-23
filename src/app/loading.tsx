import React from 'react';

export default function RootLoading() {
  return (
    <div className="home-page-container" style={{ paddingTop: '76px', paddingBottom: '32px', minHeight: '100vh' }}>
      <div className="container">
        {/* ================= 1. HOME HERO SECTION SKELETON (TOP PHIM ĐANG HOT) ================= */}
        <section id="hero-section" className="home-hero-section-wrapper" style={{ marginBottom: '32px' }}>
          <div
            style={{
              background: '#0b0b0b',
              borderRadius: '8px',
              padding: '24px 22px',
            }}
          >
            {/* Header: Flame Icon + Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <div className="skeleton-shimmer" style={{ width: '18px', height: '18px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '180px', height: '18px', borderRadius: '4px' }} />
            </div>

            {/* 2-Column Grid */}
            <div
              className="home-hero-grid-2col"
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)',
                gap: '20px',
                alignItems: 'stretch',
              }}
            >
              {/* Cột Trái: Banner Lớn 16:9.6 */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16 / 9.6',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  background: '#12141c',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '24px',
                  border: 'none',
                }}
              >
                <div className="skeleton-shimmer" style={{ position: 'absolute', inset: 0, opacity: 0.35 }} />

                {/* Top Badges */}
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div className="skeleton-shimmer" style={{ width: '140px', height: '24px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '70px', height: '24px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '50px', height: '24px', borderRadius: '4px' }} />
                </div>

                {/* Bottom Info */}
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div className="skeleton-shimmer" style={{ width: '60%', height: '26px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '40%', height: '14px', borderRadius: '4px' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '2px' }}>
                    <div className="skeleton-shimmer" style={{ width: '85%', height: '12px', borderRadius: '3px' }} />
                    <div className="skeleton-shimmer" style={{ width: '65%', height: '12px', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <div className="skeleton-shimmer" style={{ width: '100px', height: '36px', borderRadius: '6px' }} />
                      <div className="skeleton-shimmer" style={{ width: '90px', height: '36px', borderRadius: '6px' }} />
                      <div className="skeleton-shimmer" style={{ width: '38px', height: '36px', borderRadius: '6px' }} />
                    </div>
                    <div className="skeleton-shimmer" style={{ width: '60px', height: '8px', borderRadius: '4px' }} />
                  </div>
                </div>
              </div>

              {/* Cột Phải: 5 Items Xếp Hạng */}
              <div className="home-hero-right-col" style={{ position: 'relative', minWidth: 0, minHeight: 0, height: '100%' }}>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: '8px', overflow: 'hidden' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '10px 14px',
                        borderRadius: '8px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div className="skeleton-shimmer" style={{ width: '28px', height: '28px', borderRadius: '4px', flexShrink: 0 }} />
                      <div className="skeleton-shimmer" style={{ width: '56px', height: '56px', borderRadius: '6px', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div className="skeleton-shimmer" style={{ width: '75%', height: '15px', borderRadius: '4px' }} />
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <div className="skeleton-shimmer" style={{ width: '45px', height: '12px', borderRadius: '3px' }} />
                          <div className="skeleton-shimmer" style={{ width: '55px', height: '12px', borderRadius: '3px' }} />
                          <div className="skeleton-shimmer" style={{ width: '40px', height: '12px', borderRadius: '3px' }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. QUICK PROMO CARDS SKELETON ================= */}
        <section className="quick-promo-section" style={{ marginBottom: '36px' }}>
          <div className="quick-promo-grid">
            {/* Card 1: Anime Season Promo */}
            <div className="promo-card-item promo-card-wide" style={{ position: 'relative', overflow: 'hidden', minHeight: '140px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '60%', zIndex: 2 }}>
                <div className="skeleton-shimmer" style={{ width: '90px', height: '18px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '160px', height: '22px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '220px', height: '13px', borderRadius: '3px' }} />
                <div className="skeleton-shimmer" style={{ width: '110px', height: '28px', borderRadius: '4px', marginTop: '4px' }} />
              </div>
              <div className="skeleton-shimmer" style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%', opacity: 0.3 }} />
            </div>

            {/* Card 2: Community Promo */}
            <div className="promo-card-item promo-card-community" style={{ minHeight: '140px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className="skeleton-shimmer" style={{ width: '20px', height: '20px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '150px', height: '16px', borderRadius: '4px' }} />
                </div>
                <div className="skeleton-shimmer" style={{ width: '180px', height: '13px', borderRadius: '3px' }} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                  <div className="skeleton-shimmer" style={{ width: '100px', height: '16px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '80px', height: '24px', borderRadius: '999px' }} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. BỐ CỤC CHÍNH 2 CỘT ================= */}
        <div className="home-main-split-layout">
          {/* Cột Trái */}
          <div className="home-main-left-col">
            {/* Top 10 Ranked Row Skeleton */}
            <div style={{ marginBottom: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <div className="skeleton-shimmer" style={{ width: '18px', height: '18px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '180px', height: '18px', borderRadius: '4px' }} />
              </div>
              <div style={{ display: 'flex', gap: '12px', overflow: 'hidden' }}>
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    style={{
                      width: '158px',
                      flexShrink: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      background: 'var(--bg-secondary, #18191d)',
                      borderRadius: 'var(--radius-card)',
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '2 / 2.85',
                      backgroundColor: '#18191d',
                      overflow: 'hidden',
                    }}>
                      <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
                      <div style={{
                        position: 'absolute',
                        top: '0',
                        left: '0',
                        width: '32px',
                        height: '24px',
                        borderRadius: '0 0 var(--radius-sm) 0',
                        background: 'rgba(0,0,0,0.5)',
                      }} />
                      <div style={{
                        position: 'absolute',
                        bottom: '8px',
                        right: '8px',
                        width: '38px',
                        height: '18px',
                        borderRadius: '4px',
                        background: 'rgba(0,0,0,0.6)',
                      }} />
                    </div>
                    <div style={{ padding: '8px 10px 10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="skeleton-shimmer" style={{ height: '14px', width: '85%', borderRadius: '4px' }} />
                      <div className="skeleton-shimmer" style={{ height: '11px', width: '55%', borderRadius: '3px' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Khám Phá Phim Skeleton */}
            <section style={{ marginBottom: '56px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className="skeleton-shimmer" style={{ width: '18px', height: '18px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '140px', height: '18px', borderRadius: '4px' }} />
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['Phổ Biến', 'Mới Nhất', 'Đánh Giá Cao', 'Xem Nhiều'].map((_, idx) => (
                    <div
                      key={idx}
                      className="skeleton-shimmer"
                      style={{ width: '80px', height: '32px', borderRadius: '4px' }}
                    />
                  ))}
                </div>
              </div>

              {/* Grid 15 Movie Cards */}
              <div className="movie-grid-auto" style={{ display: 'grid' }}>
                {Array.from({ length: 15 }).map((_, idx) => (
                  <div key={idx} className="movie-card" style={{ pointerEvents: 'none', background: 'transparent' }}>
                    <div className="movie-card-poster" style={{ borderRadius: 'var(--radius-card)', position: 'relative', overflow: 'hidden' }}>
                      <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
                      <div style={{ position: 'absolute', top: '8px', left: '8px', width: '48px', height: '18px', borderRadius: '4px', background: 'rgba(0,0,0,0.4)' }} />
                      <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ width: '80%', height: '14px', borderRadius: '4px', background: 'rgba(255,255,255,0.15)' }} />
                        <div style={{ width: '50%', height: '10px', borderRadius: '3px', background: 'rgba(255,255,255,0.1)' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Cột Phải: Sidebar Thảo Luận Sôi Nổi */}
          <aside className="home-main-right-col">
            <div style={{
              background: '#0b0b0b',
              borderRadius: '8px',
              padding: '16px 14px',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <div className="skeleton-shimmer" style={{ width: '16px', height: '16px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '150px', height: '16px', borderRadius: '4px' }} />
              </div>
              <div className="skeleton-shimmer" style={{ width: '100%', aspectRatio: '16 / 9.5', borderRadius: '6px' }} />
              <div className="skeleton-shimmer" style={{ width: '70%', height: '16px', borderRadius: '4px' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '10px', padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                    <div className="skeleton-shimmer" style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0 }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="skeleton-shimmer" style={{ width: '40%', height: '12px', borderRadius: '3px' }} />
                      <div className="skeleton-shimmer" style={{ width: '90%', height: '11px', borderRadius: '3px' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
