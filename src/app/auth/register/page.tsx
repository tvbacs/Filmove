'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { isLoggedIn, userProfile, registerWithEmail, loginWithGoogle } = useUser();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      router.replace('/');
    }
  }, [isLoggedIn, router]);

  if (isLoggedIn) {
    return (
      <div style={{ minHeight: '75vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '30px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '16px', fontWeight: 800, color: '#fff', marginBottom: '6px' }}>
            Bạn đã đăng nhập với tài khoản <span style={{ color: '#38bdf8' }}>{userProfile.username || 'Filmove'}</span>!
          </div>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 16px 0' }}>Đang chuyển hướng về trang chủ...</p>
          <Link href='/' style={{ padding: '8px 18px', background: 'linear-gradient(135deg, #38bdf8, #6366f1)', color: '#fff', borderRadius: '8px', fontSize: '13px', fontWeight: 800, textDecoration: 'none' }}>
            Về Trang Chủ Ngay
          </Link>
        </div>
      </div>
    );
  }

  const isValidEmail = (value: string) => {
    return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value.trim());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUsername = username.trim();
    const cleanEmail = email.trim();

    if (!cleanUsername) {
      setErrorMsg('Vui lòng nhập tên tài khoản');
      return;
    }

    if (cleanUsername.length < 3) {
      setErrorMsg('Tên tài khoản phải có ít nhất 3 ký tự');
      return;
    }

    if (cleanUsername.length > 25) {
      setErrorMsg('Tên tài khoản tối đa 25 ký tự');
      return;
    }

    if (!cleanEmail) {
      setErrorMsg('Vui lòng nhập email');
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setErrorMsg('Email không đúng định dạng');
      return;
    }

    if (!password) {
      setErrorMsg('Vui lòng nhập mật khẩu');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setIsLoading(true);
    try {
      const res = await registerWithEmail(cleanEmail, password, cleanUsername);
      if (!res.success) {
        setErrorMsg(res.error || 'Không thể tạo tài khoản');
        return;
      }

      if (res.requiresConfirmation) {
        setErrorMsg('Đăng ký thành công! Vui lòng kiểm tra Gmail để xác nhận tài khoản trước khi đăng nhập.');
        return;
      }

      router.replace('/');
    } catch {
      setErrorMsg('Không thể tạo tài khoản. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '75vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '30px 16px' }}>
      <div style={{ width: '100%', maxWidth: '420px', background: 'var(--bg-card)', borderRadius: '16px', border: 'none', padding: '30px 24px', boxShadow: '0 20px 50px rgba(0,0,0,0.8)' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #38bdf8, #6366f1)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
            <UserPlus size={24} color='#fff' />
          </div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>Tạo Tài Khoản Filmove</h1>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>Nhận ngay +100 Tu Vi EXP nhập môn!</p>
        </div>

        {errorMsg && (
          <div style={{ background: 'rgba(239,68,68,0.15)', borderRadius: '8px', padding: '10px', color: '#f87171', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}

        <button
          type='button'
          onClick={loginWithGoogle}
          disabled={isLoading}
          style={{ width: '100%', height: '44px', background: '#ffffff', color: '#1e293b', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', cursor: 'pointer', marginBottom: '18px' }}
        >
          <svg width='18' height='18' viewBox='0 0 24 24'>
            <path fill='#4285F4' d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z' />
            <path fill='#34A853' d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z' />
            <path fill='#FBBC05' d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z' />
            <path fill='#EA4335' d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z' />
          </svg>
          Đăng ký nhanh với Google
        </button>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#cbd5e1', fontWeight: 600, marginBottom: '6px' }}>Tên hiển thị</label>
            <input
              type='text'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder='Nhập tên của bạn'
              required
              maxLength={25}
              style={{ width: '100%', height: '42px', background: 'rgba(255, 255, 255, 0.05)', border: 'none', borderRadius: '8px', padding: '0 12px', color: '#fff', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#cbd5e1', fontWeight: 600, marginBottom: '6px' }}>Email</label>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='example@gmail.com'
              required
              style={{ width: '100%', height: '42px', background: 'rgba(255, 255, 255, 0.05)', border: 'none', borderRadius: '8px', padding: '0 12px', color: '#fff', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#cbd5e1', fontWeight: 600, marginBottom: '6px' }}>Mật khẩu</label>
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='••••••••'
              required
              style={{ width: '100%', height: '42px', background: 'rgba(255, 255, 255, 0.05)', border: 'none', borderRadius: '8px', padding: '0 12px', color: '#fff', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <button
            type='submit'
            disabled={isLoading}
            style={{ height: '44px', background: 'linear-gradient(135deg, #38bdf8, #6366f1)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 800, cursor: 'pointer', marginTop: '6px' }}
          >
            {isLoading ? 'Đang xử lý...' : 'Tạo Tài Khoản'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '13px', color: '#94a3b8', marginTop: '20px', marginBottom: 0 }}>
          Đã có tài khoản? <Link href='/auth/login' style={{ color: '#38bdf8', fontWeight: 700 }}>Đăng Nhập Ngay</Link>
        </p>
      </div>
    </div>
  );
}
