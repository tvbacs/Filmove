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
}

export const EpisodeSelector: React.FC<EpisodeSelectorProps> = ({
  movieSlug,
  episodes,
  currentEpisodeNumber = 1,
  category = 'hh3d',
}) => {
  const { showToast } = useUser();
  const [activeMode, setActiveMode] = useState<'thuyet-minh' | 'vietsub'>('thuyet-minh');

  // Load saved preference
  useEffect(() => {
    try {
      const saved = localStorage.getItem('filmove_audio_mode');
      if (saved === 'vietsub' || saved === 'thuyet-minh') {
        setActiveMode(saved);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleModeChange = (mode: 'thuyet-minh' | 'vietsub') => {
    setActiveMode(mode);
    try {
      localStorage.setItem('filmove_audio_mode', mode);
    } catch (e) {
      console.error(e);
    }
    showToast(`Đã chọn bản: ${mode === 'thuyet-minh' ? 'Thuyết Minh Tiếng Việt' : 'Phụ Đề Vietsub'}`);
  };

  const CHUNK_SIZE = 50;
  const totalChunks = Math.ceil(episodes.length / CHUNK_SIZE);
  
  // Calculate default chunk index based on current episode
  const initialChunk = Math.floor((currentEpisodeNumber - 1) / CHUNK_SIZE);
  const [selectedChunk, setSelectedChunk] = useState<number>(initialChunk >= 0 ? initialChunk : 0);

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
      {/* 1. CHỈ HH3D MỚI CÓ TAB CHỌN GIỮA [ THUYẾT MINH ] VÀ [ VIETSUB ] (Chuẩn như ảnh mẫu) */}
      {isHH3D && (
        <div style={{
          display: 'flex',
          gap: '4px',
          marginBottom: '18px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          paddingBottom: '2px',
        }}>
          <button
            onClick={() => handleModeChange('thuyet-minh')}
            style={{
              padding: '8px 20px',
              fontSize: '14px',
              fontWeight: 800,
              color: activeMode === 'thuyet-minh' ? '#fff' : 'var(--text-muted)',
              background: activeMode === 'thuyet-minh' ? '#222838' : 'transparent',
              borderBottom: activeMode === 'thuyet-minh' ? '2.5px solid #f59e0b' : '2.5px solid transparent',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            Thuyết Minh
          </button>

          <button
            onClick={() => handleModeChange('vietsub')}
            style={{
              padding: '8px 20px',
              fontSize: '14px',
              fontWeight: 800,
              color: activeMode === 'vietsub' ? '#fff' : 'var(--text-muted)',
              background: activeMode === 'vietsub' ? '#222838' : 'transparent',
              borderBottom: activeMode === 'vietsub' ? '2.5px solid #f59e0b' : '2.5px solid transparent',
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
              const start = i * CHUNK_SIZE + 1;
              const end = Math.min((i + 1) * CHUNK_SIZE, episodes.length);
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
                  {start} - {end}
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
