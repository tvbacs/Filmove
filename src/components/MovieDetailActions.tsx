'use client';

import React from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Movie, isSingleMovie } from '@/types/movie';
import { Play, Bookmark } from 'lucide-react';

interface MovieDetailActionsProps {
  movie: Movie;
}

export const MovieDetailActions: React.FC<MovieDetailActionsProps> = ({ movie }) => {
  const { showToast } = useUser();

  const isMovie = isSingleMovie(movie);

  // Tìm danh sách tập có Thuyết Minh / Lồng Tiếng
  const tmEpisodes = (movie.episodes || []).filter((ep) =>
    ep.hasThuyetMinh ||
    ep.hasLongTieng ||
    ep.sources?.some((s) => s.audioMode === 'thuyet-minh' || s.audioMode === 'long-tieng')
  );

  const hasTM = Boolean(movie.hasThuyetMinh || movie.hasLongTieng || tmEpisodes.length > 0);
  const latestTMEpNumber = tmEpisodes.length > 0 
    ? tmEpisodes[tmEpisodes.length - 1].episodeNumber 
    : (movie.currentEpisode || 1);

  const latestVSEpNumber = movie.currentEpisode || 1;

  const vsLabel = isMovie ? 'Vietsub: Bản Full' : `Vietsub: Tập ${latestVSEpNumber}`;
  const tmLabel = isMovie ? 'Thuyết Minh: Bản Full' : `Thuyết Minh: Tập ${latestTMEpNumber}`;

  return (
    <div className="movie-detail-actions-container" style={{
      display: 'flex',
      gap: '12px',
      alignItems: 'center',
      flexWrap: 'wrap',
      width: 'fit-content',
      maxWidth: '100%',
    }}>
      {/* Nút 1: Xem Vietsub tập mới nhất / Bản Full */}
      <Link
        href={`/watch/${movie.slug}/tap-${latestVSEpNumber}?mode=vietsub`}
        onClick={() => {
          try { localStorage.setItem('filmove_audio_mode', 'vietsub'); } catch (e) {}
        }}
        className="movie-action-play-btn"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          padding: '10px 18px',
          borderRadius: '8px',
          fontSize: '13.5px',
          fontWeight: 800,
          color: '#ffffff',
          background: 'var(--primary, #0680FF)',
          boxShadow: '0 0 16px var(--primary-glow, rgba(6, 128, 255, 0.4))',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          textDecoration: 'none',
          transition: 'transform 0.15s, box-shadow 0.15s',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 0 24px var(--primary-glow, rgba(6, 128, 255, 0.65))';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 0 16px var(--primary-glow, rgba(6, 128, 255, 0.4))';
        }}
      >
        <Play size={14} fill="#ffffff" color="#ffffff" style={{ flexShrink: 0 }} />
        <span>{vsLabel}</span>
      </Link>

      {/* Nút 2: Xem Thuyết Minh tập mới nhất / Bản Full HOẶC Trạng thái Chưa có TM */}
      {hasTM ? (
        <Link
          href={`/watch/${movie.slug}/tap-${latestTMEpNumber}?mode=thuyet-minh`}
          onClick={() => {
            try { localStorage.setItem('filmove_audio_mode', 'thuyet-minh'); } catch (e) {}
          }}
          className="movie-action-play-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '11px 16px',
            borderRadius: '8px',
            fontSize: '13.5px',
            fontWeight: 800,
            color: '#ffffff',
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            textDecoration: 'none',
            transition: 'transform 0.15s, background 0.15s, color 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)';
            e.currentTarget.style.color = 'var(--primary, #0680FF)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            e.currentTarget.style.color = '#ffffff';
          }}
        >
          <Play size={14} fill="#ffffff" color="#ffffff" style={{ flexShrink: 0 }} />
          <span>{tmLabel}</span>
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => {
            if (showToast) showToast(`Phim "${movie.title}" hiện chưa có bản Thuyết Minh`);
          }}
          className="movie-action-play-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '11px 16px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 600,
            color: '#64748b',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            cursor: 'not-allowed',
            whiteSpace: 'nowrap',
            userSelect: 'none',
          }}
          title="Phim hiện chưa có bản Thuyết Minh"
        >
          <Play size={13} color="#64748b" style={{ flexShrink: 0, opacity: 0.5 }} />
          <span>Chưa có Thuyết Minh</span>
        </button>
      )}
    </div>
  );
};
