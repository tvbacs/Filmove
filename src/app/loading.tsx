import React from 'react';

export default function RootLoading() {
  return (
    <div className="home-page-container" style={{ paddingTop: '84px', paddingBottom: '32px', minHeight: '100vh' }}>
      <div className="container">
        {/* ================= WELCOME GREETING SKELETON ================= */}
        <div
          className="hero-skeleton-box"
          style={{
            height: '42px',
            borderRadius: '8px',
            marginBottom: '20px',
            marginTop: '10px',
            background: '#121316',
          }}
        />

        {/* ================= 1. HOME HERO SECTION SKELETON (3 CỘT CHUẨN XÁC) ================= */}
        <section id="hero-section" className="home-master-hero-hub" style={{ marginBottom: '32px', width: '100%' }}>
          <div
            style={{
              background: '#0e0e12',
              borderRadius: '8px',
              padding: '20px',
              border: 'none',
              boxShadow: 'none',
            }}
          >
            <div
              className="master-hero-grid-3col"
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(260px, 1.15fr) minmax(0, 2.3fr) minmax(260px, 1.15fr)',
                gap: '16px',
                alignItems: 'stretch',
                minHeight: '560px',
              }}
            >
              {/* CỘT TRÁI SKELETON (TOP PHIM ĐANG HOT) */}
              <div className="hero-col-left" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div
                  className="hero-skeleton-box"
                  style={{
                    width: '130px',
                    height: '18px',
                    borderRadius: '4px',
                    marginBottom: '14px',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1 1 0' }}>
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className={i >= 3 ? 'hero-skeleton-desktop-only' : ''}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '0 10px 0 0',
                        minHeight: '86px',
                        borderRadius: '6px',
                        background: '#121316',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        className="hero-skeleton-box"
                        style={{
                          width: '38%',
                          minWidth: '105px',
                          maxWidth: '125px',
                          aspectRatio: '16 / 10',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div
                          className="hero-skeleton-box"
                          style={{ height: '14px', width: '80%', borderRadius: '3px' }}
                        />
                        <div
                          className="hero-skeleton-box"
                          style={{ height: '10px', width: '45%', borderRadius: '3px' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CỘT GIỮA SKELETON (SPOTLIGHT BANNER + 4 TƯỢNG ĐÀI) */}
              <div className="hero-col-center" style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>
                <div
                  className="hero-skeleton-box"
                  style={{
                    width: '100%',
                    flex: '1.4 1 0',
                    minHeight: '260px',
                    borderRadius: '8px',
                  }}
                />
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '10px',
                    flex: '1 1 0',
                    minHeight: '180px',
                  }}
                >
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="hero-skeleton-box"
                      style={{
                        borderRadius: '6px',
                        height: '100%',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* CỘT PHẢI SKELETON (PHIM ĐÁNH GIÁ CAO + BẢN QUYỀN) */}
              <div className="hero-col-right" style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>
                <div
                  style={{
                    flex: '1 1 0',
                    background: '#141418',
                    borderRadius: '8px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 0' }}>
                    <div
                      className="hero-skeleton-box"
                      style={{ width: '150px', height: '16px', borderRadius: '4px' }}
                    />
                    <div
                      className="hero-skeleton-box"
                      style={{
                        width: '100%',
                        flex: '1 1 0',
                        minHeight: '220px',
                        borderRadius: '6px',
                      }}
                    />
                    <div
                      className="hero-skeleton-box"
                      style={{ width: '70%', height: '16px', borderRadius: '3px' }}
                    />
                    <div
                      className="hero-skeleton-box"
                      style={{ width: '40%', height: '12px', borderRadius: '3px' }}
                    />
                  </div>
                </div>
                <div
                  className="hero-skeleton-box"
                  style={{
                    height: '46px',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. QUICK PROMO CARDS SKELETON ================= */}
        <section className="quick-promo-section" style={{ marginBottom: '36px' }}>
          <div className="quick-promo-grid">
            <div className="promo-card-item promo-card-wide" style={{ position: 'relative', overflow: 'hidden', minHeight: '140px', background: '#0e0e12' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '60%', zIndex: 2 }}>
                <div className="hero-skeleton-box" style={{ width: '90px', height: '18px', borderRadius: '4px' }} />
                <div className="hero-skeleton-box" style={{ width: '160px', height: '22px', borderRadius: '4px' }} />
                <div className="hero-skeleton-box" style={{ width: '220px', height: '13px', borderRadius: '3px' }} />
              </div>
            </div>
            <div className="promo-card-item promo-card-community" style={{ minHeight: '140px', background: '#0e0e12' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                <div className="hero-skeleton-box" style={{ width: '150px', height: '16px', borderRadius: '4px' }} />
                <div className="hero-skeleton-box" style={{ width: '180px', height: '13px', borderRadius: '3px' }} />
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. BỐ CỤC CHÍNH 2 CỘT ================= */}
        <div className="home-main-split-layout">
          {/* Cột Trái */}
          <div className="home-main-left-col">
            {/* Top Ranked Row Skeleton */}
            <div style={{ marginBottom: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <div className="hero-skeleton-box" style={{ width: '130px', height: '18px', borderRadius: '4px' }} />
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
                      background: '#0e0e12',
                      borderRadius: '6px',
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '2 / 2.85',
                      overflow: 'hidden',
                    }}>
                      <div className="hero-skeleton-box" style={{ width: '100%', height: '100%' }} />
                    </div>
                    <div style={{ padding: '8px 10px 10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="hero-skeleton-box" style={{ height: '14px', width: '85%', borderRadius: '4px' }} />
                      <div className="hero-skeleton-box" style={{ height: '11px', width: '55%', borderRadius: '3px' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Khám Phá Phim Skeleton */}
            <section style={{ marginBottom: '56px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div className="hero-skeleton-box" style={{ width: '140px', height: '18px', borderRadius: '4px' }} />
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['Phổ Biến', 'Mới Nhất', 'Đánh Giá Cao', 'Xem Nhiều'].map((_, idx) => (
                    <div
                      key={idx}
                      className="hero-skeleton-box"
                      style={{ width: '80px', height: '32px', borderRadius: '4px' }}
                    />
                  ))}
                </div>
              </div>

              {/* Grid Movie Cards */}
              <div className="movie-grid-auto" style={{ display: 'grid' }}>
                {Array.from({ length: 12 }).map((_, idx) => (
                  <div key={idx} className="movie-card" style={{ pointerEvents: 'none', background: 'transparent' }}>
                    <div className="movie-card-poster" style={{ borderRadius: '6px', position: 'relative', overflow: 'hidden' }}>
                      <div className="hero-skeleton-box" style={{ width: '100%', height: '100%' }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Cột Phải: Sidebar Thảo Luận Sôi Nổi */}
          <aside className="home-main-right-col">
            <div style={{
              background: '#0e0e12',
              borderRadius: '8px',
              padding: '16px 14px',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}>
              <div className="hero-skeleton-box" style={{ width: '150px', height: '16px', borderRadius: '4px' }} />
              <div className="hero-skeleton-box" style={{ width: '100%', aspectRatio: '16 / 9.5', borderRadius: '6px' }} />
              <div className="hero-skeleton-box" style={{ width: '70%', height: '16px', borderRadius: '4px' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '10px', padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                    <div className="hero-skeleton-box" style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0 }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="hero-skeleton-box" style={{ width: '40%', height: '12px', borderRadius: '3px' }} />
                      <div className="hero-skeleton-box" style={{ width: '90%', height: '11px', borderRadius: '3px' }} />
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
