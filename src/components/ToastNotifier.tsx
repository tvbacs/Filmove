'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { RotateCw, RotateCcw, CheckCircle2, Bookmark, Flame, Bell } from 'lucide-react';

export const ToastNotifier: React.FC = () => {
  const { toastMessage } = useUser();
  const [currentText, setCurrentText] = useState<string | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (toastMessage) {
      setCurrentText(toastMessage);
      setIsExiting(false);
    } else if (currentText) {
      setIsExiting(true);
      const timer = setTimeout(() => {
        setCurrentText(null);
        setIsExiting(false);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  if (!currentText) return null;

  const renderIcon = () => {
    const lower = currentText.toLowerCase();
    if (lower.includes('chuyển') || lower.includes('phát lại') || lower.includes('tiếp') || lower.includes('phút') || lower.includes('giây') || lower.includes('bỏ qua')) {
      return <RotateCw size={17} color="#f59e0b" style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('lịch sử') || lower.includes('xóa')) {
      return <RotateCcw size={17} color="#f59e0b" style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('thư viện') || lower.includes('lưu')) {
      return <Bookmark size={17} color="#f59e0b" fill="#f59e0b" style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('exp') || lower.includes('tu vi') || lower.includes('điểm danh')) {
      return <Flame size={17} color="#f59e0b" style={{ flexShrink: 0 }} />;
    }
    return <CheckCircle2 size={17} color="#f59e0b" style={{ flexShrink: 0 }} />;
  };

  return (
    <div
      className="toast-notification"
      style={{
        position: 'fixed',
        bottom: '28px',
        right: '28px',
        zIndex: 999999,
        background: 'rgba(18, 18, 22, 0.94)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: 'none',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.95), 0 0 25px rgba(245, 158, 11, 0.25)',
        borderRadius: '999px',
        padding: '12px 22px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        color: '#ffffff',
        fontSize: '13.5px',
        fontWeight: 700,
        pointerEvents: 'none',
        animation: isExiting
          ? 'toastSlideOut 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards'
          : 'toastSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      }}
    >
      {renderIcon()}
      <span>{currentText}</span>
    </div>
  );
};
