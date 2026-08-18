'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, Zap, Shield, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <footer style={{
      backgroundColor: '#050505',
      borderTop: '1px solid var(--border-subtle)',
      paddingTop: '50px',
      paddingBottom: '30px',
      marginTop: '80px',
      color: 'var(--text-secondary)',
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '36px',
          marginBottom: '40px',
        }}>
          {/* Col 1: About */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '14px' }}>
              {isMounted && !logoError ? (
                <img
                  src="/logo.png"
                  alt="FILMOVE"
                  style={{
                    height: '36px',
                    width: 'auto',
                    maxHeight: '36px',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f59e0b, #ef4444, #6366f1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <span style={{ fontSize: '18px', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-display)' }}>F</span>
                  </div>
                  <span style={{ fontSize: '20px', fontWeight: 800, color: '#fff' }}>
                    FILM<span style={{ color: '#f59e0b' }}>OVE</span>
                  </span>
                </div>
              )}
            </div>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'var(--text-muted)', marginBottom: '14px' }}>
              Nền tảng xem Anime Nhật Bản và Hoạt hình 3D Trung Quốc (Donghua)
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#f59e0b', fontWeight: 700 }}>
                <Flame size={13} /> HH3D Tu Tiên
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#818cf8', fontWeight: 700 }}>
                <Zap size={13} /> Anime Shounen
              </span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#fff', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Khám Phá
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <li><Link href="/" style={{ transition: 'color 0.2s' }}>Trang Chủ</Link></li>
              <li><Link href="/schedule" style={{ transition: 'color 0.2s' }}>Lịch Chiếu Tuần</Link></li>
              <li><Link href="/ranking" style={{ transition: 'color 0.2s' }}>Bảng Phong Thần</Link></li>
              <li><Link href="/filter" style={{ transition: 'color 0.2s' }}>Bộ Lọc Phim</Link></li>
              <li><Link href="/watchlist" style={{ transition: 'color 0.2s' }}>Thư Viện Đánh Dấu</Link></li>
            </ul>
          </div>

          {/* Col 3: HH3D Top */}
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f59e0b', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Hoạt Hình 3D Hot
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <li><Link href="/movie/dau-pha-thuong-khung-phan-5">Đấu Phá Thương Khung</Link></li>
              <li><Link href="/movie/tien-nghich">Tiên Nghịch (Vương Lâm)</Link></li>
              <li><Link href="/movie/pham-nhan-tu-tien">Phàm Nhân Tu Tiên</Link></li>
              <li><Link href="/movie/the-gioi-hoan-my">Thế Giới Hoàn Mỹ</Link></li>
              <li><Link href="/movie/thon-phe-tinh-khong">Thôn Phệ Tinh Không</Link></li>
            </ul>
          </div>

          {/* Col 4: Anime Top */}
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#818cf8', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Anime Đình Đám
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <li><Link href="/movie/solo-leveling">Solo Leveling</Link></li>
              <li><Link href="/movie/jujutsu-kaisen-season-2">Jujutsu Kaisen Mùa 2</Link></li>
              <li><Link href="/movie/sousou-no-frieren">Sousou no Frieren</Link></li>
              <li><Link href="/movie/kimetsu-no-yaiba-hashira-training">Kimetsu no Yaiba</Link></li>
              <li><Link href="/movie/one-piece-egghead">One Piece (Egghead)</Link></li>
            </ul>
          </div>
        </div>

        {/* Nguồn dữ liệu & Tuyên bố miễn trừ trách nhiệm */}
        <div style={{
          padding: '16px 20px',
          background: 'rgba(255, 255, 255, 0.025)',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          marginBottom: '28px',
          fontSize: '12px',
          lineHeight: '1.65',
          color: '#848492',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', color: '#f59e0b', fontWeight: 800, fontSize: '12.5px' }}>
            <Shield size={14} />
            <span>Nguồn Dữ Liệu Video & Tuyên Bố Bản Quyền</span>
          </div>
          <p style={{ margin: 0 }}>
            Tất cả nội dung video, hình ảnh và lịch phát sóng trên <strong>Filmove</strong> được tổng hợp tự động từ các dịch vụ phát trực tuyến công cộng trên Internet (PhimAPI, Ophim, TMDB...). Filmove hoàn toàn không sở hữu hay trực tiếp lưu trữ bất kỳ tệp video nào trên máy chủ. Mọi bản quyền và quyền sở hữu trí tuệ thuộc về các nhà sản xuất và đơn vị phát hành gốc.
          </p>
        </div>

        {/* Disclaimer & Copyright */}
        <div style={{
          paddingTop: '20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontSize: '12px',
          color: 'var(--text-muted)',
        }}>
          <div>
            © {new Date().getFullYear()} <strong>FILMOVE Studio</strong>. All rights reserved.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Made with</span> <Heart size={13} color="#ef4444" fill="#ef4444" /> <span>for Anime & Donghua Lovers</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
