'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Info, ChevronDown } from 'lucide-react';
import { cleanHtml } from '@/services/movieApi';

interface MovieOverviewBoxProps {
  overview: string;
  genres?: string[];
  variant?: 'inline' | 'card';
  hideTitle?: boolean;
  hideGenres?: boolean;
}

export const MovieOverviewBox: React.FC<MovieOverviewBoxProps> = ({ 
  overview, 
  genres = [], 
  variant = 'card',
  hideTitle = false,
  hideGenres = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showToggle, setShowToggle] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  const isInline = variant === 'inline';

  useEffect(() => {
    if (textRef.current) {
      const scrollHeight = textRef.current.scrollHeight;
      const clientHeight = textRef.current.clientHeight;
      const threshold = isInline ? 180 : 240;
      if (scrollHeight > clientHeight + 4 || (overview && overview.length > threshold)) {
        setShowToggle(true);
      }
    }
  }, [overview, isInline]);

  if (isInline) {
    return (
      <div style={{ width: '100%', marginBottom: '16px' }}>
        {!hideTitle && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Info size={15} color="#ffffff" />
            <h3 style={{ fontSize: '13.5px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.3px', margin: 0 }}>
              Nội Dung Phim
            </h3>
          </div>
        )}

        {/* Đoạn văn nội dung phim: 3 dòng khi ở dạng inline */}
        <p
          ref={textRef}
          style={{
            fontSize: '13px',
            color: '#cbd5e1',
            lineHeight: 1.6,
            margin: 0,
            marginBottom: showToggle ? '4px' : '0px',
            display: '-webkit-box',
            WebkitLineClamp: isExpanded ? 'unset' : 3,
            WebkitBoxOrient: 'vertical',
            overflow: isExpanded ? 'visible' : 'hidden',
            transition: 'max-height 0.3s ease',
            wordBreak: 'break-word',
          }}
        >
          {cleanHtml(overview) || 'Nội dung phim đang được cập nhật...'}
        </p>

        {/* Nút Xem Thêm / Thu Gọn */}
        {showToggle && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: 'none',
              border: 'none',
              color: 'var(--primary, #0680FF)',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
              padding: '2px 0 4px 0',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--primary, #0680FF)')}
          >
            <span>{isExpanded ? 'Thu gọn' : 'Xem thêm'}</span>
            <ChevronDown
              size={13}
              style={{
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.25s ease',
              }}
            />
          </button>
        )}

        {!hideGenres && genres.length > 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'nowrap',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            gap: '6px',
            marginTop: '8px',
            maxWidth: '100%',
          }}>
            {genres.map((g) => (
              <Link
                key={g}
                href={`/filter?genre=${encodeURIComponent(g)}`}
                className="genre-tag"
                style={{
                  fontSize: '11.5px',
                  padding: '3px 8px',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                #{g}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="movie-overview-card"
      style={{
        background: 'var(--bg-card)',
        border: 'none',
        borderRadius: 'var(--radius-card, 12px)',
        padding: '24px',
        marginBottom: '28px',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {!hideTitle && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Info size={16} color="#ffffff" />
          <h3 style={{ fontSize: '14.5px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.3px', margin: 0 }}>
            Nội Dung Phim
          </h3>
        </div>
      )}

      {/* Đoạn văn nội dung phim: Tối đa 5 dòng khi chưa mở rộng */}
      <p
        ref={textRef}
        style={{
          fontSize: '13.5px',
          color: '#cbd5e1',
          lineHeight: 1.65,
          marginBottom: showToggle ? '10px' : '20px',
          display: '-webkit-box',
          WebkitLineClamp: isExpanded ? 'unset' : 5,
          WebkitBoxOrient: 'vertical',
          overflow: isExpanded ? 'visible' : 'hidden',
          transition: 'max-height 0.3s ease',
          wordBreak: 'break-word',
        }}
      >
        {cleanHtml(overview) || 'Nội dung phim đang được cập nhật...'}
      </p>

      {/* Nút Xem Thêm / Thu Gọn (Chỉ hiện khi nội dung dài hơn 5 dòng) */}
      {showToggle && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            background: 'none',
            border: 'none',
            color: 'var(--primary, #0680FF)',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            padding: '2px 0 6px 0',
            marginBottom: '16px',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--primary, #0680FF)')}
        >
          <span>{isExpanded ? 'Thu gọn' : 'Xem thêm'}</span>
          <ChevronDown
            size={15}
            style={{
              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.25s ease',
            }}
          />
        </button>
      )}

      {/* Genres Tag Cloud (Màu Trắng Tinh Tế) */}
      {!hideGenres && genres.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {genres.map((g) => (
            <Link
              key={g}
              href={`/filter?genre=${encodeURIComponent(g)}`}
              className="genre-tag"
            >
              #{g}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
