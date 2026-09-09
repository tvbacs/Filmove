'use client';

import { useEffect, useRef } from 'react';
import { useUser } from '@/context/UserContext';

export const DisableDevTools: React.FC = () => {
  const { showToast } = useUser();
  const lastToastRef = useRef<number>(0);

  useEffect(() => {
    const notifyBlocked = () => {
      const now = Date.now();
      if (now - lastToastRef.current > 2500) {
        lastToastRef.current = now;
        showToast('Phím F12 và công cụ kiểm tra mã nguồn đã bị vô hiệu hóa!');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Phím F12
      if (e.key === 'F12' || e.keyCode === 123) {
        e.preventDefault();
        e.stopPropagation();
        notifyBlocked();
        return false;
      }

      // 2. Ctrl + Shift + I (DevTools Inspect)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.keyCode === 73)) {
        e.preventDefault();
        e.stopPropagation();
        notifyBlocked();
        return false;
      }

      // 3. Ctrl + Shift + J (Console)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'J' || e.key === 'j' || e.keyCode === 74)) {
        e.preventDefault();
        e.stopPropagation();
        notifyBlocked();
        return false;
      }

      // 4. Ctrl + Shift + C (Element Inspector)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'C' || e.key === 'c' || e.keyCode === 67)) {
        e.preventDefault();
        e.stopPropagation();
        notifyBlocked();
        return false;
      }

      // 5. Ctrl + U (View Source)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'u' || e.key === 'U' || e.keyCode === 85)) {
        e.preventDefault();
        e.stopPropagation();
        notifyBlocked();
        return false;
      }

      // 6. Ctrl + S (Save Page)
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S' || e.keyCode === 83)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    // Chặn chuột phải (Context Menu) - trừ khi click vào ô nhập liệu input/textarea
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('contextmenu', handleContextMenu, { capture: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
    };
  }, [showToast]);

  return null;
};
