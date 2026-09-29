import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHotMovies } from '@/data/movies';
import { isSingleMovie, formatMovieDuration } from '@/types/movie';
import { fetchRealMovieDetail, fetchRealMoviesList } from '@/services/movieApi';
import { getSeasonsForMovie } from '@/data/franchises';
import { getMovieScheduleInfo } from '@/data/scheduleData';
import { EpisodeSelector } from '@/components/EpisodeSelector';
import { MovieDetailActions } from '@/components/MovieDetailActions';
import { SaveMoviePosterButton } from '@/components/SaveMoviePosterButton';
import { SeasonPartSelector } from '@/components/SeasonPartSelector';
import { MovieRatingWidget } from '@/components/MovieRatingWidget';
import { MovieOverviewBox } from '@/components/MovieOverviewBox';
import { CommentSection } from '@/components/CommentSection';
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

  // Fetch danh sách liên quan ĐÚNG THEO DANH MỤC CỦA PHIM (Anime -> Anime, HH3D -> HH3D)
  const targetCategory = movie.category === 'hh3d' ? 'hh3d' : 'anime';
  const relatedData = await fetchRealMoviesList(targetCategory, 1, 24).catch(() => ({ movies: [], totalPages: 1, totalItems: 0 }));

  const isOngoing = movie.status === 'ongoing';
  const scheduleInfo = getMovieScheduleInfo(movie.slug, movie.category as 'hh3d' | 'anime', movie.title);

  // Lọc và sắp xếp theo độ tương đồng thể loại, loại bỏ chính phim đang xem
  const currentGenres = movie.genres || [];
  const relatedMovies = (relatedData?.movies || [])
    .filter((m) => m.slug !== movie.slug && m.id !== movie.id && (m.category === movie.category || !movie.category))
    .map((m) => {
      const matchScore = (m.genres || []).filter((g) => currentGenres.includes(g)).length;
      return { movie: m, matchScore };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .map((item) => item.movie)
    .slice(0, 6);

  // Nhận diện chất lượng thực tế của phim (Không hiển thị cứng 4K nếu phim không có)
  const has4K = movie.episodes?.some((ep) => 
    ep.sources?.some((s) => s.quality?.toUpperCase().includes('4K') || s.serverName?.toUpperCase().includes('4K'))
  );
  const qualityBadgeText = has4K ? '4K Ultra HD' : 'Full HD 1080p';

  // Kích thước poster chuẩn tỉ lệ 2:3
  const posterWidth = '230px';
  const posterHeight = '326px';

  return (
    <div style={{ width: '100%', maxWidth: '100vw', overflowX: 'hidden' }}>
      {/* Hero Backdrop Banner */}
      <section
        className="movie-detail-hero-section"
        style={{
          position: 'relative',
          minHeight: '520px',
          width: '100%',
          display: 'flex',
          alignItems: 'flex-start',
          paddingTop: '0px',
          paddingBottom: '48px',
          backgroundImage: `url(${movie.backdropUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
        }}
      >
        {/* Gradients */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `
            linear-gradient(to right, rgba(5, 5, 5, 0.97) 0%, rgba(5, 5, 5, 0.78) 50%, rgba(5, 5, 5, 0.35) 100%),
            linear-gradient(to top, rgba(5, 5, 5, 1) 0%, rgba(5, 5, 5, 0.65) 45%, rgba(5, 5, 5, 0.2) 100%)
          `,
          zIndex: 1,
        }} />

        <div className="container movie-detail-hero-container" style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: '1200px', margin: '0 auto', paddingTop: '100px', paddingBottom: '28px' }}>
          <div className="movie-detail-hero-row" style={{
            display: 'flex',
            width: '100%',
            gap: '28px',
            alignItems: 'flex-start',
            justifyContent: 'center',
            flexWrap: 'nowrap',
          }}>
            {/* Poster Card */}
            <div className="movie-detail-poster-card" style={{
              width: posterWidth,
              height: posterHeight,
              borderRadius: 'var(--radius-card, 12px)',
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
              <SaveMoviePosterButton movieId={movie.id} />
            </div>

            {/* Info Block - Liền mạch, tự nhiên và không bị khoảng trống hổng */}
            <div className="movie-detail-info-block" style={{
              flex: 1,
              minWidth: '280px',
              paddingBottom: '4px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                {/* Category Badge - Hiển thị trên Mobile khi ẩn card poster */}
                <span className={`mobile-category-badge ${movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}`} style={{ display: 'none' }}>
                  {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                </span>

                <span style={{
                  padding: '4px 10px',
                  borderRadius: '4px',
                  background: 'rgba(52, 211, 153, 0.15)',
                  color: '#34d399',
                  fontSize: '12px',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  {isOngoing ? <Radio size={12} /> : <CheckCircle2 size={12} />}
                  {isOngoing ? `Đang Chiếu: Tập ${movie.currentEpisode}/${movie.totalEpisodes}` : (isSingleMovie(movie) ? 'Phim Lẻ (Full Movie)' : `Trọn Bộ ${movie.totalEpisodes} Tập`)}
                </span>

                <span style={{
                  padding: '4px 10px',
                  borderRadius: '4px',
                  background: has4K ? 'var(--primary-subtle, rgba(6, 128, 255, 0.15))' : 'rgba(255, 255, 255, 0.08)',
                  color: has4K ? 'var(--primary, #0680FF)' : '#cbd5e1',
                  fontSize: '12px',
                  fontWeight: 800,
                  border: 'none',
                }}>
                  {qualityBadgeText}
                </span>
              </div>

              <h1 style={{
                fontSize: 'clamp(18px, 2.2vw, 24px)',
                fontWeight: 900,
                color: '#ffffff',
                marginBottom: '6px',
                lineHeight: 1.3,
                letterSpacing: '-0.3px',
                fontFamily: 'var(--font-main)',
              }}>
                {movie.title}
              </h1>

              {/* Tên Phụ / Tên Gốc */}
              {movie.originalTitle && (
                <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500, marginBottom: '14px', lineHeight: 1.4 }}>
                  {movie.originalTitle}
                </div>
              )}

              {/* ROW RIÊNG: ĐÁNH GIÁ TỪ 0 ĐẾN 5 SAO */}
              <MovieRatingWidget
                movieSlug={movie.slug}
                movieTitle={movie.title}
                initialRating={movie.rating}
                initialRatingCount={movie.ratingCount}
              />

              {/* Nội dung tóm tắt phim: Nằm gọn gàng trong cột giữa, không tiêu đề */}
              <MovieOverviewBox
                overview={movie.overview}
                genres={movie.genres}
                variant="inline"
                hideTitle={true}
              />

              {/* Action Buttons */}
              <div style={{ marginTop: '14px' }}>
                <MovieDetailActions movie={movie} />
              </div>
            </div>

            {/* Right: Khối Thông Tin Chi Tiết */}
            <div className="movie-detail-metadata-card" style={{
              width: '300px',
              flexShrink: 0,
              background: 'rgb(255 255 255 / .1019607843)',
              border: 'none',
              borderRadius: 'var(--radius-card, 12px)',
              padding: '22px 20px',
              fontSize: '13px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              backdropFilter: 'blur(100px)',
              WebkitBackdropFilter: 'blur(100px)',
              boxShadow: 'none',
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
                <Tv size={16} color="#ffffff" />
                <span>Thông Tin Chi Tiết</span>
              </h4>

              {/* Tình Trạng (Đang Chiếu / Đã Hoàn Thành) */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#cbd5e1' }}>Tình trạng</span>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: isOngoing ? '#34d399' : '#10b981',
                  fontWeight: 800,
                }}>
                  {isOngoing ? <Radio size={12} /> : <CheckCircle2 size={12} />}
                  <span>{isOngoing ? 'Đang Chiếu' : 'Đã Hoàn Thành'}</span>
                </span>
              </div>

              {/* Năm Phát Hành */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#cbd5e1' }}>Năm phát hành</span>
                <span style={{ color: '#fff', fontWeight: 800 }}>{movie.releaseYear || 2024}</span>
              </div>

              {/* Quốc Gia */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#cbd5e1' }}>Quốc gia</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>{movie.category === 'hh3d' ? 'Trung Quốc' : 'Nhật Bản'}</span>
              </div>

              {/* Tiến Độ Tập */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#cbd5e1' }}>Tiến độ phát sóng</span>
                <span style={{ color: '#fff', fontWeight: 700 }}>
                  {isOngoing ? `Tập ${movie.currentEpisode} / ${movie.totalEpisodes} Tập` : (isSingleMovie(movie) ? 'Phim Lẻ (Full Movie)' : `Trọn Bộ ${movie.totalEpisodes} Tập`)}
                </span>
              </div>

              {/* Lịch Chiếu Phim Hàng Tuần */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#cbd5e1' }}>Lịch chiếu</span>
                <span style={{ color: isOngoing ? 'var(--primary, #0680FF)' : '#cbd5e1', fontWeight: 700, textAlign: 'right' }}>
                  {isOngoing ? scheduleInfo.displaySchedule : 'Đã hoàn tất trọn bộ'}
                </span>
              </div>

              {/* Studio Sản Xuất */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '9px' }}>
                <span style={{ color: '#cbd5e1' }}>Studio Sản Xuất</span>
                <span style={{ color: '#fff', fontWeight: 600, textAlign: 'right', maxWidth: '160px' }}>
                  {movie.studio && !movie.studio.includes('Đang cập nhật') ? movie.studio : (scheduleInfo.studio || 'Đang cập nhật')}
                </span>
              </div>

              {/* Tổng Lượt Xem */}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#cbd5e1' }}>Tổng lượt xem</span>
                <span style={{ color: 'var(--primary, #0680FF)', fontWeight: 800 }}>
                  {movie.views > 0 ? `${movie.views.toLocaleString()} lượt` : 'Đang cập nhật'}
                </span>
              </div>
            </div>
          </div>

          {/* Full-width Season / Part Selector Row */}
          {(() => {
            const seasonsList = getSeasonsForMovie(movie.slug, movie.title) || movie.seasons;
            const hasMultiSeasons = Boolean(seasonsList && seasonsList.length > 1);
            if (!hasMultiSeasons) return null;

            return (
              <div style={{
                width: '100%',
                marginTop: '24px',
                paddingTop: '18px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              }}>
                <div style={{
                  fontSize: '13px',
                  fontWeight: 800,
                  color: '#ffffff',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                }}>
                  <Tv size={15} color="#ffffff" />
                  <span>Danh Sách Các Phần</span>
                </div>
                <SeasonPartSelector
                  currentSlug={movie.slug}
                  seasons={seasonsList!}
                  mode="movie"
                />
              </div>
            );
          })()}
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="container" style={{ marginTop: '36px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 320px',
          gap: '32px',
        }} className="detail-layout">
          
          {/* Left: Episode Selector & Comments */}
          <div>
            {/* Episode Grid */}
            <EpisodeSelector
              movieSlug={movie.slug}
              episodes={movie.episodes}
              currentEpisodeNumber={movie.currentEpisode}
              category={movie.category}
            />

            {/* Khối Đàm Đạo & Bình Luận Cho Toàn Bộ Phim */}
            <div style={{ marginTop: '28px' }}>
              <CommentSection
                movieSlug={movie.slug}
                episodeNumber={0}
                isWholeMovie={true}
              />
            </div>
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
                      border: 'none',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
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
                          <span style={{ color: 'var(--star-yellow, #f59e0b)' }}>★ {rel.rating}</span>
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
