import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHotMovies } from '@/data/movies';
import { fetchRealMovieDetail, fetchRealMoviesList } from '@/services/movieApi';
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
      <section style={{
        position: 'relative',
        minHeight: '480px',
        width: '100%',
        display: 'flex',
        alignItems: 'flex-end',
        paddingTop: '80px',
        paddingBottom: '44px',
        backgroundImage: `url(${movie.backdropUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 30%',
      }}>
        {/* Gradients */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `
            linear-gradient(to right, rgba(5, 5, 5, 0.88) 0%, rgba(5, 5, 5, 0.55) 45%, rgba(5, 5, 5, 0.15) 100%),
            linear-gradient(to top, rgba(5, 5, 5, 0.92) 0%, rgba(5, 5, 5, 0.45) 40%, transparent 100%),
            linear-gradient(to bottom, rgba(5, 5, 5, 0.4) 0%, transparent 25%)
          `,
          zIndex: 1,
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 2, width: '100%' }}>
          <div style={{
            display: 'flex',
            gap: '32px',
            alignItems: 'stretch',
            flexWrap: 'wrap',
          }}>
            {/* Poster Card */}
            <div style={{
              width: '210px',
              minHeight: '260px',
              maxHeight: '340px',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              flexShrink: 0,
              position: 'relative',
              backgroundColor: '#0c0c0c',
              alignSelf: 'stretch',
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
              <div style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
              }}>
                <span className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}>
                  {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                </span>
              </div>
            </div>

            {/* Info Block */}
            <div style={{ flex: 1, minWidth: '280px', paddingBottom: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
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

                {movie.releaseSchedule && isOngoing && (
                  <>
                    <span style={{ color: 'var(--text-muted)' }}>•</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#34d399' }}>
                      <Calendar size={15} />
                      <span>Phát sóng {movie.releaseSchedule.dayName} lúc {movie.releaseSchedule.time}</span>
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
              <SeasonPartSelector currentSlug={movie.slug} seasons={movie.seasons} mode="movie" />

              {/* Action Buttons */}
              <MovieDetailActions movie={movie} />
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

          {/* Right Sidebar: Studio, Stats, Related Movies */}
          <div>
            {/* Metadata Box */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '22px',
              marginBottom: '24px',
              fontSize: '13px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}>
              <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Tv size={16} color="#f59e0b" />
                <span>Thông Tin Chi Tiết</span>
              </h4>

              {/* Tình Trạng (Đang Chiếu / Đã Hoàn Thành) */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tình trạng</span>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Năm phát hành</span>
                <span style={{ color: '#fff', fontWeight: 800 }}>{movie.releaseYear || 2024}</span>
              </div>

              {/* Quốc Gia */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Quốc gia</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>{movie.category === 'hh3d' ? 'Trung Quốc' : 'Nhật Bản'}</span>
              </div>

              {/* Tiến Độ Tập */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tiến độ phát sóng</span>
                <span style={{ color: '#fff', fontWeight: 700 }}>
                  {isOngoing ? `Tập ${movie.currentEpisode} / ${movie.totalEpisodes} Tập` : `Trọn Bộ ${movie.totalEpisodes} Tập`}
                </span>
              </div>

              {/* Lịch chiếu nếu đang chiếu */}
              {isOngoing && movie.releaseSchedule && (
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Lịch tập mới</span>
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                    {movie.releaseSchedule.dayName} ({movie.releaseSchedule.time})
                  </span>
                </div>
              )}

              {/* Studio Sản Xuất */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Studio Sản Xuất</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>{movie.studio || 'Đang cập nhật'}</span>
              </div>

              {/* Thời lượng */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Thời lượng</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>{movie.durationPerEp || '22 phút/tập'}</span>
              </div>

              {/* Tổng Lượt Xem */}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tổng lượt xem</span>
                <span style={{ color: '#f59e0b', fontWeight: 800 }}>{movie.views.toLocaleString()} lượt</span>
              </div>
            </div>

            {/* Related Movies */}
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
