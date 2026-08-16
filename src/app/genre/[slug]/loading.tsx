import React from 'react';

export default function GenreLoading() {
  return (
    <div className="container" style={{ paddingTop: '32px', paddingBottom: '60px' }}>
      {/* Title */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '28px' }}>
        <div className="skeleton-shimmer" style={{ width: '240px', height: '34px', borderRadius: '8px' }} />
        <div className="skeleton-shimmer" style={{ width: '160px', height: '16px', borderRadius: '4px' }} />
      </div>

      {/* Grid of movies */}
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
