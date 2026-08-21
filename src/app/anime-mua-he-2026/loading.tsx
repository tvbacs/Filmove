import React from 'react';

export default function AnimeSummerLoading() {
  return (
    <div style={{ paddingTop: '24px', paddingBottom: '70px' }}>
      <div className="container">
        {/* Banner Skeleton */}
        <div
          className="skeleton-shimmer"
          style={{
            width: '100%',
            height: '240px',
            borderRadius: '16px',
            marginBottom: '36px',
          }}
        />

        {/* Filter Bar Skeleton */}
        <div
          className="skeleton-shimmer"
          style={{
            width: '100%',
            height: '80px',
            borderRadius: '12px',
            marginBottom: '28px',
          }}
        />

        {/* Grid Skeletons */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
            gap: '18px',
          }}
        >
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton-shimmer"
              style={{
                width: '100%',
                aspectRatio: '2 / 2.6',
                borderRadius: 'var(--radius-card)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
