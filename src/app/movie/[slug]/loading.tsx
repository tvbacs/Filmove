import React from 'react';

export default function MovieDetailLoading() {
  return (
    <div style={{ minHeight: '100vh', paddingBottom: '60px' }}>
      {/* 1. Hero Backdrop & Poster Skeleton */}
      <section
        className="movie-detail-hero-section skeleton-shimmer"
        style={{
          position: 'relative',
          minHeight: '440px',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        <div className="container movie-detail-hero-container" style={{ position: 'relative', zIndex: 2 }}>
          <div
            className="movie-detail-hero-row"
            style={{
              display: 'flex',
              gap: '36px',
              alignItems: 'flex-start',
            }}
          >
            {/* Poster Card Skeleton */}
            <div
              className="movie-detail-poster-wrapper skeleton-shimmer"
              style={{
                width: '240px',
                height: '360px',
                borderRadius: '12px',
                flexShrink: 0,
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.8)',
              }}
            />

            {/* Info Column Skeleton */}
            <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Badges */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '26px', borderRadius: '6px' }} />
                <div className="skeleton-shimmer" style={{ width: '100px', height: '26px', borderRadius: '6px' }} />
                <div className="skeleton-shimmer" style={{ width: '60px', height: '26px', borderRadius: '6px' }} />
              </div>

              {/* Title Skeleton */}
              <div className="skeleton-shimmer" style={{ width: '75%', height: '40px', borderRadius: '8px' }} />
              <div className="skeleton-shimmer" style={{ width: '45%', height: '20px', borderRadius: '6px' }} />

              {/* Metadata row */}
              <div style={{ display: 'flex', gap: '16px', margin: '6px 0' }}>
                <div className="skeleton-shimmer" style={{ width: '100px', height: '22px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '80px', height: '22px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '90px', height: '22px', borderRadius: '4px' }} />
              </div>

              {/* Genres Pills */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <div className="skeleton-shimmer" style={{ width: '90px', height: '28px', borderRadius: '14px' }} />
                <div className="skeleton-shimmer" style={{ width: '80px', height: '28px', borderRadius: '14px' }} />
                <div className="skeleton-shimmer" style={{ width: '110px', height: '28px', borderRadius: '14px' }} />
              </div>

              {/* Action Buttons Skeleton */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
                <div className="skeleton-shimmer" style={{ width: '160px', height: '46px', borderRadius: '8px' }} />
                <div className="skeleton-shimmer" style={{ width: '170px', height: '46px', borderRadius: '8px' }} />
                <div className="skeleton-shimmer" style={{ width: '46px', height: '46px', borderRadius: '8px' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Body Content Skeleton */}
      <div className="container" style={{ marginTop: '36px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '28px' }}>
          {/* Episode List Skeleton Card */}
          <div
            style={{
              background: '#121212',
              borderRadius: '16px',
              padding: '24px',
              border: '1px solid rgba(255, 255, 255, 0.06)',
            }}
          >
            {/* Audio Mode Tabs & Episode Chunk Selector */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div className="skeleton-shimmer" style={{ width: '120px', height: '36px', borderRadius: '6px' }} />
                <div className="skeleton-shimmer" style={{ width: '90px', height: '36px', borderRadius: '6px' }} />
              </div>
              <div className="skeleton-shimmer" style={{ width: '140px', height: '34px', borderRadius: '6px' }} />
            </div>

            {/* Grid of 30 episode buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(65px, 1fr))', gap: '10px' }}>
              {Array.from({ length: 30 }).map((_, idx) => (
                <div
                  key={idx}
                  className="skeleton-shimmer"
                  style={{ height: '42px', borderRadius: '8px' }}
                />
              ))}
            </div>
          </div>

          {/* Overview & Synopsis Skeleton */}
          <div
            style={{
              background: '#121212',
              borderRadius: '16px',
              padding: '24px',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div className="skeleton-shimmer" style={{ width: '160px', height: '24px', borderRadius: '6px' }} />
            <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
            <div className="skeleton-shimmer" style={{ width: '96%', height: '16px', borderRadius: '4px' }} />
            <div className="skeleton-shimmer" style={{ width: '92%', height: '16px', borderRadius: '4px' }} />
            <div className="skeleton-shimmer" style={{ width: '75%', height: '16px', borderRadius: '4px' }} />
          </div>

          {/* Related Movies Skeleton Grid */}
          <div style={{ marginTop: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
              <div className="skeleton-shimmer" style={{ width: '6px', height: '24px', borderRadius: '3px' }} />
              <div className="skeleton-shimmer" style={{ width: '180px', height: '26px', borderRadius: '6px' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '16px' }}>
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
                  <div className="skeleton-shimmer" style={{ width: '100%', aspectRatio: '2 / 3' }} />
                  <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div className="skeleton-shimmer" style={{ width: '85%', height: '16px', borderRadius: '4px' }} />
                    <div className="skeleton-shimmer" style={{ width: '50%', height: '14px', borderRadius: '4px' }} />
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
