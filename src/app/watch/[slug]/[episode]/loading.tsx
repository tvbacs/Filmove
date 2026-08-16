import React from 'react';

export default function WatchPageLoading() {
  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '60px' }}>
      {/* Breadcrumb Skeleton */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'center' }}>
        <div className="skeleton-shimmer" style={{ width: '80px', height: '14px', borderRadius: '4px' }} />
        <div style={{ color: 'rgba(255,255,255,0.2)' }}>/</div>
        <div className="skeleton-shimmer" style={{ width: '140px', height: '14px', borderRadius: '4px' }} />
        <div style={{ color: 'rgba(255,255,255,0.2)' }}>/</div>
        <div className="skeleton-shimmer" style={{ width: '60px', height: '14px', borderRadius: '4px' }} />
      </div>

      {/* Video Player Skeleton (16:9 Aspect Ratio) */}
      <div
        className="video-player-wrapper skeleton-shimmer"
        style={{
          width: '100%',
          aspectRatio: '16 / 9',
          borderRadius: '12px',
          background: '#0a0a0a',
          border: 'none',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
          overflow: 'hidden',
        }}
      >
        {/* Pulsing Play / Spinner Indicator in center */}
        <div
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'rgba(245, 158, 11, 0.15)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 30px rgba(245, 158, 11, 0.3)',
          }}
        >
          <div
            style={{
              width: '20px',
              height: '20px',
              border: '2px solid transparent',
              borderTopColor: '#f59e0b',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
        </div>

        {/* Bottom Timeline Placeholder */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '16px',
            right: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div className="skeleton-shimmer" style={{ width: '100%', height: '4px', borderRadius: '2px' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="skeleton-shimmer" style={{ width: '120px', height: '16px', borderRadius: '4px' }} />
            <div className="skeleton-shimmer" style={{ width: '100px', height: '16px', borderRadius: '4px' }} />
          </div>
        </div>
      </div>

      {/* Episode Selector Skeleton */}
      <div
        style={{
          background: '#121212',
          borderRadius: '12px',
          padding: '20px',
          border: 'none',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div className="skeleton-shimmer" style={{ width: '140px', height: '20px', borderRadius: '4px' }} />
          <div className="skeleton-shimmer" style={{ width: '100px', height: '24px', borderRadius: '6px' }} />
        </div>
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
  );
}
