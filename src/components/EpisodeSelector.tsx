'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Episode, isSingleMovie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { ListFilter, ArrowUpDown } from 'lucide-react';

interface EpisodeSelectorProps {
  movieSlug: string;
  episodes: Episode[];
  currentEpisodeNumber?: number;
  category?: 'hh3d' | 'anime';
  hasThuyetMinh?: boolean;
  hasVietsub?: boolean;
  activeMode?: 'thuyet-minh' | 'vietsub';
  onModeChange?: (mode: 'thuyet-minh' | 'vietsub') => void;
  onSelectEpisode?: (episodeNumber: number) => void;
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
  onSelectEpisode,
}) => {
  const { showToast } = useUser();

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

  // Mặc định: Đảo ngược tập mới nhất lên đầu tiên theo yêu cầu
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const orderedEpisodes = React.useMemo(() => {
    const sortedAsc = [...episodes].sort((a, b) => a.episodeNumber - b.episodeNumber);
    return sortOrder === 'desc' ? sortedAsc.reverse() : sortedAsc;
  }, [episodes, sortOrder]);

  const CHUNK_SIZE = 50;
  const totalChunks = Math.ceil(orderedEpisodes.length / CHUNK_SIZE);
  
  // Calculate default chunk index based on current episode index in array
  const currentIdx = orderedEpisodes.findIndex((e) => e.episodeNumber === currentEpisodeNumber);
  const initialChunk = currentIdx >= 0 ? Math.floor(currentIdx / CHUNK_SIZE) : 0;
  const [selectedChunk, setSelectedChunk] = useState<number>(initialChunk);

  useEffect(() => {
    const idx = orderedEpisodes.findIndex((e) => e.episodeNumber === currentEpisodeNumber);
    if (idx >= 0) {
      setSelectedChunk(Math.floor(idx / CHUNK_SIZE));
    } else if (totalChunks > 0) {
      setSelectedChunk((prev) => (prev < totalChunks ? prev : 0));
    }
  }, [currentEpisodeNumber, orderedEpisodes, totalChunks]);

  const displayedEpisodes = orderedEpisodes.slice(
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
              color: currentMode === 'thuyet-minh' ? '#ffffff' : (epHasTM ? '#cbd5e1' : '#64748b'),
              background: currentMode === 'thuyet-minh' ? 'var(--primary, #0680FF)' : 'transparent',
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
              color: currentMode === 'vietsub' ? '#ffffff' : '#cbd5e1',
              background: currentMode === 'vietsub' ? 'var(--primary, #0680FF)' : 'transparent',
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
            <ListFilter size={16} color="#ffffff" />
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>
              {isSingleMovie({ slug: movieSlug, totalEpisodes: episodes.length, episodes }) 
                ? 'Bản Chiếu (Movie)' 
                : `Danh Sách Tập (${episodes.length} Tập)`}
            </h3>
          </div>

          {!isSingleMovie({ slug: movieSlug, totalEpisodes: episodes.length, episodes }) && episodes.length > 1 && (
            <button
              onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
              title={sortOrder === 'desc' ? 'Đang xếp: Mới nhất trước (Bấm để xem Cũ nhất trước)' : 'Đang xếp: Cũ nhất trước (Bấm để xem Mới nhất trước)'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 8px',
                borderRadius: '5px',
                fontSize: '11px',
                fontWeight: 700,
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#cbd5e1',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#ffffff'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#cbd5e1'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; }}
            >
              <ArrowUpDown size={12} color="var(--primary, #0680FF)" />
              <span>{sortOrder === 'desc' ? 'Mới nhất trước' : 'Cũ nhất trước'}</span>
            </button>
          )}
        </div>

        {/* Chunk selector buttons */}
        {totalChunks > 1 && (
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {Array.from({ length: totalChunks }, (_, i) => {
              const startIdx = i * CHUNK_SIZE;
              const endIdx = Math.min((i + 1) * CHUNK_SIZE - 1, orderedEpisodes.length - 1);
              const startEp = orderedEpisodes[startIdx]?.episodeNumber ?? (startIdx + 1);
              const endEp = orderedEpisodes[endIdx]?.episodeNumber ?? (endIdx + 1);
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
                    background: isSelected ? 'var(--primary, #0680FF)' : 'rgba(255, 255, 255, 0.06)',
                    color: isSelected ? '#ffffff' : '#cbd5e1',
                    border: isSelected ? 'none' : '1px solid rgba(255, 255, 255, 0.06)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  {startEp === endEp ? startEp : `${startEp} - ${endEp}`}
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
              const stateClass = isCurrent ? 'current' : '';
              const epLabel = isMovie ? 'Bản Full' : ep.episodeNumber;
              const epTitle = isMovie 
                ? `Bản Full${isCurrent ? ' (Đang xem)' : ''}`
                : `Tập ${ep.episodeNumber}${isCurrent ? ' (Đang xem)' : ''}`;

              return (
                <Link
                  key={ep.episodeNumber}
                  href={`/watch/${movieSlug}/tap-${ep.episodeNumber}`}
                  onClick={(e) => {
                    if (onSelectEpisode) {
                      e.preventDefault();
                      onSelectEpisode(ep.episodeNumber);
                    }
                  }}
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
