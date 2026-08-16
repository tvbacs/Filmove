import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHotMovies } from '@/data/movies';
import { fetchRealMovieDetail, fetchRealMoviesList } from '@/services/movieApi';
import { getSeasonsForMovie } from '@/data/franchises';
import { getMovieScheduleInfo } from '@/data/scheduleData';
import { EpisodeSelector } from '@/components/EpisodeSelector';
import { MovieDetailActions } from '@/components/MovieDetailActions';
import { SeasonPartSelector } from '@/components/SeasonPartSelector';
import { MovieRatingWidget } from '@/components/MovieRatingWidget';
import { formatViews } from '@/utils/format';
import { 
  Play, 
  Star, 
  Clock, 
  Calendar, 
  Info,
  CheckCircle2,
  Radio,
  Eye,
  Tv
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const movie = await fetchRealMovieDetail(slug);

  if (!movie) {
    notFound();
  }

  const isOngoing = movie.status === 'ongoing';
  const scheduleInfo = getMovieScheduleInfo(movie.slug, movie.category as 'hh3d' | 'anime', movie.title);

  // Fetch phim cùng thể loại từ API thật
  const relatedData = await fetchRealMoviesList(movie.category as 'hh3d' | 'anime', 1, 12);
  const relatedMovies = relatedData.movies.filter((m) => m.slug !== movie.slug).slice(0, 6);

  // Nhận diện chất lượng thực tế của phim (Không hiển thị cứng 4K nếu phim không có)
  const has4K = movie.episodes?.some((ep) => 
    ep.sources?.some((s) => s.quality?.toUpperCase().includes('4K') || s.serverName?.toUpperCase().includes('4K'))
  );
  const qualityBadgeText = has4K ? '4K Ultra HD' : 'Full HD 1080p';

  return (
    <div>
      {/* Hero Backdrop Banner */}
      <section
        className="movie-detail-hero-section"
        style={{
          position: 'relative',
          minHeight: '440px',
          width: '100%',
          display: 'flex',
          alignItems: 'flex-start',
          paddingTop: '96px',
          paddingBottom: '40px',
          backgroundImage: `url(${movie.backdropUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 20%',
        }}
      >
        {/* Gradients */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `
            linear-gradient(to right, rgba(5, 5, 5, 0.92) 0%, rgba(5, 5, 5, 0.65) 45%, rgba(5, 5, 5, 0.2) 100%),
            linear-gradient(to top, rgba(5, 5, 5, 0.95) 0%, rgba(5, 5, 5, 0.5) 45%, transparent 100%),
            linear-gradient(to bottom, rgba(5, 5, 5, 0.5) 0%, transparent 30%)
          `,
          zIndex: 1,
        }} />

        <div className="container movie-detail-hero-container" style={{ position: 'relative', zIndex: 2, width: '100%' }}>
          <div className="movie-detail-hero-row" style={{
            display: 'flex',
            gap: '32px',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
          }}>
            {/* Poster Card (Desktop: 230px x 330px ngang hàng đỉnh với Info Block; Mobile: Ẩn card, hiện trọn vẹn banner) */}
            <div className="movie-detail-poster-card" style={{
              width: '230px',
              height: '330px',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.85), 0 0 20px rgba(0, 0, 0, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              flexShrink: 0,
              position: 'relative',
              backgroundColor: '#0c0c0c',
              alignSelf: 'flex-start',
            }}>
              <img
                src={movie.posterUrl}
                alt={movie.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  display: 'block',
                }}
              />
              {/* Hiệu ứng chuyển màu mượt mà xuống phần thông tin trên mobile */}
              <div className="mobile-poster-fade" style={{
                display: 'none',
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(5, 5, 5, 1) 0%, rgba(5, 5, 5, 0.7) 25%, transparent 70%)',
                pointerEvents: 'none',
              }} />
              <div style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                zIndex: 3,
              }}>
                <span className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}>
                  {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                </span>
              </div>
            </div>

            {/* Info Block */}
            <div className="movie-detail-info-block" style={{ flex: 1, minWidth: '280px', paddingBottom: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                {/* Category Badge - Hiển thị trên Mobile khi ẩn card poster */}
                <span className={`mobile-category-badge ${movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}`} style={{ display: 'none' }}>
                  {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                </span>

                <span style={{
                  padding: '4px 10px',
                  borderRadius: '4px',
                  background: isOngoing ? 'rgba(52, 211, 153, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                  color: isOngoing ? '#34d399' : '#818cf8',
                  fontSize: '12px',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  {isOngoing ? <Radio size={12} /> : <CheckCircle2 size={12} />}
                  {isOngoing ? `Đang Chiếu: Tập ${movie.currentEpisode}/${movie.totalEpisodes}` : `Trọn Bộ ${movie.totalEpisodes} Tập`}
                </span>

                <span style={{
                  padding: '4px 10px',
                  borderRadius: '4px',
                  background: has4K ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255, 255, 255, 0.08)',
                  color: has4K ? '#f59e0b' : '#cbd5e1',
                  fontSize: '12px',
                  fontWeight: 800,
                  border: 'none',
                }}>
                  {qualityBadgeText}
                </span>
              </div>

              <h1 style={{
                fontSize: 'clamp(24px, 3.5vw, 34px)',
                fontWeight: 900,
                color: '#ffffff',
                marginBottom: '6px',
                lineHeight: 1.25,
                letterSpacing: '-0.3px',
                fontFamily: 'var(--font-main)',
              }}>
                {movie.title}
              </h1>

              <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500, marginBottom: '14px', lineHeight: 1.4 }}>
                {movie.originalTitle} • {movie.releaseYear} • {movie.genres.join(' • ')}
              </div>

              {/* Thông Tin Thời Lượng & Lượt Xem */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#f59e0b' }}>
                  <Clock size={15} />
                  <span>{movie.durationPerEp || '22 phút/tập'}</span>
                </div>

                <span style={{ color: 'var(--text-muted)' }}>•</span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#94a3b8' }}>
                  <Eye size={15} />
                  <span>{formatViews(movie.views)}</span>
                </div>

                {isOngoing && (
                  <>
                    <span style={{ color: 'var(--text-muted)' }}>•</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#f59e0b' }}>
                      <Calendar size={15} />
                      <span>Lịch chiếu: <strong>{scheduleInfo.displaySchedule}</strong></span>
                    </div>
                  </>
                )}
              </div>

              {/* ROW RIÊNG: ĐÁNH GIÁ TỪ 0 ĐẾN 5 SAO */}
              <MovieRatingWidget
                movieSlug={movie.slug}
                movieTitle={movie.title}
                initialRating={movie.rating}
                initialRatingCount={movie.ratingCount}
              />

              {/* Season / Multi-part Selector (Dành cho anime / phim nhiều phần) */}
              <SeasonPartSelector 
                currentSlug={movie.slug} 
                seasons={getSeasonsForMovie(movie.slug, movie.title) || movie.seasons} 
                mode="movie" 
              />

              {/* Action Buttons */}
              <MovieDetailActions movie={movie} />
            </div>

            {/* Right: Khối Thông Tin Chi Tiết (Cùng 1 hàng với Poster và Nội Dung) */}
            <div className="movie-detail-metadata-card" style={{
              width: '300px',
              flexShrink: 0,
              background: 'rgba(12, 12, 12, 0.78)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 'var(--radius-lg)',
              padding: '20px',
              fontSize: '13px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              backdropFilter: 'blur(16px)',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7)',
              alignSelf: 'flex-start',
            }}>
              <h4 style={{
                fontSize: '14px',
                fontWeight: 800,
                color: '#fff',
                textTransform: 'uppercase',
                marginBottom: '2px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                letterSpacing: '0.3px',
              }}>
                <Tv size={16} color="#f59e0b" />
                <span>Thông Tin Chi Tiết</span>
              </h4>

              {/* Tình Trạng (Đang Chiếu / Đã Hoàn Thành) */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#94a3b8' }}>Tình trạng</span>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: isOngoing ? '#34d399' : '#f59e0b',
                  fontWeight: 800,
                }}>
                  {isOngoing ? <Radio size={12} /> : <CheckCircle2 size={12} />}
                  <span>{isOngoing ? 'Đang Chiếu' : 'Đã Hoàn Thành'}</span>
                </span>
              </div>

              {/* Năm Phát Hành */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#94a3b8' }}>Năm phát hành</span>
                <span style={{ color: '#fff', fontWeight: 800 }}>{movie.releaseYear || 2024}</span>
              </div>

              {/* Quốc Gia */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#94a3b8' }}>Quốc gia</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>{movie.category === 'hh3d' ? 'Trung Quốc' : 'Nhật Bản'}</span>
              </div>

              {/* Tiến Độ Tập */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#94a3b8' }}>Tiến độ phát sóng</span>
                <span style={{ color: '#fff', fontWeight: 700 }}>
                  {isOngoing ? `Tập ${movie.currentEpisode} / ${movie.totalEpisodes} Tập` : `Trọn Bộ ${movie.totalEpisodes} Tập`}
                </span>
              </div>

              {/* Lịch Chiếu Phim Hàng Tuần */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#94a3b8' }}>Lịch chiếu</span>
                <span style={{ color: isOngoing ? '#f59e0b' : '#cbd5e1', fontWeight: 700, textAlign: 'right' }}>
                  {isOngoing ? scheduleInfo.displaySchedule : 'Đã hoàn tất trọn bộ'}
                </span>
              </div>

              {/* Studio Sản Xuất */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#94a3b8' }}>Studio Sản Xuất</span>
                <span style={{ color: '#fff', fontWeight: 600, textAlign: 'right', maxWidth: '160px' }}>
                  {movie.studio && !movie.studio.includes('Đang cập nhật') ? movie.studio : (scheduleInfo.studio || 'Đang cập nhật')}
                </span>
              </div>

              {/* Thời lượng */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#94a3b8' }}>Thời lượng</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>{movie.durationPerEp || '22 phút/tập'}</span>
              </div>

              {/* Tổng Lượt Xem */}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Tổng lượt xem</span>
                <span style={{ color: '#f59e0b', fontWeight: 800 }}>{movie.views.toLocaleString()} lượt</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="container" style={{ marginTop: '36px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 320px',
          gap: '32px',
        }} className="detail-layout">
          
          {/* Left: Synopsis & Episode Selector */}
          <div>
            {/* Overview Box */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '24px',
              marginBottom: '28px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Info size={18} color="#f59e0b" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', textTransform: 'uppercase' }}>
                  Nội Dung Phim
                </h3>
              </div>
              <p style={{ fontSize: '15px', color: '#cbd5e1', lineHeight: 1.7, marginBottom: '20px' }}>
                {movie.overview}
              </p>

              {/* Genres Tag Cloud (Màu Trắng Tinh Tế) */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {movie.genres.map((g) => (
                  <Link
                    key={g}
                    href={`/filter?genre=${encodeURIComponent(g)}`}
                    className="genre-tag"
                  >
                    #{g}
                  </Link>
                ))}
              </div>
            </div>

            {/* Episode Grid */}
            <EpisodeSelector
              movieSlug={movie.slug}
              episodes={movie.episodes}
              currentEpisodeNumber={movie.currentEpisode}
              category={movie.category}
            />
          </div>

          {/* Right Sidebar: Related Movies */}
          <div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', marginBottom: '14px' }}>
                Đề Xuất Cùng Thể Loại
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {relatedMovies.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/movie/${rel.slug}`}
                    style={{
                      display: 'flex',
                      gap: '10px',
                      padding: '8px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-subtle)',
                      alignItems: 'center',
                      textDecoration: 'none',
                      transition: 'background 0.2s',
                    }}
                  >
                    <div style={{
                      width: '48px',
                      height: '64px',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      flexShrink: 0,
                      backgroundColor: '#111',
                    }}>
                      <img
                        src={rel.posterUrl}
                        alt={rel.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h5 style={{ fontSize: '13px', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '4px' }}>
                        {rel.title}
                      </h5>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span style={{ color: '#34d399', fontWeight: 700 }}>Tập {rel.currentEpisode}</span>
                        {rel.rating > 0 && (
                          <span style={{ color: '#f59e0b' }}>⭐ {rel.rating}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
