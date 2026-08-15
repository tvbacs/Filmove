'use client';

import React, { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { 
  X, 
  User, 
  Lock, 
  Sparkles, 
  Swords, 
  CheckCircle,
  LogIn,
  UserPlus
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, loginUser, registerUser } = useUser();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim()) {
      setErrorMsg('Vui lòng nhập Đạo Hiệu / Tên Đăng Nhập');
      return;
    }

    if (tab === 'login') {
      loginUser(username.trim());
      setIsAuthModalOpen(false);
    } else {
      registerUser(username.trim());
      setIsAuthModalOpen(false);
    }
  };

  const handleQuickDemoLogin = () => {
    loginUser('rudy52');
    setIsAuthModalOpen(false);
  };

  return (
    <div
      className="modal-overlay"
      onClick={() => setIsAuthModalOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0, 0, 0, 0.88)',
        backdropFilter: 'blur(16px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
          margin: '0 auto',
          background: '#121212',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95)',
          overflow: 'hidden',
          padding: 0,
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px 16px 24px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#161616',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '9px',
              background: '#222222',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Swords size={18} color="#f59e0b" />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>
                {tab === 'login' ? 'Đăng Nhập' : 'Đăng Ký Tài Khoản'}
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Lưu giữ lịch sử xem phim và đồng bộ cảnh giới tu vi
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAuthModalOpen(false)}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(0,0,0,0.3)',
        }}>
          <button
            onClick={() => { setTab('login'); setErrorMsg(''); }}
            style={{
              flex: 1,
              padding: '12px',
              fontSize: '13px',
              fontWeight: 800,
              color: tab === 'login' ? '#ffffff' : '#94a3b8',
              borderBottom: tab === 'login' ? '2px solid #ffffff' : '2px solid transparent',
              background: tab === 'login' ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
            }}
          >
            <LogIn size={15} />
            <span>Đăng Nhập</span>
          </button>

          <button
            onClick={() => { setTab('register'); setErrorMsg(''); }}
            style={{
              flex: 1,
              padding: '12px',
              fontSize: '13px',
              fontWeight: 800,
              color: tab === 'register' ? '#ffffff' : '#94a3b8',
              borderBottom: tab === 'register' ? '2px solid #ffffff' : '2px solid transparent',
              background: tab === 'register' ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
            }}
          >
            <UserPlus size={15} />
            <span>Đăng Ký (+100 EXP)</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          {errorMsg && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#f87171',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '12px',
              fontWeight: 600,
              marginBottom: '16px',
            }}>
              {errorMsg}
            </div>
          )}

          {/* Username Input */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              TÊN ĐĂNG NHẬP / TÀI KHOẢN
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#1a1a1a',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '12px 14px',
            }}>
              <User size={16} color="#94a3b8" />
              <input
                type="text"
                placeholder="VD: TiêuViêm, VươngLâm, rudy52..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: '13px',
                }}
              />
            </div>
          </div>

          {/* Password Input (Không Border) */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              MẬT KHẨU
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#1a1a1a',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '12px 14px',
            }}>
              <Lock size={16} color="#94a3b8" />
              <input
                type="password"
                placeholder="Nhập mật khẩu của bạn..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: '13px',
                }}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: '#000',
              fontSize: '13px',
              fontWeight: 800,
              border: 'none',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
              cursor: 'pointer',
              transition: 'all 0.2s',
              marginBottom: '12px',
            }}
          >
            {tab === 'login' ? 'ĐĂNG NHẬP' : 'ĐĂNG KÝ VÀ NHẬN +100 EXP'}
          </button>

          {/* 1-Click Quick Demo Login (Không Border) */}
          <button
            type="button"
            onClick={handleQuickDemoLogin}
            style={{
              width: '100%',
              padding: '11px',
              borderRadius: '999px',
              background: '#1a1a1a',
              border: 'none',
              color: '#cbd5e1',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#f59e0b';
              e.currentTarget.style.background = '#222222';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#cbd5e1';
              e.currentTarget.style.background = '#1a1a1a';
            }}
          >
            <Sparkles size={14} color="#f59e0b" />
            <span>Đăng Nhập Nhanh (Demo - rudy52)</span>
          </button>
        </form>

        {/* Benefits Footer (Màu Trắng Tinh Khiết) */}
        <div style={{
          padding: '16px 24px',
          background: 'rgba(0,0,0,0.5)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          fontSize: '11.5px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
            <CheckCircle size={13} color="#ffffff" />
            <span>Tự động lưu lịch sử xem phim và đồng bộ thiết bị</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
            <CheckCircle size={13} color="#ffffff" />
            <span>Điểm danh hàng ngày nhận EXP thăng cấp cảnh giới tu vi</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
            <CheckCircle size={13} color="#ffffff" />
            <span>Lưu phim yêu thích, bình luận và nhận thông báo lịch chiếu</span>
          </div>
        </div>

      </div>
    </div>
  );
};
