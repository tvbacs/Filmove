import React from 'react';

export default function RootLoading() {
  return (
    <div style={{ minHeight: '100vh', paddingBottom: '60px' }}>
      {/* 1. Hero Carousel Banner Skeleton */}
      <section
        className="carousel-hero-root"
        style={{
          position: 'relative',
          minHeight: '680px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: '86px',
          paddingBottom: '24px',
          overflow: 'hidden',
          background: 'linear-gradient(to bottom, #0d0e14 0%, #07090e 100%)',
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
          gap: '28px',
        }}>
          {/* Top Info Skeleton */}
          <div className="carousel-hero-info" style={{ maxWidth: '620px', width: '100%', display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '12px' }}>
            <div className="skeleton-shimmer" style={{ width: '130px', height: '28px', borderRadius: '6px' }} />
            <div className="skeleton-shimmer" style={{ width: '85%', height: '44px', borderRadius: '8px' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <div className="skeleton-shimmer" style={{ width: '70px', height: '22px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '90px', height: '22px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '80px', height: '22px', borderRadius: '4px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="skeleton-shimmer" style={{ width: '95%', height: '14px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '75%', height: '14px', borderRadius: '4px' }} />
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <div className="skeleton-shimmer" style={{ width: '140px', height: '42px', borderRadius: '999px' }} />
              <div className="skeleton-shimmer" style={{ width: '120px', height: '42px', borderRadius: '999px' }} />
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

      {/* 2. Popular Movies Grid Skeleton */}
      <div className="container" style={{ marginTop: '50px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <div className="skeleton-shimmer" style={{ width: '32px', height: '32px', borderRadius: '8px' }} />
          <div className="skeleton-shimmer" style={{ width: '200px', height: '28px', borderRadius: '6px' }} />
        </div>

        <div
          className="movie-grid-auto"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
            gap: '16px',
          }}
        >
          {Array.from({ length: 18 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                borderRadius: '12px',
                background: '#121212',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div className="skeleton-shimmer" style={{ width: '100%', aspectRatio: '3 / 3.4' }} />
              <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="skeleton-shimmer" style={{ width: '85%', height: '14px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '60%', height: '14px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '40%', height: '10px', borderRadius: '3px', marginTop: '2px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
