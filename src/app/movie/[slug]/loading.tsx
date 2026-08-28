import React from 'react';

export default function MovieDetailLoading() {
  return (
    <div style={{ minHeight: '100vh', paddingBottom: '60px', width: '100%', maxWidth: '100vw', overflowX: 'hidden' }}>
      {/* 1. Hero Backdrop Banner Skeleton */}
      <section
        className="movie-detail-hero-section"
        style={{
          position: 'relative',
          minHeight: '480px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: '0px',
          paddingBottom: '0px',
          overflow: 'hidden',
          backgroundColor: '#0c0d10',
        }}
      >
        <div className="container movie-detail-hero-container" style={{ position: 'relative', zIndex: 2, width: '100%', paddingTop: '84px', paddingBottom: '84px' }}>
          <div
            className="movie-detail-hero-row"
            style={{
              display: 'flex',
              width: '100%',
              gap: '28px',
              alignItems: 'flex-start',
              justifyContent: 'center',
              flexWrap: 'nowrap',
            }}
          >
            {/* Poster Card Skeleton */}
            <div
              className="movie-detail-poster-card skeleton-shimmer"
              style={{
                width: '230px',
                height: '336px',
                borderRadius: '12px',
                flexShrink: 0,
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.85)',
              }}
            />

            {/* Info Block Skeleton (White Frosted Glass Style) */}
            <div
              className="movie-detail-info-block"
              style={{
                flex: 1,
                maxWidth: '620px',
                minWidth: '320px',
                background: 'rgb(255 255 255 / .1019607843)',
                backdropFilter: 'blur(24px)',
                borderRadius: '14px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {/* Row 1: Tên Phim */}
              <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '16px', borderRadius: '4px', marginRight: '40px', flexShrink: 0 }} />
                <div className="skeleton-shimmer" style={{ width: '60%', height: '22px', borderRadius: '6px' }} />
              </div>

              {/* Row 2: Tên Khác */}
              <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '16px', borderRadius: '4px', marginRight: '40px', flexShrink: 0 }} />
                <div className="skeleton-shimmer" style={{ width: '45%', height: '16px', borderRadius: '4px' }} />
              </div>

              {/* Row 3: Tình Trạng */}
              <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '16px', borderRadius: '4px', marginRight: '40px', flexShrink: 0 }} />
                <div className="skeleton-shimmer" style={{ width: '110px', height: '20px', borderRadius: '4px' }} />
              </div>

              {/* Row 4: Lịch Chiếu */}
              <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '16px', borderRadius: '4px', marginRight: '40px', flexShrink: 0 }} />
                <div className="skeleton-shimmer" style={{ width: '160px', height: '16px', borderRadius: '4px' }} />
              </div>

              {/* Row 5: Đánh Giá */}
              <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '16px', borderRadius: '4px', marginRight: '40px', flexShrink: 0 }} />
                <div className="skeleton-shimmer" style={{ width: '200px', height: '20px', borderRadius: '4px' }} />
              </div>

              {/* Row 6: Chọn Phần */}
              <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '16px', borderRadius: '4px', marginRight: '40px', flexShrink: 0 }} />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <div className="skeleton-shimmer" style={{ width: '64px', height: '28px', borderRadius: '6px' }} />
                  <div className="skeleton-shimmer" style={{ width: '64px', height: '28px', borderRadius: '6px' }} />
                  <div className="skeleton-shimmer" style={{ width: '64px', height: '28px', borderRadius: '6px' }} />
                </div>
              </div>

              {/* Row 7: Action Buttons Skeleton */}
              <div style={{ display: 'flex', gap: '12px', paddingTop: '2px', flexWrap: 'wrap' }}>
                <div className="skeleton-shimmer" style={{ width: '160px', height: '42px', borderRadius: '30px' }} />
                <div className="skeleton-shimmer" style={{ width: '180px', height: '42px', borderRadius: '30px' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Content Skeleton Layout */}
      <div className="container" style={{ marginTop: '36px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 320px',
            gap: '32px',
          }}
          className="detail-layout"
        >
          {/* Left Column: Overview Box & Episode Selector */}
          <div>
            {/* Overview Box Skeleton */}
            <div
              className="movie-overview-card"
              style={{
                background: '#121212',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <div className="skeleton-shimmer" style={{ width: '18px', height: '18px', borderRadius: '50%' }} />
                <div className="skeleton-shimmer" style={{ width: '150px', height: '20px', borderRadius: '4px' }} />
              </div>
              <div className="skeleton-shimmer" style={{ width: '100%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '96%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '92%', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '65%', height: '16px', borderRadius: '4px' }} />

              {/* Genre tags skeleton */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                <div className="skeleton-shimmer" style={{ width: '80px', height: '28px', borderRadius: '999px' }} />
                <div className="skeleton-shimmer" style={{ width: '90px', height: '28px', borderRadius: '999px' }} />
                <div className="skeleton-shimmer" style={{ width: '75px', height: '28px', borderRadius: '999px' }} />
              </div>
            </div>

            {/* Episode Selector Skeleton */}
            <div
              className="episode-selector-card"
              style={{
                background: '#121212',
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              }}
            >
              {/* Header Selector */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <div className="skeleton-shimmer" style={{ width: '180px', height: '22px', borderRadius: '6px' }} />
                <div className="skeleton-shimmer" style={{ width: '120px', height: '26px', borderRadius: '6px' }} />
              </div>

              {/* 24 Episode Buttons */}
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

          {/* Right Sidebar: Related Movies Skeleton */}
          <div>
            <div className="skeleton-shimmer" style={{ width: '180px', height: '20px', borderRadius: '4px', marginBottom: '14px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    gap: '10px',
                    padding: '8px',
                    borderRadius: '10px',
                    background: '#121212',
                    alignItems: 'center',
                  }}
                >
                  <div className="skeleton-shimmer" style={{ width: '48px', height: '64px', borderRadius: '6px', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="skeleton-shimmer" style={{ width: '85%', height: '14px', borderRadius: '4px' }} />
                    <div className="skeleton-shimmer" style={{ width: '50%', height: '12px', borderRadius: '4px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
