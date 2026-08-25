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

  const ICON_COLOR = '#f59e0b';

  const renderIcon = () => {
    const lower = currentText.toLowerCase();
    if (lower.includes('chuyển') || lower.includes('phát lại') || lower.includes('tiếp') || lower.includes('phút') || lower.includes('giây') || lower.includes('bỏ qua')) {
      return <RotateCw size={16} color={ICON_COLOR} style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('lịch sử') || lower.includes('xóa')) {
      return <RotateCcw size={16} color={ICON_COLOR} style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('thư viện') || lower.includes('lưu')) {
      return <Bookmark size={16} color={ICON_COLOR} fill={ICON_COLOR} style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('exp') || lower.includes('tu vi') || lower.includes('điểm danh') || lower.includes('thưởng')) {
      return <Flame size={16} color={ICON_COLOR} fill={ICON_COLOR} style={{ flexShrink: 0 }} />;
    }
    return <CheckCircle2 size={16} color={ICON_COLOR} style={{ flexShrink: 0 }} />;
  };

  return (
    <div
      className="toast-notification"
      style={{
        position: 'fixed',
        bottom: '28px',
        right: '28px',
        zIndex: 999999,
        background: 'rgba(22, 24, 30, 0.92)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
        borderRadius: '999px',
        padding: '11px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '9px',
        color: 'rgba(255, 255, 255, 0.88)',
        fontSize: '13px',
        fontWeight: 600,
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
