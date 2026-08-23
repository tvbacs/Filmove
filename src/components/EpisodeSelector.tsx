'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Episode, isSingleMovie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { ListFilter } from 'lucide-react';

interface EpisodeSelectorProps {
  movieSlug: string;
  episodes: Episode[];
  currentEpisodeNumber?: number;
  category?: 'hh3d' | 'anime';
  hasThuyetMinh?: boolean;
  hasVietsub?: boolean;
  activeMode?: 'thuyet-minh' | 'vietsub';
  onModeChange?: (mode: 'thuyet-minh' | 'vietsub') => void;
}

export const EpisodeSelector: React.FC<EpisodeSelectorProps> = ({
  movieSlug,
  episodes,
  currentEpisodeNumber = 1,
  category = 'hh3d',
  hasThuyetMinh,
  hasVietsub,
  activeMode,
  onModeChange,
}) => {
  const { showToast, watchHistory = [], watchedEpisodes = {}, markEpisodeWatched } = useUser();

  // Tự động ghi nhận tập hiện tại vào danh sách các tập đã xem
  useEffect(() => {
    if (movieSlug && currentEpisodeNumber && markEpisodeWatched) {
      markEpisodeWatched(movieSlug, currentEpisodeNumber);
    }
  }, [movieSlug, currentEpisodeNumber, markEpisodeWatched]);

  const currentEpItem = episodes.find((e) => e.episodeNumber === currentEpisodeNumber);
  const epHasTM = Boolean(
    currentEpItem?.hasThuyetMinh ||
    currentEpItem?.hasLongTieng ||
    currentEpItem?.sources?.some(s => s.audioMode === 'thuyet-minh' || s.audioMode === 'long-tieng')
  );
  const movieHasTM = Boolean(
    hasThuyetMinh ||
    episodes.some((e) => e.hasThuyetMinh || e.hasLongTieng || e.sources?.some(s => s.audioMode === 'thuyet-minh' || s.audioMode === 'long-tieng'))
  );
  
  const [internalMode, setInternalMode] = useState<'thuyet-minh' | 'vietsub'>(() => {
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

  // Nếu tập hiện tại không có Thuyết Minh, luôn hiển thị tab Vietsub là active
  const currentMode = (epHasTM && (activeMode !== undefined ? activeMode : internalMode) === 'thuyet-minh') 
    ? 'thuyet-minh' 
    : 'vietsub';

  const handleModeChange = (mode: 'thuyet-minh' | 'vietsub') => {
    if (mode === 'thuyet-minh' && !epHasTM) {
      showToast(`Tập ${currentEpisodeNumber} hiện chưa có bản Thuyết Minh`);
      return;
    }
    if (onModeChange) {
      onModeChange(mode);
    } else {
      setInternalMode(mode);
    }
    try {
      localStorage.setItem('filmove_audio_mode', mode);
    } catch (e) {
      console.error(e);
    }
    showToast(`Đã chuyển sang: ${mode === 'thuyet-minh' ? 'Bản Thuyết Minh / Lồng Tiếng' : 'Bản Phụ Đề Vietsub'}`);
  };

  const CHUNK_SIZE = 50;
  const totalChunks = Math.ceil(episodes.length / CHUNK_SIZE);
  
  // Calculate default chunk index based on current episode index in array
  const currentIdx = episodes.findIndex((e) => e.episodeNumber === currentEpisodeNumber);
  const initialChunk = currentIdx >= 0 ? Math.floor(currentIdx / CHUNK_SIZE) : 0;
  const [selectedChunk, setSelectedChunk] = useState<number>(initialChunk);

  useEffect(() => {
    const idx = episodes.findIndex((e) => e.episodeNumber === currentEpisodeNumber);
    if (idx >= 0) {
      setSelectedChunk(Math.floor(idx / CHUNK_SIZE));
    }
  }, [currentEpisodeNumber, episodes]);

  const displayedEpisodes = episodes.slice(
    selectedChunk * CHUNK_SIZE,
    (selectedChunk + 1) * CHUNK_SIZE
  );

  const isHH3D = category === 'hh3d';

  return (
    <div
      className="episode-selector-card"
      style={{
        background: 'var(--bg-card)',
        border: 'none',
        borderRadius: 'var(--radius-card, 12px)',
        padding: '16px 18px',
        marginBottom: '0',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. CHỌN GIỮA [ THUYẾT MINH ] VÀ [ VIETSUB ] (CHỈ HIỂN THỊ KHI PHIM CÓ BẢN THUYẾT MINH) */}
      {movieHasTM && (
        <div style={{
          display: 'inline-flex',
          background: 'rgba(0, 0, 0, 0.4)',
          borderRadius: 'var(--radius-btn, 12px)',
          padding: '4px',
          gap: '4px',
          marginBottom: '18px',
          border: 'none',
        }}>
          {/* Tab Thuyết Minh / Lồng Tiếng */}
          <button
            onClick={() => handleModeChange('thuyet-minh')}
            disabled={!epHasTM}
            title={!epHasTM ? `Tập ${currentEpisodeNumber} hiện chưa có bản Thuyết Minh` : 'Xem bản Thuyết Minh / Lồng Tiếng'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '6px 16px',
              fontSize: '13px',
              fontWeight: 800,
              color: currentMode === 'thuyet-minh' ? '#000000' : (epHasTM ? '#94a3b8' : '#64748b'),
              background: currentMode === 'thuyet-minh' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
              border: 'none',
              borderRadius: 'var(--radius-sm, 6px)',
              cursor: epHasTM ? 'pointer' : 'not-allowed',
              opacity: epHasTM ? 1 : 0.45,
              boxShadow: 'none',
              transition: 'all 0.2s',
            }}
          >
            <span>Thuyết Minh</span>
            {!epHasTM && (
              <span style={{ fontSize: '10.5px', marginLeft: '5px', opacity: 0.85, fontWeight: 700, color: '#f87171' }}>
                (Chưa có)
              </span>
            )}
          </button>

          {/* Tab Vietsub */}
          <button
            onClick={() => handleModeChange('vietsub')}
            title="Xem bản Phụ Đề Vietsub"
            style={{
              padding: '6px 16px',
              fontSize: '13px',
              fontWeight: 800,
              color: currentMode === 'vietsub' ? '#000000' : '#94a3b8',
              background: currentMode === 'vietsub' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              boxShadow: 'none',
              transition: 'all 0.2s',
            }}
          >
            Vietsub
          </button>
        </div>
      )}

      {/* Header Danh Sách Tập & Chunks */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '14px',
        flexWrap: 'wrap',
        gap: '10px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ListFilter size={16} color="#f59e0b" />
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>
              {isSingleMovie({ slug: movieSlug, totalEpisodes: episodes.length, episodes }) 
                ? 'Bản Chiếu (Movie)' 
                : `Danh Sách Tập (${episodes.length} Tập)`}
            </h3>
          </div>

          {/* Chú thích trạng thái tập */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'inline-block' }} />
              Đang xem
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8', display: 'inline-block' }} />
              Đã xem
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#141414', border: '1px solid rgba(255,255,255,0.2)', display: 'inline-block' }} />
              Chưa xem
            </span>
          </div>
        </div>

        {/* Chunk selector buttons */}
        {totalChunks > 1 && (
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {Array.from({ length: totalChunks }, (_, i) => {
              const startEp = episodes[i * CHUNK_SIZE]?.episodeNumber ?? (i * CHUNK_SIZE + 1);
              const endEp = episodes[Math.min((i + 1) * CHUNK_SIZE - 1, episodes.length - 1)]?.episodeNumber ?? episodes.length;
              const isSelected = selectedChunk === i;

              return (
                <button
                  key={i}
                  onClick={() => setSelectedChunk(i)}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 700,
                    background: isSelected ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#141414',
                    color: isSelected ? '#000' : '#94a3b8',
                    border: isSelected ? 'none' : '1px solid rgba(255, 255, 255, 0.06)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  {startEp} - {endEp}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Episodes Grid */}
      {(() => {
        const isMovie = isSingleMovie({ slug: movieSlug, totalEpisodes: episodes.length, episodes });
        return (
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMovie ? 'repeat(auto-fill, minmax(90px, 1fr))' : 'repeat(auto-fill, minmax(50px, 1fr))',
            gap: '6px',
            maxHeight: '340px',
            overflowY: 'auto',
            padding: '6px 4px',
          }}>
            {displayedEpisodes.map((ep) => {
              const isCurrent = ep.episodeNumber === currentEpisodeNumber;
              const isWatched = (watchedEpisodes[movieSlug]?.includes(ep.episodeNumber) ?? false) ||
                                watchHistory.some((h) => h.movieSlug === movieSlug && h.episodeNumber === ep.episodeNumber);
              const stateClass = isCurrent ? 'current' : isWatched ? 'watched' : '';
              const epLabel = isMovie ? 'Bản Full' : ep.episodeNumber;
              const epTitle = isMovie 
                ? `Bản Full${isCurrent ? ' (Đang xem)' : isWatched ? ' (Đã xem)' : ''}`
                : `Tập ${ep.episodeNumber}${isCurrent ? ' (Đang xem)' : isWatched ? ' (Đã xem)' : ''}`;

              return (
                <Link
                  key={ep.episodeNumber}
                  href={`/watch/${movieSlug}/tap-${ep.episodeNumber}`}
                  className={`episode-grid-btn ${stateClass}`}
                  title={epTitle}
                  style={isMovie ? { padding: '8px 12px', fontSize: '12.5px', fontWeight: 800 } : undefined}
                >
                  <span>{epLabel}</span>
                </Link>
              );
            })}
          </div>
        );
      })()}
    </div>
  );
};
