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
          border: '1px solid rgba(255, 255, 255, 0.08)',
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
            border: '2px solid rgba(245, 158, 11, 0.4)',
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

      {/* Server Switcher Skeleton */}
      <div
        style={{
          padding: '8px 12px',
          background: '#121212',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          gap: '8px',
          marginBottom: '20px',
        }}
      >
        <div className="skeleton-shimmer" style={{ width: '100px', height: '34px', borderRadius: '4px' }} />
        <div className="skeleton-shimmer" style={{ width: '100px', height: '34px', borderRadius: '4px' }} />
      </div>

      {/* Episode Selector Skeleton Card */}
      <div
        style={{
          background: '#121212',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
        }}
      >
        {/* Mode Tabs Skeleton */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '2px' }}>
          <div className="skeleton-shimmer" style={{ width: '110px', height: '34px', borderRadius: '6px 6px 0 0' }} />
          <div className="skeleton-shimmer" style={{ width: '80px', height: '34px', borderRadius: '6px 6px 0 0' }} />
        </div>

        {/* Episode Grid Skeleton */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(65px, 1fr))', gap: '8px' }}>
          {Array.from({ length: 24 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton-shimmer"
              style={{ height: '40px', borderRadius: '8px' }}
            />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
