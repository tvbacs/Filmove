'use client';

import { useEffect } from 'react';

export const PreventZoom: React.FC = () => {
  useEffect(() => {
    // Chỉ chặn phóng to bằng Ctrl + scroll lên (zoom in)
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey && e.deltaY < 0) {
        e.preventDefault();
      }
    };

    // Chỉ chặn Ctrl + và Ctrl = (phóng to), vẫn cho phép Ctrl - (thu nhỏ) và Ctrl 0 (reset 100%)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
};
