import React from 'react';

export default function RootLoading() {
  return (
    <div style={{ minHeight: '100vh', paddingBottom: '60px' }}>
      {/* 1. Hero Carousel Banner Skeleton */}
      <section
        style={{
          position: 'relative',
          height: 'min(72vh, 620px)',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          background: '#0a0a0a',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        <div className="container" style={{ width: '100%', position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '620px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Tag Pills */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="skeleton-shimmer" style={{ width: '90px', height: '28px', borderRadius: '6px' }} />
              <div className="skeleton-shimmer" style={{ width: '110px', height: '28px', borderRadius: '6px' }} />
            </div>

            {/* Headline Title */}
            <div className="skeleton-shimmer" style={{ width: '85%', height: '48px', borderRadius: '10px' }} />
            <div className="skeleton-shimmer" style={{ width: '55%', height: '32px', borderRadius: '8px' }} />

            {/* Meta row */}
            <div style={{ display: 'flex', gap: '16px', margin: '4px 0' }}>
              <div className="skeleton-shimmer" style={{ width: '70px', height: '22px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '80px', height: '22px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '90px', height: '22px', borderRadius: '4px' }} />
            </div>

            {/* Overview lines */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '90%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '75%', height: '16px', borderRadius: '4px' }} />
            </div>

            {/* CTA Buttons */}
            <div style={{ display: 'flex', gap: '14px', marginTop: '12px' }}>
              <div className="skeleton-shimmer" style={{ width: '150px', height: '48px', borderRadius: '10px' }} />
              <div className="skeleton-shimmer" style={{ width: '160px', height: '48px', borderRadius: '10px' }} />
            </div>
          </div>
        </div>

        {/* Shimmer Ambient Glow */}
        <div
          className="skeleton-shimmer"
          style={{
            position: 'absolute',
            right: '5%',
            top: '15%',
            width: '380px',
            height: '480px',
            borderRadius: '16px',
            opacity: 0.35,
            display: 'none',
          }}
        />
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
