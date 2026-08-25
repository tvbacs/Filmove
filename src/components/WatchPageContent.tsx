'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { Movie, Episode, isSingleMovie } from '@/types/movie';
import { VideoPlayer } from '@/components/VideoPlayer';
import { EpisodeSelector } from '@/components/EpisodeSelector';
import { CommentSection } from '@/components/CommentSection';
import { SeasonPartSelector } from '@/components/SeasonPartSelector';
import { WatchMovieInfoCard } from '@/components/WatchMovieInfoCard';
import { getSeasonsForMovie } from '@/data/franchises';

interface WatchPageContentProps {
  movie: Movie;
  currentEp: Episode;
  episodeNumber: number;
  prevEpisode?: Episode;
  nextEpisode?: Episode;
}

export const WatchPageContent: React.FC<WatchPageContentProps> = ({
  movie,
  currentEp: initialCurrentEp,
  episodeNumber: initialEpisodeNumber,
}) => {
  const [currentEpisodeNumber, setCurrentEpisodeNumber] = useState<number>(initialEpisodeNumber);
  const [autoPlayNewEpisode, setAutoPlayNewEpisode] = useState<boolean>(false);
  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);

  // Đồng bộ lại khi initial prop thay đổi từ router ngoài
  useEffect(() => {
    setCurrentEpisodeNumber(initialEpisodeNumber);
  }, [initialEpisodeNumber]);

  // Trích xuất tập phim hiện tại từ danh sách tập của movie
  const currentEp = useMemo(() => {
    return (
      movie.episodes?.find((e) => e.episodeNumber === currentEpisodeNumber) ||
      movie.episodes?.[0] ||
      initialCurrentEp
    );
  }, [movie.episodes, currentEpisodeNumber, initialCurrentEp]);

  const currentIndex = useMemo(() => {
    return movie.episodes?.findIndex((e) => e.episodeNumber === (currentEp?.episodeNumber ?? currentEpisodeNumber)) ?? -1;
  }, [movie.episodes, currentEp, currentEpisodeNumber]);

  const prevEpisode = currentIndex > 0 && movie.episodes ? movie.episodes[currentIndex - 1] : undefined;
  const nextEpisode = currentIndex >= 0 && movie.episodes && currentIndex < movie.episodes.length - 1 ? movie.episodes[currentIndex + 1] : undefined;

  // Chuyển tập TỨC THÌ không reload trang, cập nhật URL mượt mà
  const handleSelectEpisode = useCallback((newEpNumber: number, shouldAutoPlay = true) => {
    if (newEpNumber === currentEpisodeNumber) return;
    setCurrentEpisodeNumber(newEpNumber);
    setAutoPlayNewEpisode(shouldAutoPlay);

    if (typeof window !== 'undefined') {
      const search = window.location.search || '';
      const newUrl = `/watch/${movie.slug}/tap-${newEpNumber}${search}`;
      window.history.pushState({ episodeNumber: newEpNumber }, '', newUrl);
      const isMovie = isSingleMovie(movie);
      document.title = isMovie
        ? `${movie.title} - Bản Full HD | FILMOVE`
        : `${movie.title} - Tập ${newEpNumber} | FILMOVE`;
    }
  }, [currentEpisodeNumber, movie]);

  // Lắng nghe nút Back / Forward trên trình duyệt
  useEffect(() => {
    const handlePopState = () => {
      if (typeof window !== 'undefined') {
        const match = window.location.pathname.match(/\/tap-([\d.]+)/);
        if (match && match[1]) {
          const ep = parseFloat(match[1]);
          if (ep && !isNaN(ep) && ep !== currentEpisodeNumber) {
            setCurrentEpisodeNumber(ep);
            setAutoPlayNewEpisode(true);
          }
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentEpisodeNumber]);

  const movieHasTM = Boolean(
    movie.hasThuyetMinh || 
    movie.hasLongTieng || 
    movie.episodes?.some((e) => e.hasThuyetMinh || e.hasLongTieng || e.sources?.some(s => s.audioMode === 'thuyet-minh' || s.audioMode === 'long-tieng'))
  );
  const epHasTM = Boolean(
    currentEp?.hasThuyetMinh || 
    currentEp?.hasLongTieng || 
    currentEp?.sources?.some(s => s.audioMode === 'thuyet-minh' || s.audioMode === 'long-tieng')
  );

  const [audioMode, setAudioMode] = useState<'thuyet-minh' | 'vietsub'>(() => {
    if (typeof window !== 'undefined') {
      const urlMode = new URLSearchParams(window.location.search).get('mode');
      if (urlMode === 'vietsub') return 'vietsub';
      if (urlMode === 'thuyet-minh' && epHasTM) return 'thuyet-minh';

      const saved = localStorage.getItem('filmove_audio_mode');
      if (saved === 'thuyet-minh' && epHasTM) return 'thuyet-minh';
      if (saved === 'vietsub') return 'vietsub';
    }
    return 'vietsub';
  });

  const handleAudioModeChange = (mode: 'thuyet-minh' | 'vietsub') => {
    setAudioMode(mode);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('filmove_audio_mode', mode);
      } catch (e) {}
    }
  };

  // Đồng bộ lại audioMode khi thay đổi search params hoặc chuyển tập
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlMode = new URLSearchParams(window.location.search).get('mode');
      if (urlMode === 'vietsub') {
        setAudioMode('vietsub');
        return;
      }
      if (urlMode === 'thuyet-minh' && epHasTM) {
        setAudioMode('thuyet-minh');
        return;
      }
    }
    if (audioMode === 'thuyet-minh' && !epHasTM) {
      setAudioMode('vietsub');
    }
  }, [epHasTM, currentEp]);

  const effectiveAudioMode = (audioMode === 'thuyet-minh' && epHasTM) ? 'thuyet-minh' : 'vietsub';

  // Lấy danh sách nguồn phát khớp chính xác với chế độ Thuyết Minh / Vietsub đang chọn
  const activeSources = useMemo(() => {
    if (!currentEp || !currentEp.sources || currentEp.sources.length === 0) return [];
    if (effectiveAudioMode === 'thuyet-minh') {
      const matched = currentEp.sources.filter((s) => s.audioMode === 'thuyet-minh' || s.audioMode === 'long-tieng');
      if (matched.length > 0) return matched;
    } else {
      const matched = currentEp.sources.filter((s) => s.audioMode === 'vietsub' || !s.audioMode);
      if (matched.length > 0) return matched;
    }
    return currentEp.sources;
  }, [currentEp, effectiveAudioMode]);

  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '60px' }}>
      {/* Breadcrumbs Navigation */}
      <nav aria-label="Breadcrumb" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '13px',
        lineHeight: 1,
        color: 'var(--text-muted)',
        marginBottom: '16px',
        flexWrap: 'wrap',
      }}>
        <Link href="/" style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', lineHeight: 1, textDecoration: 'none' }}>
          Trang Chủ
        </Link>
        <span style={{ color: 'rgba(255,255,255,0.25)', display: 'inline-flex', alignItems: 'center', lineHeight: 1, userSelect: 'none', margin: '0 2px' }}>
          /
        </span>
        <Link href={`/movie/${movie.slug}`} style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', lineHeight: 1, textDecoration: 'none' }}>
          {movie.title}
        </Link>
        <span style={{ color: 'rgba(255,255,255,0.25)', display: 'inline-flex', alignItems: 'center', lineHeight: 1, userSelect: 'none', margin: '0 2px' }}>
          /
        </span>
        <span style={{ color: '#f59e0b', fontWeight: 700, display: 'inline-flex', alignItems: 'center', lineHeight: 1 }}>
          {isSingleMovie(movie) ? 'Bản Full (Movie)' : `Tập ${currentEpisodeNumber}`}
        </span>
        {isTheaterMode && (
          <span style={{
            fontSize: '11px',
            fontWeight: 600,
            background: 'rgba(255, 255, 255, 0.07)',
            color: 'rgba(255, 255, 255, 0.45)',
            padding: '3px 8px',
            borderRadius: '4px',
            marginLeft: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            lineHeight: 1,
            border: '1px solid rgba(255, 255, 255, 0.1)',
            letterSpacing: '0.3px',
          }}>
            Chế Độ Rạp Chiếu
          </span>
        )}
      </nav>

      {/* Seasons / Multi-part Selector (Chuyển Mùa / Phần Nhanh) */}
      {(() => {
        const effectiveSeasons = getSeasonsForMovie(movie.slug, movie.title) || movie.seasons;
        if (!effectiveSeasons || effectiveSeasons.length <= 1) return null;
        return (
          <div style={{ marginBottom: '20px' }}>
            <SeasonPartSelector currentSlug={movie.slug} seasons={effectiveSeasons} mode="watch" />
          </div>
        );
      })()}

      {/* KHUNG BỐ CỤC XEM PHIM (Desktop: Player + Episodes bên phải + Comments bên dưới; Mobile: Player -> Episodes -> Comments dưới cùng) */}
      <div className={`watch-layout-grid ${isTheaterMode ? 'is-theater-mode' : ''}`}>
        {/* 1. Khu Vực Video Player */}
        <div className="watch-player-area">
          <VideoPlayer
            key={`${movie.slug}-${currentEp.episodeNumber}-${effectiveAudioMode}`}
            movieSlug={movie.slug}
            movieTitle={movie.title}
            posterUrl={movie.posterUrl}
            backdropUrl={movie.backdropUrl || currentEp.thumbnailUrl || movie.posterUrl}
            episode={currentEp}
            sources={activeSources}
            prevEpisode={prevEpisode}
            nextEpisode={nextEpisode}
            hasNextEpisode={!!nextEpisode}
            isTheaterMode={isTheaterMode}
            onToggleTheaterMode={() => setIsTheaterMode((prev) => !prev)}
            onSelectEpisode={handleSelectEpisode}
            autoPlay={autoPlayNewEpisode}
          />
        </div>

        {/* 2. Khu Vực Cột Phải: Chọn Tập & Thông Tin Phim */}
        <div className="watch-episodes-area">
          <div className="episode-sticky" style={{ position: 'sticky', top: '80px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <EpisodeSelector
              movieSlug={movie.slug}
              episodes={movie.episodes}
              currentEpisodeNumber={currentEpisodeNumber}
              category={movie.category}
              hasThuyetMinh={movieHasTM}
              hasVietsub={movie.hasVietsub}
              activeMode={audioMode}
              onModeChange={handleAudioModeChange}
              onSelectEpisode={handleSelectEpisode}
            />

            {/* Khối Thông Tin Phim */}
            <WatchMovieInfoCard movie={movie} />
          </div>
        </div>

        {/* 3. Khu Vực Bình Luận (Nằm dưới Player trên Desktop, dưới cùng trên Mobile) */}
        <div className="watch-comments-area">
          <CommentSection
            movieSlug={movie.slug}
            episodeNumber={currentEpisodeNumber}
          />
        </div>
      </div>
    </div>
  );
};
