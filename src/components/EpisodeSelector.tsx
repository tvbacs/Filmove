'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Episode } from '@/types/movie';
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
  const { showToast, watchHistory = [] } = useUser();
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
      const saved = localStorage.getItem('filmove_audio_mode');
      if (saved === 'thuyet-minh' && epHasTM) return 'thuyet-minh';
    }
    return epHasTM ? 'thuyet-minh' : 'vietsub';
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
        borderRadius: 'var(--radius-lg)',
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
          borderRadius: '8px',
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
              borderRadius: '6px',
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
              Danh Sách Tập ({episodes.length} Tập)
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
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#475569', display: 'inline-block' }} />
              Chưa xem
            </span>
          </div>
        </div>

        {/* Chunk selector buttons (Không Border) */}
        {totalChunks > 1 && (
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            {Array.from({ length: totalChunks }, (_, i) => {
              const startEp = episodes[i * CHUNK_SIZE]?.episodeNumber ?? (i * CHUNK_SIZE + 1);
              const endEp = episodes[Math.min((i + 1) * CHUNK_SIZE - 1, episodes.length - 1)]?.episodeNumber ?? episodes.length;
              const isSelected = selectedChunk === i;

              return (
                <button
                  key={i}
                  onClick={() => setSelectedChunk(i)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 700,
                    background: isSelected ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#101013',
                    color: isSelected ? '#000' : '#94a3b8',
                    border: 'none',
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
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(56px, 1fr))',
        gap: '8px',
        maxHeight: '340px',
        overflowY: 'auto',
        paddingRight: '4px',
      }}>
        {displayedEpisodes.map((ep) => {
          const isCurrent = ep.episodeNumber === currentEpisodeNumber;
          const isWatched = watchHistory.some((h) => h.movieSlug === movieSlug && h.episodeNumber === ep.episodeNumber);

          let bg = '#101013';
          let textColor = '#94a3b8';
          let border = '1px solid rgba(255, 255, 255, 0.05)';
          let shadow = 'none';

          if (isCurrent) {
            bg = 'linear-gradient(135deg, #f59e0b, #d97706)';
            textColor = '#000000';
            border = 'none';
            shadow = '0 0 14px rgba(245, 158, 11, 0.45)';
          } else if (isWatched) {
            bg = 'rgba(56, 189, 248, 0.12)';
            textColor = '#38bdf8';
            border = '1px solid rgba(56, 189, 248, 0.3)';
          }

          return (
            <Link
              key={ep.episodeNumber}
              href={`/watch/${movieSlug}/tap-${ep.episodeNumber}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '42px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: isCurrent ? 900 : isWatched ? 800 : 700,
                background: bg,
                color: textColor,
                border: border,
                boxShadow: shadow,
                transition: 'all 0.2s ease',
                textDecoration: 'none',
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                if (!isCurrent) {
                  if (isWatched) {
                    e.currentTarget.style.background = 'rgba(56, 189, 248, 0.22)';
                    e.currentTarget.style.color = '#7dd3fc';
                  } else {
                    e.currentTarget.style.background = '#1c1c24';
                    e.currentTarget.style.color = '#ffffff';
                  }
                }
              }}
              onMouseLeave={(e) => {
                if (!isCurrent) {
                  if (isWatched) {
                    e.currentTarget.style.background = 'rgba(56, 189, 248, 0.12)';
                    e.currentTarget.style.color = '#38bdf8';
                  } else {
                    e.currentTarget.style.background = '#101013';
                    e.currentTarget.style.color = '#94a3b8';
                  }
                }
              }}
              title={`Tập ${ep.episodeNumber}${isCurrent ? ' (Đang xem)' : isWatched ? ' (Đã xem)' : ''}`}
            >
              <span>{ep.episodeNumber}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
