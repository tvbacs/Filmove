'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Movie, Episode } from '@/types/movie';
import { VideoPlayer } from '@/components/VideoPlayer';
import { EpisodeSelector } from '@/components/EpisodeSelector';
import { CommentSection } from '@/components/CommentSection';
import { SeasonPartSelector } from '@/components/SeasonPartSelector';

interface WatchPageContentProps {
  movie: Movie;
  currentEp: Episode;
  episodeNumber: number;
  nextEpisode?: Episode;
}

export const WatchPageContent: React.FC<WatchPageContentProps> = ({
  movie,
  currentEp,
  episodeNumber,
  nextEpisode,
}) => {
  const [isTheaterMode, setIsTheaterMode] = useState(false);

  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '60px' }}>
      {/* Breadcrumbs Navigation */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '13px',
        color: 'var(--text-muted)',
        marginBottom: '14px',
        flexWrap: 'wrap',
      }}>
        <Link href="/" style={{ color: 'var(--text-secondary)' }}>Trang Chủ</Link>
        <span>/</span>
        <Link href={`/movie/${movie.slug}`} style={{ color: 'var(--text-secondary)' }}>{movie.title}</Link>
        <span>/</span>
        <span style={{ color: '#f59e0b', fontWeight: 700 }}>Tập {episodeNumber}</span>
        {isTheaterMode && (
          <span style={{
            fontSize: '11px',
            fontWeight: 800,
            background: 'rgba(245, 158, 11, 0.15)',
            color: '#f59e0b',
            padding: '2px 8px',
            borderRadius: '4px',
            marginLeft: '6px',
          }}>
            Chế Độ Rạp Chiếu
          </span>
        )}
      </div>

      {/* Seasons / Multi-part Selector (Chuyển Mùa / Phần Nhanh) */}
      {movie.seasons && movie.seasons.length > 1 && (
        <div style={{ marginBottom: '20px' }}>
          <SeasonPartSelector currentSlug={movie.slug} seasons={movie.seasons} mode="watch" />
        </div>
      )}

      {/* 1. KHI BẬT CHẾ ĐỘ MỞ RỘNG RẠP CHIẾU (THEATER MODE) */}
      {isTheaterMode ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* Top Row: Full-width Expanded Video Player Engine */}
          <div style={{ width: '100%' }}>
            <VideoPlayer
              movieSlug={movie.slug}
              movieTitle={movie.title}
              posterUrl={movie.posterUrl}
              episode={currentEp}
              hasNextEpisode={!!nextEpisode}
              isTheaterMode={isTheaterMode}
              onToggleTheaterMode={() => setIsTheaterMode(false)}
            />
          </div>

          {/* Bottom Row: Comments on Left (60%) + Episode Selector on Right (40%) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 380px',
            gap: '28px',
          }} className="watch-layout">
            <div>
              <CommentSection
                movieSlug={movie.slug}
                episodeNumber={episodeNumber}
              />
            </div>
            <div>
              <div className="episode-sticky" style={{ position: 'sticky', top: '90px' }}>
                <EpisodeSelector
                  movieSlug={movie.slug}
                  episodes={movie.episodes}
                  currentEpisodeNumber={episodeNumber}
                  category={movie.category}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 2. CHẾ ĐỘ TIÊU CHUẨN (NORMAL 2-COLUMN LAYOUT) */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 360px',
          gap: '28px',
        }} className="watch-layout">
          {/* Left Column: Player & Comments */}
          <div>
            <VideoPlayer
              movieSlug={movie.slug}
              movieTitle={movie.title}
              posterUrl={movie.posterUrl}
              episode={currentEp}
              hasNextEpisode={!!nextEpisode}
              isTheaterMode={isTheaterMode}
              onToggleTheaterMode={() => setIsTheaterMode(true)}
            />

            <div style={{ marginBottom: '28px' }} />

            <CommentSection
              movieSlug={movie.slug}
              episodeNumber={episodeNumber}
            />
          </div>

          {/* Right Column: Episode Selector */}
          <div>
            <div className="episode-sticky" style={{ position: 'sticky', top: '90px' }}>
              <EpisodeSelector
                movieSlug={movie.slug}
                episodes={movie.episodes}
                currentEpisodeNumber={episodeNumber}
                category={movie.category}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
