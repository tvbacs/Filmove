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
import { formatViewsShort } from '@/utils/format';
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
          minHeight: '430px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: '0px',
          paddingBottom: '0px',
          overflow: 'hidden',
        }}
      >
        {/* Backdrop Image Layer with Direct Blur & Opacity */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundImage: `url(${movie.backdropUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center center',
            filter: 'blur(20px)',
            opacity: 0.35,
            transform: 'scale(1.08)',
            zIndex: 0,
          }}
        />

        <div className="container movie-detail-hero-container" style={{ position: 'relative', zIndex: 2, width: '100%', paddingTop: '64px', paddingBottom: '64px' }}>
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

              {/* Badge Lượt Xem ở góc trên bên phải của card poster */}
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                zIndex: 3,
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  background: 'rgba(0, 0, 0, 0.75)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  fontSize: '11px',
                  fontWeight: 800,
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
                }}>
                  <Eye size={12} color="#38bdf8" />
                  <span>{movie.views > 0 ? formatViewsShort(movie.views) : '350+'}</span>
                </span>
              </div>
              <SaveMoviePosterButton movieId={movie.id} />
            </div>

            {/* Structured Detail Table Block */}
            <div className="movie-detail-info-block" style={{
              flex: 1,
              maxWidth: '620px',
              minWidth: '320px',
              background: 'rgb(255 255 255 / .1019607843)',
              backdropFilter: 'blur(24px) saturate(160%)',
              WebkitBackdropFilter: 'blur(24px) saturate(160%)',
              border: 'none',
              borderRadius: 'var(--radius-card, 14px)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: 'none',
            }}>
              {/* Row 1: Tên Phim */}
              <div className="movie-detail-info-row" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <span className="movie-detail-info-label" style={{ width: '120px', color: '#ffffff', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                  Tên Phim
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h1 style={{
                    margin: 0,
                    fontSize: 'clamp(16px, 1.4vw, 18.5px)',
                    fontWeight: 800,
                    color: '#f59e0b',
                    letterSpacing: '-0.2px',
                    lineHeight: 1.3,
                    fontFamily: 'var(--font-main)',
                  }}>
                    {movie.title}
                  </h1>
                </div>
              </div>

              {/* Row 2: Tên Khác / Tên Gốc (Nếu có) */}
              {movie.originalTitle && (
                <div className="movie-detail-info-row" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                  <span className="movie-detail-info-label" style={{ width: '120px', color: '#ffffff', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                    Tên Khác
                  </span>
                  <div style={{ flex: 1, minWidth: 0, color: '#ffffff', fontSize: '13.5px', fontWeight: 600 }}>
                    {movie.originalTitle}
                  </div>
                </div>
              )}

              {/* Row 3: Tình Trạng (Chỉ hiển thị Đang Chiếu / Đã Hoàn Thành) */}
              <div className="movie-detail-info-row" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <span className="movie-detail-info-label" style={{ width: '120px', color: '#ffffff', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                  Tình Trạng
                </span>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    color: isOngoing ? '#34d399' : '#f59e0b',
                    fontSize: '13px',
                    fontWeight: 800,
                  }}>
                    {isOngoing ? <Radio size={13} /> : <CheckCircle2 size={13} />}
                    <span>{isOngoing ? 'Đang Chiếu' : 'Đã Hoàn Thành'}</span>
                  </span>
                </div>
              </div>

              {/* Row 4: Lịch Phát Sóng (Chỉ hiển thị lịch chiếu ngắn gọn) */}
              <div className="movie-detail-info-row" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <span className="movie-detail-info-label" style={{ width: '120px', color: '#ffffff', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                  Lịch Chiếu
                </span>
                <div style={{ flex: 1, minWidth: 0, fontSize: '13px' }}>
                  <span style={{ color: '#ffffff', fontWeight: 600 }}>
                    {isOngoing ? scheduleInfo.displaySchedule : 'Đã hoàn tất trọn bộ'}
                  </span>
                </div>
              </div>

              {/* Row 5: Đánh Giá */}
              <div className="movie-detail-info-row" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                <span className="movie-detail-info-label" style={{ width: '120px', color: '#ffffff', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                  Đánh Giá
                </span>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center' }}>
                  <MovieRatingWidget
                    movieSlug={movie.slug}
                    movieTitle={movie.title}
                    initialRating={movie.rating}
                    initialRatingCount={movie.ratingCount}
                  />
                </div>
              </div>

              {/* Row 6: Season / Multi-part Selector (Nếu có từ 2 phần trở lên) */}
              {(() => {
                const seasonsList = getSeasonsForMovie(movie.slug, movie.title) || movie.seasons;
                const hasMultiSeasons = Boolean(seasonsList && seasonsList.length > 1);
                if (!hasMultiSeasons) return null;
                return (
                  <div className="movie-detail-info-row" style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: '100%', overflow: 'hidden', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px' }}>
                    <span className="movie-detail-info-label" style={{ width: '120px', color: '#ffffff', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                      Chọn Phần
                    </span>
                    <div style={{ flex: 1, minWidth: 0, width: '100%', maxWidth: '100%', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                      <SeasonPartSelector 
                        currentSlug={movie.slug} 
                        seasons={seasonsList!} 
                        mode="movie" 
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Row 7: Hàng Nút Xem Phim (Action Buttons) */}
              <div style={{ paddingTop: '2px' }}>
                <MovieDetailActions movie={movie} />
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
            {/* Overview Box với nút Xem thêm / Thu gọn */}
            <MovieOverviewBox overview={movie.overview} genres={movie.genres} />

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
