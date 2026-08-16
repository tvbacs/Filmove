import React from 'react';

export default function MovieDetailLoading() {
  return (
    <div style={{ minHeight: '100vh', paddingBottom: '60px', width: '100%', maxWidth: '100vw', overflowX: 'hidden' }}>
      {/* 1. Hero Backdrop Banner Skeleton */}
      <section
        className="movie-detail-hero-section"
        style={{
          position: 'relative',
          minHeight: '440px',
          width: '100%',
          display: 'flex',
          alignItems: 'flex-start',
          paddingTop: '96px',
          paddingBottom: '40px',
          background: 'linear-gradient(to bottom, #141418 0%, #08080a 100%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        }}
      >
        <div className="container movie-detail-hero-container" style={{ position: 'relative', zIndex: 2, width: '100%' }}>
          <div
            className="movie-detail-hero-row"
            style={{
              display: 'flex',
              gap: '32px',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
            }}
          >
            {/* Poster Card Skeleton */}
            <div
              className="movie-detail-poster-card skeleton-shimmer"
              style={{
                width: '230px',
                height: '330px',
                borderRadius: 'var(--radius-lg)',
                flexShrink: 0,
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.85)',
              }}
            />

            {/* Info Block Skeleton */}
            <div className="movie-detail-info-block" style={{ flex: 1, minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Badges Row */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="skeleton-shimmer" style={{ width: '60px', height: '24px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '150px', height: '24px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '110px', height: '24px', borderRadius: '4px' }} />
              </div>

              {/* Title & Original Title Skeleton */}
              <div className="skeleton-shimmer" style={{ width: '80%', height: '36px', borderRadius: '8px', marginTop: '2px' }} />
              <div className="skeleton-shimmer" style={{ width: '45%', height: '18px', borderRadius: '4px' }} />

              {/* Genres & Duration Row */}
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', margin: '4px 0' }}>
                <div className="skeleton-shimmer" style={{ width: '160px', height: '18px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '90px', height: '18px', borderRadius: '4px' }} />
              </div>

              {/* Rating Widget Skeleton */}
              <div className="skeleton-shimmer" style={{ width: '280px', height: '42px', borderRadius: '8px', marginBottom: '4px' }} />

              {/* Action Buttons Skeleton */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px', flexWrap: 'wrap' }}>
                <div className="skeleton-shimmer" style={{ width: '200px', height: '44px', borderRadius: '999px' }} />
                <div className="skeleton-shimmer" style={{ width: '110px', height: '44px', borderRadius: '999px' }} />
              </div>
            </div>

            {/* Metadata Card Skeleton (Cột Phải) */}
            <div
              className="movie-detail-metadata-card"
              style={{
                width: '300px',
                flexShrink: 0,
                background: 'rgba(12, 12, 12, 0.78)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: 'var(--radius-lg)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div className="skeleton-shimmer" style={{ width: '140px', height: '20px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Content Skeleton Layout */}
      <div className="container" style={{ marginTop: '36px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 320px',
            gap: '32px',
          }}
          className="detail-layout"
        >
          {/* Left Column: Overview Box & Episode Selector */}
          <div>
            {/* Overview Box Skeleton */}
            <div
              className="movie-overview-card"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '24px',
                marginBottom: '28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <div className="skeleton-shimmer" style={{ width: '18px', height: '18px', borderRadius: '50%' }} />
                <div className="skeleton-shimmer" style={{ width: '150px', height: '20px', borderRadius: '4px' }} />
              </div>
              <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '96%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '92%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '65%', height: '16px', borderRadius: '4px' }} />

              {/* Genre tags skeleton */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '28px', borderRadius: '999px' }} />
                <div className="skeleton-shimmer" style={{ width: '90px', height: '28px', borderRadius: '999px' }} />
                <div className="skeleton-shimmer" style={{ width: '75px', height: '28px', borderRadius: '999px' }} />
              </div>
            </div>

            {/* Episode Selector Skeleton */}
            <div
              className="episode-selector-card"
              style={{
                background: '#121212',
                borderRadius: 'var(--radius-lg)',
                padding: '20px',
                border: 'none',
                boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
              }}
            >
              {/* Header Selector */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <div className="skeleton-shimmer" style={{ width: '180px', height: '22px', borderRadius: '6px' }} />
                <div className="skeleton-shimmer" style={{ width: '120px', height: '26px', borderRadius: '6px' }} />
              </div>

              {/* 24 Episode Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(56px, 1fr))', gap: '8px' }}>
                {Array.from({ length: 24 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="skeleton-shimmer"
                    style={{ height: '42px', borderRadius: '6px' }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Related Movies Skeleton */}
          <div>
            <div className="skeleton-shimmer" style={{ width: '180px', height: '20px', borderRadius: '4px', marginBottom: '14px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    gap: '10px',
                    padding: '8px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    alignItems: 'center',
                  }}
                >
                  <div className="skeleton-shimmer" style={{ width: '48px', height: '64px', borderRadius: '6px', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="skeleton-shimmer" style={{ width: '85%', height: '14px', borderRadius: '4px' }} />
                    <div className="skeleton-shimmer" style={{ width: '50%', height: '12px', borderRadius: '4px' }} />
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
