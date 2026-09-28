import React from 'react';

export default function WatchPageLoading() {
  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '60px' }}>
      {/* 1. Breadcrumb Skeleton */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'center' }}>
        <div className="skeleton-shimmer" style={{ width: '70px', height: '14px', borderRadius: '4px' }} />
        <div style={{ color: 'rgba(255,255,255,0.2)' }}>/</div>
        <div className="skeleton-shimmer" style={{ width: '160px', height: '14px', borderRadius: '4px' }} />
        <div style={{ color: 'rgba(255,255,255,0.2)' }}>/</div>
        <div className="skeleton-shimmer" style={{ width: '50px', height: '14px', borderRadius: '4px' }} />
      </div>

      {/* 2. Seasons / Multi-part Selector Pills Skeleton */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {[80, 80, 80, 80, 110, 130].map((width, idx) => (
          <div
            key={idx}
            className="skeleton-shimmer"
            style={{
              width: `${width}px`,
              height: '36px',
              borderRadius: '8px',
              flexShrink: 0,
            }}
          />
        ))}
      </div>

      {/* 3. Chuẩn Layout 2 Cột Giống Trang Xem Phim (watch-layout-grid) */}
      <div className="watch-layout-grid">
        {/* CỘT TRÁI: Video Player + Bình luận */}
        <div className="watch-player-area">
          {/* Video Player Skeleton (16:9 Aspect Ratio) */}
          <div
            className="video-player-wrapper skeleton-shimmer"
            style={{
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: '12px',
              background: '#0d0d10',
              border: 'none',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
              overflow: 'hidden',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.8)',
            }}
          >
            {/* Pulsing Play / Spinner Indicator in center */}
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 25px rgba(255, 255, 255, 0.15)',
              }}
            >
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  border: '2.5px solid transparent',
                  borderTopColor: '#ffffff',
                  borderRightColor: 'rgba(255, 255, 255, 0.65)',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
            </div>
          </div>

          {/* Bình luận Skeleton */}
          <div style={{ background: '#121216', borderRadius: '12px', padding: '20px', marginTop: '12px' }}>
            <div className="skeleton-shimmer" style={{ width: '150px', height: '22px', borderRadius: '4px', marginBottom: '16px' }} />
            <div className="skeleton-shimmer" style={{ width: '100%', height: '70px', borderRadius: '8px', marginBottom: '16px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[1, 2].map((i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div className="skeleton-shimmer" style={{ width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="skeleton-shimmer" style={{ width: '120px', height: '14px', borderRadius: '4px' }} />
                    <div className="skeleton-shimmer" style={{ width: '80%', height: '12px', borderRadius: '4px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: Chọn Tập & Thông Tin Phim */}
        <div className="watch-episodes-area">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Khối Chọn Tập Skeleton */}
            <div
              style={{
                background: '#121216',
                borderRadius: '12px',
                padding: '18px',
                border: 'none',
              }}
            >
              {/* Tab Audio Mode Skeleton */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <div className="skeleton-shimmer" style={{ width: '90px', height: '32px', borderRadius: '6px' }} />
                <div className="skeleton-shimmer" style={{ width: '90px', height: '32px', borderRadius: '6px' }} />
              </div>

              {/* Title & Range Skeleton */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', alignItems: 'center' }}>
                <div className="skeleton-shimmer" style={{ width: '130px', height: '18px', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ width: '70px', height: '24px', borderRadius: '4px' }} />
              </div>

              {/* Grid Episode Buttons Skeleton */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                {Array.from({ length: 15 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="skeleton-shimmer"
                    style={{ height: '38px', borderRadius: '6px' }}
                  />
                ))}
              </div>
            </div>

            {/* Khối Thông Tin Phim Skeleton */}
            <div
              style={{
                background: '#121216',
                borderRadius: '12px',
                padding: '18px',
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', gap: '12px' }}>
                <div className="skeleton-shimmer" style={{ width: '70px', height: '95px', borderRadius: '8px', flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="skeleton-shimmer" style={{ width: '90%', height: '16px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '60%', height: '12px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '75px', height: '20px', borderRadius: '4px' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
