'use client';

import { useEffect, useRef } from 'react';

export const PreventZoom: React.FC = () => {
  const baseDprRef = useRef<number>(1);

  useEffect(() => {
    // Lưu base DPR của màn hình tại mức 100% zoom
    baseDprRef.current = window.devicePixelRatio || 1;

    const isAtOrAbove100 = () => {
      const currentDpr = window.devicePixelRatio || 1;
      // Nếu DPR hiện tại >= base DPR (đã đạt mức 100%), chặn không cho zoom in tiếp
      return currentDpr >= (baseDprRef.current - 0.01);
    };

    // Chặn lăn chuột phóng to nếu đã ở mức >= 100% (nếu đang < 100% vẫn cho lăn lên về 100%)
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey && e.deltaY < 0) {
        if (isAtOrAbove100()) {
          e.preventDefault();
        }
      }
    };

    // Chặn Ctrl + / Ctrl = nếu đã ở mức >= 100%
    // Vẫn cho phép:
    // - Ctrl + - (thu nhỏ thoải mái)
    // - Ctrl + 0 (reset về 100%)
    // - Ctrl + + khi đang ở mức < 100% (ví dụ 80%, 90% để trở lại 100%)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey) {
        if (e.key === '+' || e.key === '=') {
          if (isAtOrAbove100()) {
            e.preventDefault();
          }
        } else if (e.key === '0') {
          // Cho phép browser reset về 100%, sau đó cập nhật lại baseDpr
          setTimeout(() => {
            baseDprRef.current = window.devicePixelRatio || 1;
          }, 100);
        }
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
