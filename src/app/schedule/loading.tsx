import React from 'react';

export default function ScheduleLoading() {
  return (
    <div className="container" style={{ paddingTop: '32px', paddingBottom: '60px' }}>
      {/* Title */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        <div className="skeleton-shimmer" style={{ width: '220px', height: '32px', borderRadius: '8px' }} />
        <div className="skeleton-shimmer" style={{ width: '320px', height: '16px', borderRadius: '4px' }} />
      </div>

      {/* 7 Days Week Tabs Skeleton */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '28px' }}>
        {Array.from({ length: 7 }).map((_, idx) => (
          <div
            key={idx}
            className="skeleton-shimmer"
            style={{ width: '110px', height: '42px', borderRadius: '10px', flexShrink: 0 }}
          />
        ))}
      </div>

      {/* Schedule Items Grid Skeleton */}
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
  );
}
