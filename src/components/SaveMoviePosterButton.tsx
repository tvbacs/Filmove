'use client';

import React from 'react';
import { useUser } from '@/context/UserContext';
import { Bookmark, BookmarkCheck } from 'lucide-react';

interface SaveMoviePosterButtonProps {
  movieId: string;
}

export const SaveMoviePosterButton: React.FC<SaveMoviePosterButtonProps> = ({ movieId }) => {
  const { watchlist, toggleWatchlist } = useUser();
  const isBookmarked = watchlist.includes(movieId);

  return (
    <button
      onClick={() => toggleWatchlist(movieId)}
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '100%',
        padding: '11px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '7px',
        backgroundColor: isBookmarked ? '#f59e0b' : '#14161c',
        backgroundImage: isBookmarked ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'none',
        color: isBookmarked ? '#000000' : '#e2e8f0',
        border: 'none',
        borderTop: isBookmarked ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
        fontWeight: 700,
        fontSize: '13.5px',
        cursor: 'pointer',
        zIndex: 10,
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        if (!isBookmarked) {
          e.currentTarget.style.backgroundColor = '#222530';
          e.currentTarget.style.color = '#ffffff';
        } else {
          e.currentTarget.style.backgroundImage = 'linear-gradient(135deg, #fbbf24, #f59e0b)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isBookmarked) {
          e.currentTarget.style.backgroundColor = '#14161c';
          e.currentTarget.style.color = '#e2e8f0';
        } else {
          e.currentTarget.style.backgroundImage = 'linear-gradient(135deg, #f59e0b, #d97706)';
        }
      }}
    >
      {isBookmarked ? (
        <BookmarkCheck size={16} color="#000000" strokeWidth={2.5} />
      ) : (
        <Bookmark size={15} color="#f59e0b" />
      )}
      <span>{isBookmarked ? 'Đã Lưu Vào Thư Viện' : 'Lưu Vào Thư Viện'}</span>
    </button>
  );
};