import React from 'react';

export default function RankingLoading() {
  return (
    <div className="container" style={{ paddingTop: '32px', paddingBottom: '60px' }}>
      {/* Title */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '28px', alignItems: 'center' }}>
        <div className="skeleton-shimmer" style={{ width: '260px', height: '36px', borderRadius: '8px' }} />
        <div className="skeleton-shimmer" style={{ width: '180px', height: '18px', borderRadius: '4px' }} />
      </div>

      {/* Podium Top 3 Skeleton */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          marginBottom: '36px',
        }}
      >
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            style={{
              borderRadius: '16px',
              background: '#121212',
              padding: '20px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div className="skeleton-shimmer" style={{ width: '140px', height: '210px', borderRadius: '10px' }} />
            <div className="skeleton-shimmer" style={{ width: '70%', height: '18px', borderRadius: '4px' }} />
            <div className="skeleton-shimmer" style={{ width: '40%', height: '14px', borderRadius: '4px' }} />
          </div>
        ))}
      </div>

      {/* Ranking List Skeleton (4..10) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {Array.from({ length: 7 }).map((_, idx) => (
          <div
            key={idx}
            style={{
              padding: '14px 18px',
              borderRadius: '12px',
              background: '#121212',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <div className="skeleton-shimmer" style={{ width: '32px', height: '32px', borderRadius: '8px' }} />
            <div className="skeleton-shimmer" style={{ width: '46px', height: '64px', borderRadius: '6px' }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div className="skeleton-shimmer" style={{ width: '50%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '30%', height: '13px', borderRadius: '4px' }} />
            </div>
            <div className="skeleton-shimmer" style={{ width: '80px', height: '20px', borderRadius: '4px' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
