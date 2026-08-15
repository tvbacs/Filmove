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
  const { showToast } = useUser();
  const currentEpItem = episodes.find((e) => e.episodeNumber === currentEpisodeNumber);
  const epHasTM = Boolean(currentEpItem?.hasThuyetMinh);
  const movieHasTM = Boolean(hasThuyetMinh ?? episodes.some((e) => e.hasThuyetMinh));
  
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
    if (mode === 'thuyet-minh') {
      if (!epHasTM) {
        if (movieHasTM) {
          showToast(`Tập ${currentEpisodeNumber} hiện chưa có bản Thuyết Minh (nhà phát hành mới có ở các tập đầu)`);
        } else {
          showToast('Phim này trên máy chủ API hiện chỉ có bản Vietsub, chưa có bản Thuyết Minh');
        }
        return;
      }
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
    showToast(`Đã chuyển sang: ${mode === 'thuyet-minh' ? 'Bản Thuyết Minh Tiếng Việt' : 'Bản Phụ Đề Vietsub'}`);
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
    <div style={{
      background: '#121212',
      border: 'none',
      borderRadius: 'var(--radius-lg)',
      padding: '20px',
      marginBottom: '24px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
    }}>
      {/* 1. CHỌN GIỮA [ THUYẾT MINH ] VÀ [ VIETSUB ] */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '18px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        paddingBottom: '2px',
      }}>
        {/* Tab Thuyết Minh: Tự động Disable và hiển thị huy hiệu nếu tập phim không có Thuyết Minh */}
        <button
          onClick={() => handleModeChange('thuyet-minh')}
          disabled={!epHasTM}
          title={epHasTM ? 'Xem bản Thuyết Minh Tiếng Việt' : movieHasTM ? `Tập ${currentEpisodeNumber} chưa có bản Thuyết Minh` : 'Phim này hiện chỉ có bản Vietsub'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 18px',
            fontSize: '14px',
            fontWeight: 800,
            color: !epHasTM ? 'rgba(255, 255, 255, 0.25)' : currentMode === 'thuyet-minh' ? '#fff' : 'var(--text-muted)',
            background: currentMode === 'thuyet-minh' && epHasTM ? '#222838' : 'transparent',
            borderBottom: currentMode === 'thuyet-minh' && epHasTM ? '2.5px solid #f59e0b' : '2.5px solid transparent',
            borderTop: 'none',
            borderLeft: 'none',
            borderRight: 'none',
            borderRadius: '6px 6px 0 0',
            cursor: epHasTM ? 'pointer' : 'not-allowed',
            opacity: epHasTM ? 1 : 0.45,
            transition: 'all 0.2s',
          }}
        >
          <span>Thuyết Minh</span>
          {!epHasTM && (
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'rgba(255, 255, 255, 0.4)',
              padding: '1px 5px',
              borderRadius: '3px',
            }}>
              {movieHasTM ? 'Chưa có tập này' : 'Chưa có'}
            </span>
          )}
        </button>

        {/* Tab Vietsub */}
        <button
          onClick={() => handleModeChange('vietsub')}
          style={{
            padding: '8px 18px',
            fontSize: '14px',
            fontWeight: 800,
            color: currentMode === 'vietsub' ? '#fff' : 'var(--text-muted)',
            background: currentMode === 'vietsub' ? '#222838' : 'transparent',
            borderBottom: currentMode === 'vietsub' ? '2.5px solid #f59e0b' : '2.5px solid transparent',
            borderTop: 'none',
            borderLeft: 'none',
            borderRight: 'none',
            borderRadius: '6px 6px 0 0',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Vietsub
        </button>
      </div>

      {/* Header Danh Sách Tập & Chunks */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '14px',
        flexWrap: 'wrap',
        gap: '10px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ListFilter size={16} color="#f59e0b" />
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Danh Sách Tập ({episodes.length} Tập)
          </h3>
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
                    background: isSelected ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255,255,255,0.06)',
                    color: isSelected ? '#000' : 'var(--text-secondary)',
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

      {/* Episodes Grid (Không Border) */}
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
                fontWeight: 800,
                background: isCurrent 
                  ? 'linear-gradient(135deg, #f59e0b, #d97706)' 
                  : '#181818',
                color: isCurrent ? '#000' : '#cbd5e1',
                border: 'none',
                boxShadow: isCurrent ? '0 0 14px rgba(245, 158, 11, 0.5)' : 'none',
                transition: 'all 0.2s',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => {
                if (!isCurrent) {
                  e.currentTarget.style.background = '#222222';
                  e.currentTarget.style.color = '#f59e0b';
                }
              }}
              onMouseLeave={(e) => {
                if (!isCurrent) {
                  e.currentTarget.style.background = '#181818';
                  e.currentTarget.style.color = '#cbd5e1';
                }
              }}
            >
              <span>{ep.episodeNumber}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
