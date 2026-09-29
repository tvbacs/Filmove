import React from 'react';

export default function WatchlistLoading() {
  return (
    <div className="container" style={{ paddingTop: '28px', paddingBottom: '60px' }}>
      <div className="hero-skeleton-box" style={{ width: '220px', height: '28px', borderRadius: '6px', marginBottom: '24px' }} />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
          gap: '16px',
        }}
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="hero-skeleton-box" style={{ width: '100%', aspectRatio: '2 / 2.85', borderRadius: '8px' }} />
            <div className="hero-skeleton-box" style={{ width: '85%', height: '14px', borderRadius: '3px' }} />
            <div className="hero-skeleton-box" style={{ width: '45%', height: '11px', borderRadius: '3px' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
