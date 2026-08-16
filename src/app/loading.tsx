import React from 'react';

export default function RootLoading() {
  return (
    <div style={{ minHeight: '100vh', paddingBottom: '60px' }}>
      {/* 1. Hero Carousel Banner Skeleton */}
      <section
        className="carousel-hero-root"
        style={{
          position: 'relative',
          minHeight: '620px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: '86px',
          paddingBottom: '24px',
          overflow: 'hidden',
          background: 'linear-gradient(to bottom, #0d0e14 0%, #07090e 100%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        <div className="container carousel-hero-container" style={{
          width: '100%',
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flex: 1,
          gap: '32px',
        }}>
          {/* Top Row: Info (Left) & 3D Arc Preview Cards (Right on Desktop) */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '32px',
            width: '100%',
            paddingTop: '12px',
          }}>
            {/* Left Info Skeleton */}
            <div className="carousel-hero-info" style={{ maxWidth: '580px', width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Badge */}
              <div className="skeleton-shimmer" style={{ width: '130px', height: '28px', borderRadius: '6px' }} />
              {/* Headline Title */}
              <div className="skeleton-shimmer" style={{ width: '85%', height: '44px', borderRadius: '8px' }} />
              {/* Subtitle / Meta row */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <div className="skeleton-shimmer" style={{ width: '70px', height: '22px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '90px', height: '22px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '80px', height: '22px', borderRadius: '4px' }} />
              </div>
              {/* Description */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="skeleton-shimmer" style={{ width: '100%', height: '14px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '80%', height: '14px', borderRadius: '4px' }} />
              </div>
              {/* Buttons */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <div className="skeleton-shimmer" style={{ width: '140px', height: '42px', borderRadius: '999px' }} />
                <div className="skeleton-shimmer" style={{ width: '120px', height: '42px', borderRadius: '999px' }} />
              </div>
            </div>

            {/* Right Side: Desktop 3D Preview Arc Skeleton (Ẩn trên mobile) */}
            <div className="desktop-only-hero-cards" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              flexShrink: 0,
            }}>
              <div className="skeleton-shimmer" style={{ width: '120px', height: '180px', borderRadius: '12px', opacity: 0.5 }} />
              <div className="skeleton-shimmer" style={{ width: '150px', height: '220px', borderRadius: '14px', opacity: 0.8 }} />
              <div className="skeleton-shimmer" style={{ width: '190px', height: '270px', borderRadius: '16px', boxShadow: '0 16px 40px rgba(0,0,0,0.8)' }} />
              <div className="skeleton-shimmer" style={{ width: '150px', height: '220px', borderRadius: '14px', opacity: 0.8 }} />
            </div>
          </div>

          {/* Bottom Cards Row Skeleton */}
          <div style={{ width: '100%' }}>
            <div className="skeleton-shimmer" style={{ width: '220px', height: '20px', borderRadius: '4px', marginBottom: '14px' }} />
            <div style={{ display: 'flex', gap: '12px', overflow: 'hidden' }}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <div
                  key={n}
                  className="skeleton-shimmer"
                  style={{
                    width: '160px',
                    height: '240px',
                    borderRadius: '10px',
                    flexShrink: 0,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Top Trending Row Skeleton */}
      <div className="container" style={{ marginTop: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="skeleton-shimmer" style={{ width: '6px', height: '24px', borderRadius: '3px' }} />
            <div className="skeleton-shimmer" style={{ width: '220px', height: '28px', borderRadius: '6px' }} />
          </div>
          <div className="skeleton-shimmer" style={{ width: '80px', height: '20px', borderRadius: '4px' }} />
        </div>

        {/* Carousel Cards Track Skeleton */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '14px',
          }}
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                borderRadius: '12px',
                background: '#121212',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                overflow: 'hidden',
              }}
            >
              {/* Poster image */}
              <div className="skeleton-shimmer" style={{ width: '100%', aspectRatio: '2 / 3' }} />
              {/* Title & info */}
              <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="skeleton-shimmer" style={{ width: '85%', height: '16px', borderRadius: '4px' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div className="skeleton-shimmer" style={{ width: '50px', height: '14px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '40px', height: '14px', borderRadius: '4px' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Popular Movies Grid Skeleton */}
      <div className="container" style={{ marginTop: '50px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="skeleton-shimmer" style={{ width: '6px', height: '24px', borderRadius: '3px' }} />
            <div className="skeleton-shimmer" style={{ width: '200px', height: '28px', borderRadius: '6px' }} />
          </div>
          {/* Category Tabs */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <div className="skeleton-shimmer" style={{ width: '70px', height: '34px', borderRadius: '8px' }} />
            <div className="skeleton-shimmer" style={{ width: '70px', height: '34px', borderRadius: '8px' }} />
            <div className="skeleton-shimmer" style={{ width: '70px', height: '34px', borderRadius: '8px' }} />
          </div>
        </div>

        {/* 12 Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
            gap: '16px',
          }}
        >
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                borderRadius: '12px',
                background: '#121212',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                overflow: 'hidden',
              }}
            >
              <div className="skeleton-shimmer" style={{ width: '100%', aspectRatio: '2 / 3' }} />
              <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="skeleton-shimmer" style={{ width: '90%', height: '16px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '60%', height: '13px', borderRadius: '4px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
