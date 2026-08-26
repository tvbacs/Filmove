'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Info, ChevronDown } from 'lucide-react';
import { cleanHtml } from '@/services/movieApi';

interface MovieOverviewBoxProps {
  overview: string;
  genres: string[];
}

export const MovieOverviewBox: React.FC<MovieOverviewBoxProps> = ({ overview, genres }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showToggle, setShowToggle] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // Kiểm tra nếu nội dung dài hơn 5 dòng (line-height ~24px * 5 = 120px) hoặc > 260 ký tự
    if (textRef.current) {
      const scrollHeight = textRef.current.scrollHeight;
      const clientHeight = textRef.current.clientHeight;
      // Nếu chiều cao thực tế lớn hơn chiều cao hiển thị 5 dòng hoặc chuỗi dài
      if (scrollHeight > clientHeight + 4 || (overview && overview.length > 240)) {
        setShowToggle(true);
      }
    }
  }, [overview]);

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
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <Info size={16} color="#f59e0b" />
        <h3 style={{ fontSize: '14.5px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
          Nội Dung Phim
        </h3>
      </div>

      {/* Đoạn văn nội dung phim: Tối đa 5 dòng khi chưa mở rộng */}
      <p
        ref={textRef}
        style={{
          fontSize: '13.5px',
          color: '#94a3b8',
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
            color: '#f59e0b',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            padding: '2px 0 6px 0',
            marginBottom: '16px',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#fbbf24')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#f59e0b')}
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
    </div>
  );
};
