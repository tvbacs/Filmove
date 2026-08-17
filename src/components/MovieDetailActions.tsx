'use client';

import React from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { Play, Bookmark } from 'lucide-react';

interface MovieDetailActionsProps {
  movie: Movie;
}

export const MovieDetailActions: React.FC<MovieDetailActionsProps> = ({ movie }) => {
  const { watchlist, toggleWatchlist } = useUser();
  const isBookmarked = watchlist.includes(movie.id);

  // Tìm danh sách tập có Thuyết Minh / Lồng Tiếng
  const tmEpisodes = (movie.episodes || []).filter((ep) =>
    ep.hasThuyetMinh ||
    ep.hasLongTieng ||
    ep.sources?.some((s) => s.audioMode === 'thuyet-minh' || s.audioMode === 'long-tieng')
  );

  const hasTM = Boolean(movie.hasThuyetMinh || movie.hasLongTieng || tmEpisodes.length > 0);
  const latestTMEpNumber = tmEpisodes.length > 0 
    ? tmEpisodes[tmEpisodes.length - 1].episodeNumber 
    : movie.currentEpisode;

  const latestVSEpNumber = movie.currentEpisode;

  return (
    <div className="movie-detail-actions-container">
      {hasTM ? (
        <>
          {/* Nút 1: Xem Vietsub tập mới nhất */}
          <Link
            href={`/watch/${movie.slug}/tap-${latestVSEpNumber}`}
            onClick={() => {
              try { localStorage.setItem('filmove_audio_mode', 'vietsub'); } catch (e) {}
            }}
            className="movie-action-play-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '11px 16px',
              borderRadius: '999px',
              fontSize: '13.5px',
              fontWeight: 800,
              color: '#000000',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              textDecoration: 'none',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 0 26px rgba(245, 158, 11, 0.65)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(245, 158, 11, 0.4)';
            }}
          >
            <Play size={15} fill="#000" style={{ flexShrink: 0 }} />
            <span>Vietsub: Tập {latestVSEpNumber}</span>
          </Link>

          {/* Nút 2: Xem Thuyết Minh tập mới nhất */}
          <Link
            href={`/watch/${movie.slug}/tap-${latestTMEpNumber}`}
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
              borderRadius: '999px',
              fontSize: '13.5px',
              fontWeight: 800,
              color: '#ffffff',
              background: 'rgba(245, 158, 11, 0.16)',
              border: '1.5px solid rgba(245, 158, 11, 0.55)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              textDecoration: 'none',
              transition: 'transform 0.15s, background 0.15s, border-color 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.background = 'rgba(245, 158, 11, 0.28)';
              e.currentTarget.style.borderColor = '#f59e0b';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.background = 'rgba(245, 158, 11, 0.16)';
              e.currentTarget.style.borderColor = 'rgba(245, 158, 11, 0.55)';
            }}
          >
            <Play size={15} fill="#ffffff" style={{ flexShrink: 0 }} />
            <span>Thuyết Minh: Tập {latestTMEpNumber}</span>
          </Link>
        </>
      ) : (
        /* Chỉ có bản Vietsub */
        <Link
          href={`/watch/${movie.slug}/tap-${movie.currentEpisode}`}
          onClick={() => {
            try { localStorage.setItem('filmove_audio_mode', 'vietsub'); } catch (e) {}
          }}
          className="movie-action-play-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px 20px',
            borderRadius: '999px',
            fontSize: '14px',
            fontWeight: 900,
            color: '#000',
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            boxShadow: '0 0 22px rgba(245, 158, 11, 0.45)',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            textDecoration: 'none',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 0 28px rgba(245, 158, 11, 0.65)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 0 22px rgba(245, 158, 11, 0.45)';
          }}
        >
          <Play size={16} fill="#000" style={{ flexShrink: 0 }} />
          <span>Xem Tập {movie.currentEpisode} Mới Nhất</span>
        </Link>
      )}

      {/* Nút Bookmark Thư Viện */}
      <button
        onClick={() => toggleWatchlist(movie.id)}
        className="movie-action-save-btn"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          padding: '11px 18px',
          borderRadius: '999px',
          fontSize: '13.5px',
          fontWeight: 700,
          color: isBookmarked ? '#f59e0b' : '#fff',
          background: isBookmarked ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.08)',
          border: 'none',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          transition: 'all 0.2s',
          boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
        }}
        onMouseEnter={(e) => {
          if (!isBookmarked) {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)';
            e.currentTarget.style.color = '#f59e0b';
          }
        }}
        onMouseLeave={(e) => {
          if (!isBookmarked) {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            e.currentTarget.style.color = '#fff';
          }
        }}
        title={isBookmarked ? 'Xóa khỏi thư viện' : 'Lưu vào thư viện'}
      >
        <Bookmark size={15} fill={isBookmarked ? '#f59e0b' : 'none'} style={{ flexShrink: 0 }} />
        <span>{isBookmarked ? 'Đã Lưu' : 'Lưu'}</span>
      </button>
    </div>
  );
};
