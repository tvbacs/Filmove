import React from 'react';

export default function FilterLoading() {
  return (
    <div className="container" style={{ paddingTop: '32px', paddingBottom: '60px' }}>
      {/* Title & Filter Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
        <div className="skeleton-shimmer" style={{ width: '220px', height: '32px', borderRadius: '8px' }} />
        {/* Filter Pills row 1: Categories */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <div className="skeleton-shimmer" style={{ width: '80px', height: '34px', borderRadius: '8px' }} />
          <div className="skeleton-shimmer" style={{ width: '130px', height: '34px', borderRadius: '8px' }} />
          <div className="skeleton-shimmer" style={{ width: '90px', height: '34px', borderRadius: '8px' }} />
        </div>
        {/* Filter Pills row 2: Genres */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton-shimmer"
              style={{ width: `${65 + (idx % 4) * 15}px`, height: '30px', borderRadius: '6px' }}
            />
          ))}
        </div>
      </div>

      {/* 18 Movies Grid Skeleton */}
      <div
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
              border: '1px solid rgba(255, 255, 255, 0.06)',
              overflow: 'hidden',
            }}
          >
            <div className="skeleton-shimmer" style={{ width: '100%', aspectRatio: '2 / 3' }} />
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="skeleton-shimmer" style={{ width: '90%', height: '16px', borderRadius: '4px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div className="skeleton-shimmer" style={{ width: '50px', height: '13px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '40px', height: '13px', borderRadius: '4px' }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
