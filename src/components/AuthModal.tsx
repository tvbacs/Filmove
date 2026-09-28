'use client';

import React, { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { 
  X, 
  User, 
  Mail, 
  Lock, 
  CheckCircle,
  LogIn,
  UserPlus,
  Loader2
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    loginWithEmail, 
    registerWithEmail, 
    loginWithGoogle 
  } = useUser();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Vui lòng nhập Email');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    if (tab === 'register' && !username.trim()) {
      setErrorMsg('Vui lòng nhập Tên Đạo Hiệu / Tài khoản');
      return;
    }

    setIsLoading(true);
    try {
      if (tab === 'login') {
        const res = await loginWithEmail(email.trim(), password);
        if (!res.success) {
          setErrorMsg(res.error || 'Email hoặc mật khẩu không chính xác');
        } else {
          setIsAuthModalOpen(false);
        }
      } else {
        const res = await registerWithEmail(email.trim(), password, username.trim());
        if (!res.success) {
          setErrorMsg(res.error || 'Lỗi khi tạo tài khoản');
        } else {
          setIsAuthModalOpen(false);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    try {
      await loginWithGoogle();
      setIsAuthModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Lỗi đăng nhập Google');
    } finally {
      setIsLoading(false);
    }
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
        zIndex: 99999,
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
          background: 'var(--bg-card, #1f2127)',
          border: 'none',
          borderRadius: 'var(--radius-card, 12px)',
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
          background: 'rgba(255, 255, 255, 0.02)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src="/logof.png"
              alt="Logo"
              style={{
                height: '38px',
                width: 'auto',
                maxHeight: '38px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>
                {tab === 'login' ? 'Đăng Nhập' : 'Đăng Ký Tài Khoản'}
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Đồng bộ lịch sử xem phim và cảnh giới tu vi
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAuthModalOpen(false)}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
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
              borderBottom: tab === 'login' ? '2px solid var(--primary, #0680FF)' : '2px solid transparent',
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
              borderBottom: tab === 'register' ? '2px solid var(--primary, #0680FF)' : '2px solid transparent',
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
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              marginBottom: '16px',
            }}>
              {errorMsg}
            </div>
          )}

          {/* Google 1-Click Login Button */}
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '11px',
              borderRadius: '8px',
              background: '#ffffff',
              border: 'none',
              color: '#000000',
              fontSize: '13px',
              fontWeight: 800,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'transform 0.15s, box-shadow 0.15s',
              marginBottom: '18px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Tiếp tục với Google</span>
          </button>

          {/* Divider */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '18px',
          }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>HOẶC DÙNG EMAIL</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
          </div>

          {/* Email Input */}
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              ĐỊA CHỈ EMAIL
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '12px 14px',
            }}>
              <Mail size={16} color="#94a3b8" />
              <input
                type="email"
                placeholder="VD: daohu@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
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

          {/* Username Input (Khi Đăng Ký) */}
          {tab === 'register' && (
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                ĐẠO HIỆU / TÊN HIỂN THỊ
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '8px',
                padding: '12px 14px',
              }}>
                <User size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="VD: Tiêu Viêm, Vương Lâm..."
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
          )}

          {/* Password Input */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              MẬT KHẨU
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '12px 14px',
            }}>
              <Lock size={16} color="#94a3b8" />
              <input
                type="password"
                placeholder="Tối thiểu 6 ký tự..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: '8px',
              background: 'var(--primary, #0680FF)',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 800,
              border: 'none',
              boxShadow: '0 4px 14px var(--primary-glow, rgba(6, 128, 255, 0.35))',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s',
            }}
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>ĐANG XỬ LÝ...</span>
              </>
            ) : tab === 'login' ? (
              'ĐĂNG NHẬP'
            ) : (
              'ĐĂNG KÝ VÀ NHẬN +100 EXP'
            )}
          </button>
        </form>

        {/* Benefits Footer */}
        <div style={{
          padding: '16px 24px',
          background: 'rgba(0, 0, 0, 0.25)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          fontSize: '11.5px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
            <CheckCircle size={13} color="#10b981" />
            <span>Tự động lưu lịch sử xem phim và đồng bộ giữa các thiết bị</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
            <CheckCircle size={13} color="#10b981" />
            <span>Điểm danh hàng ngày nhận EXP thăng cấp cảnh giới tu vi</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
            <CheckCircle size={13} color="#10b981" />
            <span>Lưu phim yêu thích, bình luận đàm đạo cùng cộng đồng</span>
          </div>
        </div>

      </div>
    </div>
  );
};
