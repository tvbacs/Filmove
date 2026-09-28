'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { RotateCw, RotateCcw, CheckCircle2, Bookmark, Flame, Bell, LogIn } from 'lucide-react';

export const ToastNotifier: React.FC = () => {
  const { toastMessage, isLoggedIn, setIsAuthModalOpen } = useUser();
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

  // Nếu đã đăng nhập thì không bao giờ hiển thị toast nhắc đăng nhập
  if (isLoggedIn && (currentText.toLowerCase().includes('đăng nhập') || currentText.toLowerCase().includes('điểm danh'))) {
    return null;
  }

  const ICON_COLOR = '#ffffff';
  const lower = currentText.toLowerCase();
  const isAuthPrompt = !isLoggedIn && (lower.includes('đăng nhập') || lower.includes('điểm danh'));

  const renderIcon = () => {
    if (isAuthPrompt) {
      return <LogIn size={15} color="var(--primary, #0680FF)" style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('chuyển') || lower.includes('phát lại') || lower.includes('tiếp') || lower.includes('phút') || lower.includes('giây') || lower.includes('bỏ qua')) {
      return <RotateCw size={15} color={ICON_COLOR} style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('lịch sử') || lower.includes('xóa')) {
      return <RotateCcw size={15} color={ICON_COLOR} style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('thư viện') || lower.includes('lưu')) {
      return <Bookmark size={15} color={ICON_COLOR} fill={ICON_COLOR} style={{ flexShrink: 0 }} />;
    }
    if (lower.includes('exp') || lower.includes('tu vi') || lower.includes('điểm danh') || lower.includes('thưởng')) {
      return <Flame size={15} color={ICON_COLOR} fill={ICON_COLOR} style={{ flexShrink: 0 }} />;
    }
    return <CheckCircle2 size={15} color={ICON_COLOR} style={{ flexShrink: 0 }} />;
  };

  const handleClick = () => {
    if (isAuthPrompt) {
      setIsAuthModalOpen(true);
    }
  };

  return (
    <div
      className="toast-notification"
      onClick={handleClick}
      role={isAuthPrompt ? 'button' : undefined}
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 999999,
        background: 'rgba(20, 22, 28, 0.96)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.75)',
        borderRadius: '999px',
        padding: '10px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: '9px',
        color: 'rgba(255, 255, 255, 0.92)',
        fontSize: '13px',
        fontWeight: 600,
        maxWidth: 'min(90vw, 380px)',
        boxSizing: 'border-box',
        cursor: isAuthPrompt ? 'pointer' : 'default',
        pointerEvents: 'auto',
        animation: isExiting
          ? 'toastSlideOut 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards'
          : 'toastSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      }}
    >
      {renderIcon()}
      <span
        style={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '100%',
          lineHeight: 1.3,
        }}
      >
        {currentText}
      </span>
      {isAuthPrompt && (
        <span
          style={{
            fontSize: '11px',
            color: 'var(--primary, #0680FF)',
            textDecoration: 'underline',
            marginLeft: '4px',
            flexShrink: 0,
            fontWeight: 800,
          }}
        >
          Đăng nhập ngay
        </span>
      )}
    </div>
  );
};
