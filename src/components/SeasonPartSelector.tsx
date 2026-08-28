'use client';

import React from 'react';
import Link from 'next/link';
import { MovieSeasonPart } from '@/types/movie';

interface SeasonPartSelectorProps {
  currentSlug: string;
  seasons?: MovieSeasonPart[];
  mode?: 'movie' | 'watch';
}

export const SeasonPartSelector: React.FC<SeasonPartSelectorProps> = ({
  currentSlug,
  seasons,
  mode = 'movie',
}) => {
  if (!seasons || seasons.length <= 1) {
    return null;
  }

  return (
    <div style={{
      width: '100%',
      marginTop: '8px',
      marginBottom: '16px',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px',
      alignItems: 'center',
    }}>
      {seasons.map((season) => {
        const isCurrent = season.slug === currentSlug || season.isCurrent;
        const href = mode === 'watch' 
          ? `/watch/${season.slug}/tap-1` 
          : `/movie/${season.slug}`;

        return (
          <Link
            key={season.id || season.slug}
            href={href}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: isCurrent ? 800 : 500,
              textDecoration: 'none',
              background: isCurrent ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.04)',
              color: isCurrent ? '#f59e0b' : '#cbd5e1',
              border: isCurrent ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(255, 255, 255, 0.06)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.18s ease',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              if (!isCurrent) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                e.currentTarget.style.color = '#ffffff';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isCurrent) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                e.currentTarget.style.color = '#cbd5e1';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
              }
            }}
          >
            <span>{season.name}</span>
          </Link>
        );
      })}
    </div>
  );
};
