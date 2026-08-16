'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { getUserRankInfo, getAvatarFrame } from '@/data/cultivation';
import { 
  Flame, 
  Search, 
  Bookmark, 
  ChevronDown, 
  CalendarCheck, 
  Menu, 
  X,
  Compass,
  Calendar,
  Image as ImageIcon,
  History,
  LogOut,
  Swords,
  LogIn,
  User,
  Camera,
  Pencil,
  Check,
  Edit3
} from 'lucide-react';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    isLoggedIn,
    userProfile, 
    activeCategory, 
    setActiveCategory, 
    checkInToday, 
    setIsCultivationModalOpen, 
    setIsAvatarModalOpen, 
    setIsSearchModalOpen,
    setIsAuthModalOpen,
    watchlist,
    watchHistory,
    updateUsername,
    logoutUser,
    requireAuth
  } = useUser();

  const [isMounted, setIsMounted] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [isGenreOpen, setIsGenreOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileCategoryOpen, setIsMobileCategoryOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const genreRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const mobileCategoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const rankInfo = getUserRankInfo(userProfile.cultivationExp, userProfile.selectedSystemId);
  const currentFrame = getAvatarFrame(userProfile.avatarFrameId);
  const today = isMounted ? new Date().toISOString().split('T')[0] : '';
  const isCheckedIn = isMounted && isLoggedIn && userProfile.dailyCheckinDate === today;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (genreRef.current && !genreRef.current.contains(event.target as Node)) {
        setIsGenreOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setIsAccountOpen(false);
      }
      if (mobileCategoryRef.current && !mobileCategoryRef.current.contains(event.target as Node)) {
        setIsMobileCategoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleCategory = (cat: 'hh3d' | 'anime') => {
    setActiveCategory(cat);
    if (pathname !== '/') router.push('/');
  };

  const hh3dGenres = [
    { name: 'Tu Tiên', slug: 'tu-tien' },
    { name: 'Huyền Huyễn', slug: 'huyen-huyen' },
    { name: 'Khoa Huyễn', slug: 'khoa-huyen' },
    { name: 'Kiếm Hiệp', slug: 'kiem-hiep' },
    { name: 'Trùng Sinh', slug: 'trung-sinh' },
    { name: 'Niên Phiên', slug: 'nien-phien' },
  ];

  const animeGenres = [
    { name: 'Hành Động (Shounen)', slug: 'hanh-dong' },
    { name: 'Isekai / Chuyển Sinh', slug: 'isekai' },
    { name: 'Phép Thuật (Fantasy)', slug: 'phep-thuat' },
    { name: 'Hài Hước (Comedy)', slug: 'hai-huoc' },
    { name: 'Tình Cảm (Romance)', slug: 'tinh-cam' },
    { name: 'Trinh Thám / Bí Ẩn', slug: 'trinh-tham' },
  ];

  const displayedGenres = activeCategory === 'hh3d' ? hh3dGenres : activeCategory === 'anime' ? animeGenres : [...hh3dGenres, ...animeGenres];

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const shouldHaveBackground = isScrolled || pathname !== '/';

  return (
    <>
      <header style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      width: '100%',
      zIndex: 1000,
      backgroundColor: shouldHaveBackground ? 'rgba(8, 11, 18, 0.94)' : 'transparent',
      backdropFilter: shouldHaveBackground ? 'blur(16px)' : 'none',
      WebkitBackdropFilter: shouldHaveBackground ? 'blur(16px)' : 'none',
      borderBottom: shouldHaveBackground ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
      boxShadow: shouldHaveBackground ? '0 4px 20px rgba(0, 0, 0, 0.6)' : 'none',
      transition: 'background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1), backdrop-filter 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px',
        gap: '16px',
      }}>
        
        {/* ================= LEFT SECTION ================= */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
          {/* Logo - Hiển thị trực tiếp logo.png không delay/không loading */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <img
              src="/logo.png"
              alt="FILMOVE"
              style={{ height: '34px', width: 'auto', maxHeight: '34px', objectFit: 'contain', display: 'block' }}
            />
          </Link>

          {/* Nav Items (Desktop) */}
          <div className="desktop-left-nav">
            {/* Trang Chủ */}
            <Link
              href="/"
              className="nav-link-item"
              style={{
                fontSize: '14px',
                fontWeight: pathname === '/' ? 800 : 600,
                color: pathname === '/' ? '#f59e0b' : 'var(--text-secondary)',
                padding: '6px 10px',
                borderRadius: '6px',
                transition: 'color 0.2s',
              }}
            >
              Trang Chủ
            </Link>

            {/* Thể Loại Mega Dropdown Bao Quát Toàn Diện */}
            <div ref={genreRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setIsGenreOpen(!isGenreOpen)}
                className="nav-link-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: isGenreOpen ? '#f59e0b' : 'var(--text-secondary)',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  transition: 'color 0.2s',
                  background: isGenreOpen ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                }}
              >
                <Compass size={15} />
                <span>Thể Loại</span>
                <ChevronDown size={14} style={{ transform: isGenreOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>

              {isGenreOpen && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 12px)',
                  left: '-40px',
                  width: '560px',
                  background: 'rgba(14, 14, 14, 0.98)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95), 0 0 30px rgba(245, 158, 11, 0.12)',
                  padding: '20px',
                  zIndex: 120,
                  backdropFilter: 'blur(24px)',
                }}>
                  {/* Grid 3 Cột Bao Quát */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.1fr 1fr', gap: '18px', marginBottom: '16px' }}>
                    
                    {/* Cột 1: HH3D Trung */}
                    <div>
                      <div style={{
                        color: '#f59e0b',
                        fontSize: '11px',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        marginBottom: '10px',
                        letterSpacing: '0.5px',
                      }}>
                        HH3D Trung Quốc
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {[
                          { name: 'Võ Thuật (Tu Tiên)', slug: 'vo-thuat' },
                          { name: 'Viễn Tưởng (Huyền Huyễn)', slug: 'vien-tuong' },
                          { name: 'Kiếm Hiệp', slug: 'vo-thuat' },
                          { name: 'Cổ Trang', slug: 'co-trang' },
                          { name: 'Hành Động', slug: 'hanh-dong' },
                          { name: 'Phiêu Lưu', slug: 'phieu-luu' },
                          { name: 'Hài Hước', slug: 'hai-huoc' },
                          { name: 'Thần Thoại', slug: 'than-thoai' },
                        ].map((g) => (
                          <Link
                            key={g.name}
                            href={`/filter?category=hh3d&genre=${g.slug}`}
                            onClick={() => setIsGenreOpen(false)}
                            style={{
                              padding: '5px 8px',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#cbd5e1',
                              borderRadius: '4px',
                              transition: 'all 0.15s',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = '#f59e0b';
                              e.currentTarget.style.background = 'rgba(245, 158, 11, 0.12)';
                              e.currentTarget.style.paddingLeft = '12px';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = '#cbd5e1';
                              e.currentTarget.style.background = 'transparent';
                              e.currentTarget.style.paddingLeft = '8px';
                            }}
                          >
                            <span>{g.name}</span>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>→</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Cột 2: Anime Nhật Bản */}
                    <div>
                      <div style={{
                        color: '#f59e0b',
                        fontSize: '11px',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        marginBottom: '10px',
                        letterSpacing: '0.5px',
                      }}>
                        Anime Nhật Bản
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {[
                          { name: 'Hành Động (Shounen)', slug: 'hanh-dong' },
                          { name: 'Chuyển Sinh (Isekai)', slug: 'vien-tuong' },
                          { name: 'Tâm Lý / Phép Thuật', slug: 'tam-ly' },
                          { name: 'Học Đường', slug: 'hoc-duong' },
                          { name: 'Hài Hước', slug: 'hai-huoc' },
                          { name: 'Tình Cảm (Romance)', slug: 'tinh-cam' },
                          { name: 'Kinh Dị', slug: 'kinh-di' },
                          { name: 'Bí Ẩn / Trinh Thám', slug: 'bi-an' },
                        ].map((g) => (
                          <Link
                            key={g.name}
                            href={`/filter?category=anime&genre=${g.slug}`}
                            onClick={() => setIsGenreOpen(false)}
                            style={{
                              padding: '5px 8px',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#cbd5e1',
                              borderRadius: '4px',
                              transition: 'all 0.15s',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = '#f59e0b';
                              e.currentTarget.style.background = 'rgba(245, 158, 11, 0.12)';
                              e.currentTarget.style.paddingLeft = '12px';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = '#cbd5e1';
                              e.currentTarget.style.background = 'transparent';
                              e.currentTarget.style.paddingLeft = '8px';
                            }}
                          >
                            <span>{g.name}</span>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>→</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Cột 3: Thể Loại Phổ Biến Khác */}
                    <div>
                      <div style={{
                        color: '#94a3b8',
                        fontSize: '11px',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        marginBottom: '10px',
                        letterSpacing: '0.5px',
                      }}>
                        Thể Loại Phổ Biến
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {[
                          { name: 'Phiêu Lưu', slug: 'phieu-luu' },
                          { name: 'Khoa Học / Viễn Tưởng', slug: 'khoa-hoc' },
                          { name: 'Viễn Tưởng', slug: 'vien-tuong' },
                          { name: 'Tâm Lý', slug: 'tam-ly' },
                          { name: 'Chính Kịch', slug: 'chinh-kich' },
                          { name: 'Kinh Dị', slug: 'kinh-di' },
                          { name: 'Gia Đình', slug: 'gia-dinh' },
                          { name: 'Thể Thao', slug: 'the-thao' },
                        ].map((g) => (
                          <Link
                            key={g.name}
                            href={`/filter?genre=${g.slug}`}
                            onClick={() => setIsGenreOpen(false)}
                            style={{
                              padding: '5px 8px',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#94a3b8',
                              borderRadius: '4px',
                              transition: 'all 0.15s',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = '#fff';
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                              e.currentTarget.style.paddingLeft = '12px';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = '#94a3b8';
                              e.currentTarget.style.background = 'transparent';
                              e.currentTarget.style.paddingLeft = '8px';
                            }}
                          >
                            <span>{g.name}</span>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>→</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Dưới cùng: Nút Khám Phá Bộ Lọc Nâng Cao */}
                  <Link
                    href="/filter"
                    onClick={() => setIsGenreOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(217, 119, 6, 0.15))',
                      border: '1px solid rgba(245, 158, 11, 0.35)',
                      color: '#f59e0b',
                      fontSize: '13px',
                      fontWeight: 800,
                      transition: 'all 0.2s',
                      textDecoration: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
                      e.currentTarget.style.color = '#000000';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(217, 119, 6, 0.15))';
                      e.currentTarget.style.color = '#f59e0b';
                    }}
                  >
                    <span>Mở Bộ Lọc Phim Đa Năng (3.500+ Phim)</span>
                    <span>→</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Lịch Chiếu */}
            <Link
              href="/schedule"
              className="nav-link-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '14px',
                fontWeight: pathname === '/schedule' ? 800 : 600,
                color: pathname === '/schedule' ? '#f59e0b' : 'var(--text-secondary)',
                padding: '6px 10px',
                borderRadius: '6px',
                transition: 'color 0.2s',
              }}
            >
              <Calendar size={14} />
              <span>Lịch Chiếu</span>
            </Link>

            {/* Anime | HH3D Toggle Switcher Button (Đứng sau Lịch Chiếu - Active chỉ chữ cam, không background) */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#121212',
              borderRadius: '999px',
              padding: '2px 8px',
              gap: '4px',
              marginLeft: '4px',
            }}>
              <button
                onClick={() => handleToggleCategory('anime')}
                style={{
                  padding: '4px 8px',
                  fontSize: '13px',
                  fontWeight: activeCategory === 'anime' ? 800 : 600,
                  color: activeCategory === 'anime' ? '#f59e0b' : 'var(--text-secondary)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (activeCategory !== 'anime') e.currentTarget.style.color = '#f59e0b';
                }}
                onMouseLeave={(e) => {
                  if (activeCategory !== 'anime') e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                Anime
              </button>

              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11px', fontWeight: 600 }}>|</span>

              <button
                onClick={() => handleToggleCategory('hh3d')}
                style={{
                  padding: '4px 8px',
                  fontSize: '13px',
                  fontWeight: activeCategory === 'hh3d' ? 800 : 600,
                  color: activeCategory === 'hh3d' ? '#f59e0b' : 'var(--text-secondary)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (activeCategory !== 'hh3d') e.currentTarget.style.color = '#f59e0b';
                }}
                onMouseLeave={(e) => {
                  if (activeCategory !== 'hh3d') e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                HH3D
              </button>
            </div>
          </div>
        </div>

        {/* ================= RIGHT SECTION ================= */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {/* Mobile Category Dropdown Selector (Chỉ hiển thị trên Mobile Header) */}
          <div className="mobile-only-category-dropdown" ref={mobileCategoryRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setIsMobileCategoryOpen(!isMobileCategoryOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                height: '38px',
                minHeight: '38px',
                maxHeight: '38px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 800,
                padding: '0 11px',
                borderRadius: '999px',
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
                boxSizing: 'border-box',
              }}
            >
              <span style={{ color: '#f59e0b' }}>
                {activeCategory === 'anime' ? 'Anime' : activeCategory === 'hh3d' ? 'HH3D' : 'Tất Cả'}
              </span>
              <ChevronDown size={13} color="#cbd5e1" style={{ transform: isMobileCategoryOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {isMobileCategoryOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                background: '#121212',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '10px',
                boxShadow: '0 12px 30px rgba(0,0,0,0.95), 0 0 15px rgba(245,158,11,0.15)',
                padding: '6px',
                minWidth: '120px',
                zIndex: 150,
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                backdropFilter: 'blur(16px)',
              }}>
                {[
                  { key: 'all', label: 'Tất Cả' },
                  { key: 'anime', label: 'Anime' },
                  { key: 'hh3d', label: 'HH3D' },
                ].map((cat) => (
                  <button
                    key={cat.key}
                    onClick={() => {
                      handleToggleCategory(cat.key as 'hh3d' | 'anime');
                      setActiveCategory(cat.key as 'hh3d' | 'anime' | 'all');
                      setIsMobileCategoryOpen(false);
                    }}
                    style={{
                      padding: '7px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: activeCategory === cat.key ? 800 : 600,
                      background: activeCategory === cat.key ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                      color: activeCategory === cat.key ? '#f59e0b' : '#cbd5e1',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{cat.label}</span>
                    {activeCategory === cat.key && <Check size={12} color="#f59e0b" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Icon Button */}
          <button
            onClick={() => setIsSearchModalOpen(true)}
            className="header-icon-btn"
            title="Tìm kiếm"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(10px)',
              border: 'none',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; }}
          >
            <Search size={16} color="#cbd5e1" />
          </button>

          {/* Icon Thư Viện Bookmark (Ẩn trên mobile vì đã có trong menu) */}
          <button
            onClick={() => {
              requireAuth(() => {
                router.push('/watchlist');
              }, 'Vui lòng đăng nhập để xem thư viện phim đã lưu!');
            }}
            className="header-icon-btn desktop-only-icon"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(10px)',
              border: 'none',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              flexShrink: 0,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            }}
            title="Thư viện phim đã lưu"
          >
            <Bookmark size={16} color="#cbd5e1" fill={isLoggedIn && watchlist.length > 0 ? '#f59e0b' : 'none'} />
            {isLoggedIn && watchlist.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: '#f59e0b',
                color: '#000',
                fontSize: '10px',
                fontWeight: 900,
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 8px rgba(245, 158, 11, 0.6)',
              }}>
                {watchlist.length}
              </span>
            )}
          </button>

          {/* Nút Điểm Danh (Ẩn trên mobile vì đã có trong menu) */}
          <button
            onClick={checkInToday}
            disabled={isCheckedIn}
            className="header-icon-btn desktop-only-icon"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(10px)',
              border: 'none',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
              color: isCheckedIn ? '#34d399' : '#cbd5e1',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              flexShrink: 0,
              cursor: isCheckedIn ? 'default' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isCheckedIn) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            }}
            title={isCheckedIn ? 'Hôm nay đã điểm danh (+50 EXP)' : 'Điểm danh nhận +50 Tu Vi EXP'}
          >
            <CalendarCheck size={16} color={isCheckedIn ? '#34d399' : '#cbd5e1'} />
            {!isCheckedIn && (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#f59e0b',
                boxShadow: '0 0 6px rgba(245, 158, 11, 0.8)',
              }} />
            )}
          </button>

          {/* User Account / Login Button Gated (Ẩn trên Mobile, chỉ hiện trên Desktop) */}
          <div className="desktop-only-user">
            {isMounted && (!isLoggedIn || !userProfile.username) ? (
              /* Khi CHƯA ĐĂNG NHẬP HOẶC CHƯA CÓ PROFILE: Nút Icon Đăng Nhập Tròn Vàng Cam */
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="header-login-btn"
                style={{
                  width: '38px',
                  height: '38px',
                  minWidth: '38px',
                  minHeight: '38px',
                  maxWidth: '38px',
                  maxHeight: '38px',
                  borderRadius: '50%',
                  padding: 0,
                  boxSizing: 'border-box',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: '#000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 16px rgba(245, 158, 11, 0.45)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  border: 'none',
                  flexShrink: 0,
                }}
                title="Đăng nhập tài khoản"
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 0 22px rgba(245, 158, 11, 0.7)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 0 16px rgba(245, 158, 11, 0.45)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <LogIn size={18} color="#000" style={{ flexShrink: 0 }} />
              </button>
            ) : isMounted && isLoggedIn && userProfile.username ? (
              /* Khi ĐÃ ĐĂNG NHẬP: Profile Avatar + Rank + EXP */
              <div 
                ref={accountRef}
                style={{ position: 'relative' }}
              >
                <div
                  onClick={() => setIsAccountOpen(!isAccountOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(10px)',
                    border: 'none',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
                    borderRadius: '999px',
                    padding: '4px 14px 4px 5px',
                    cursor: 'pointer',
                    userSelect: 'none',
                    transition: 'all 0.2s',
                  }}
                  className="user-header-pill"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                    e.currentTarget.style.boxShadow = '0 4px 14px rgba(0, 0, 0, 0.6)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.4)';
                  }}
                >
                  {/* Avatar with Frame */}
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundImage: userProfile.avatar ? `url(${userProfile.avatar})` : 'none',
                    backgroundColor: userProfile.avatar ? 'transparent' : '#27272a',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    border: `2px solid ${currentFrame.borderColor}`,
                    boxShadow: `0 0 8px ${currentFrame.glowColor}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#f4f4f5',
                    fontWeight: 800,
                    fontSize: '13px',
                    flexShrink: 0,
                  }}>
                    {!userProfile.avatar && (userProfile.username[0] || 'F').toUpperCase()}
                  </div>

                  {/* Username (trên) & EXP (dưới) */}
                  <div className="user-header-text" style={{ display: 'flex', flexDirection: 'column', gap: '0px' }}>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: 800,
                      color: '#ffffff',
                      lineHeight: 1.2,
                      maxWidth: '120px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {userProfile.username}
                    </span>
                    <span style={{ fontSize: '10px', color: '#f59e0b', fontWeight: 700, lineHeight: 1.2 }}>
                      {userProfile.cultivationExp.toLocaleString()} EXP
                    </span>
                  </div>
                </div>

              {/* Account Dropdown Modal Popover */}
              {isAccountOpen && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: '320px',
                  background: '#121212',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '18px',
                  zIndex: 150,
                  backdropFilter: 'blur(20px)',
                }}>
                  {/* User Info Header */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    paddingBottom: '14px',
                    marginBottom: '14px',
                  }}>
                    <div 
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsAvatarModalOpen(true);
                      }}
                      style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '50%',
                        backgroundImage: userProfile.avatar ? `url(${userProfile.avatar})` : 'none',
                        backgroundColor: userProfile.avatar ? 'transparent' : '#27272a',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        border: `3px solid ${currentFrame.borderColor}`,
                        boxShadow: `0 0 14px ${currentFrame.glowColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: 800,
                        fontSize: '20px',
                        flexShrink: 0,
                        cursor: 'pointer',
                        position: 'relative',
                      }}
                      title="Nhấn để đổi ảnh Avatar"
                    >
                      {!userProfile.avatar && (userProfile.username[0] || 'F').toUpperCase()}
                      <div style={{
                        position: 'absolute',
                        bottom: '-2px',
                        right: '-2px',
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: '#f59e0b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 6px rgba(0,0,0,0.8)',
                      }}>
                        <Camera size={10} color="#000" />
                      </div>
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      {/* Form Chỉnh sửa tên inline hoặc hiển thị tên */}
                      {isEditingName ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            updateUsername(tempName);
                            setIsEditingName(false);
                          }}
                          style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}
                        >
                          <input
                            type="text"
                            value={tempName}
                            onChange={(e) => setTempName(e.target.value)}
                            autoFocus
                            maxLength={25}
                            placeholder="Nhập Đạo Hiệu mới..."
                            style={{
                              flex: 1,
                              minWidth: 0,
                              background: '#1e1e1e',
                              border: '1px solid #f59e0b',
                              borderRadius: '4px',
                              padding: '3px 8px',
                              color: '#ffffff',
                              fontSize: '13px',
                              fontWeight: 700,
                              outline: 'none',
                            }}
                          />
                          <button
                            type="submit"
                            style={{
                              background: '#f59e0b',
                              border: 'none',
                              borderRadius: '4px',
                              width: '24px',
                              height: '24px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: '#000',
                            }}
                            title="Lưu Đạo Hiệu"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingName(false)}
                            style={{
                              background: 'rgba(255,255,255,0.1)',
                              border: 'none',
                              borderRadius: '4px',
                              width: '24px',
                              height: '24px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: '#cbd5e1',
                            }}
                            title="Hủy"
                          >
                            <X size={14} />
                          </button>
                        </form>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', lineHeight: 1.2 }}>
                            {userProfile.username}
                          </h4>
                          <button
                            onClick={() => {
                              setTempName(userProfile.username);
                              setIsEditingName(true);
                            }}
                            style={{
                              background: 'rgba(255,255,255,0.06)',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '2px 5px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: '#94a3b8',
                              transition: 'all 0.15s',
                            }}
                            title="Đổi tên Đạo Hiệu"
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = '#f59e0b';
                              e.currentTarget.style.background = 'rgba(245,158,11,0.15)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = '#94a3b8';
                              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                            }}
                          >
                            <Pencil size={11} />
                          </button>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#ffffff',
                            background: 'rgba(255, 255, 255, 0.08)',
                            padding: '1px 7px',
                            borderRadius: '4px',
                            lineHeight: 1.3,
                          }}>
                            {rankInfo.currentTier.name}
                          </span>
                        </div>
                      )}

                      <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, marginTop: '4px' }}>
                        <span style={{ color: '#f59e0b', fontWeight: 700 }}>{userProfile.cultivationExp.toLocaleString()}</span> Tu Vi EXP
                      </div>
                    </div>
                  </div>

                  {/* Consecutive Days Status (Không border cứng) */}
                  <div style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '10px',
                  }}>
                    <span>Điểm danh liên tiếp:</span>
                    <strong style={{ color: '#f59e0b' }}>{userProfile.consecutiveCheckinDays} Ngày</strong>
                  </div>

                  {/* Action Items List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    {/* Nút 1: Đổi Đạo Hiệu */}
                    <button
                      onClick={() => {
                        setTempName(userProfile.username);
                        setIsEditingName(true);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'transparent',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 700,
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#f59e0b';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <Edit3 size={16} />
                      <span>Đổi Đạo Hiệu / Tên Người Dùng</span>
                    </button>

                    {/* Nút 2: Đổi Avatar & Khung Viền */}
                    <button
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsAvatarModalOpen(true);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'transparent',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 700,
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#f59e0b';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <ImageIcon size={16} />
                      <span>Đổi Avatar & Khung Viền</span>
                    </button>

                    {/* Nút 3: Đổi Hệ Thống Tu Luyện */}
                    <button
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsCultivationModalOpen(true);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'transparent',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 700,
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#f59e0b';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <Swords size={16} />
                      <span>Đổi Hệ Thống Tu Luyện</span>
                    </button>

                    {/* Nút 4: Lịch Sử & Tiến Độ Xem */}
                    <Link
                      href="/history"
                      onClick={() => setIsAccountOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'transparent',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#f59e0b';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <History size={16} />
                        <span>Lịch Sử & Tiến Độ Xem</span>
                      </div>
                      {watchHistory.length > 0 && (
                        <span style={{
                          background: 'rgba(6, 182, 212, 0.2)',
                          color: '#06b6d4',
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: '999px',
                        }}>
                          {watchHistory.length} tập
                        </span>
                      )}
                    </Link>

                    {/* Nút 5: Thư Viện Phim Đã Lưu */}
                    <Link
                      href="/watchlist"
                      onClick={() => setIsAccountOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'transparent',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#f59e0b';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Bookmark size={16} />
                        <span>Thư Viện Phim Đã Lưu</span>
                      </div>
                      {watchlist.length > 0 && (
                        <span style={{
                          background: 'rgba(245, 158, 11, 0.2)',
                          color: '#f59e0b',
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: '999px',
                        }}>
                          {watchlist.length} phim
                        </span>
                      )}
                    </Link>

                    {/* Nút Đăng Xuất */}
                    <button
                      onClick={() => {
                        setIsAccountOpen(false);
                        logoutUser();
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'transparent',
                        border: 'none',
                        color: '#f87171',
                        fontSize: '13px',
                        fontWeight: 700,
                        textAlign: 'left',
                        marginTop: '4px',
                        transition: 'all 0.15s ease',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <LogOut size={16} />
                      <span>Đăng Xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            style={{
              display: 'none',
              width: '38px',
              height: '38px',
              minWidth: '38px',
              minHeight: '38px',
              color: '#fff',
              flexShrink: 0,
            }}
            className="mobile-toggle-btn"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

      </div>

      {/* ===== MOBILE DRAWER (Slide-in từ trái) ===== */}
      {isMobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.75)',
              backdropFilter: 'blur(6px)',
              zIndex: 9980,
              animation: 'fadeIn 0.2s ease-out',
            }}
          />

          {/* Drawer Panel */}
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            bottom: 0,
            width: '300px',
            maxWidth: '85vw',
            backgroundColor: '#0e0e0e',
            borderRight: '1px solid rgba(255,255,255,0.07)',
            zIndex: 9990,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            animation: 'slideInLeft 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
          }}>

            {/* Drawer Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '18px 20px',
              borderBottom: '1px solid rgba(255,255,255,0.07)',
              background: '#111',
            }}>
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src="/logo.png" alt="FILMOVE" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
              >
                <X size={22} />
              </button>
            </div>

            {/* User Section */}
            {isMounted && isLoggedIn ? (
              <div style={{
                padding: '18px 20px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                background: 'linear-gradient(135deg, rgba(245,158,11,0.1), transparent)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  {/* Clickable Avatar to Change Avatar / Frame */}
                  <div 
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsAvatarModalOpen(true);
                    }}
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '50%',
                      backgroundImage: userProfile.avatar ? `url(${userProfile.avatar})` : 'none',
                      backgroundColor: userProfile.avatar ? 'transparent' : '#27272a',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      border: `2.5px solid ${currentFrame.borderColor}`,
                      boxShadow: `0 0 14px ${currentFrame.glowColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '20px',
                      flexShrink: 0,
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                    title="Nhấn để đổi ảnh Avatar"
                  >
                    {!userProfile.avatar && (userProfile.username[0] || 'F').toUpperCase()}
                    <div style={{
                      position: 'absolute',
                      bottom: '-2px',
                      right: '-2px',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      background: '#f59e0b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 8px rgba(0,0,0,0.8)',
                    }}>
                      <Camera size={10} color="#000" />
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Inline Name Editor */}
                    {isEditingName ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          updateUsername(tempName);
                          setIsEditingName(false);
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}
                      >
                        <input
                          type="text"
                          value={tempName}
                          onChange={(e) => setTempName(e.target.value)}
                          autoFocus
                          maxLength={25}
                          placeholder="Nhập tên..."
                          style={{
                            flex: 1,
                            minWidth: 0,
                            background: '#1e1e1e',
                            border: '1px solid #f59e0b',
                            borderRadius: '4px',
                            padding: '3px 8px',
                            color: '#ffffff',
                            fontSize: '13px',
                            fontWeight: 700,
                            outline: 'none',
                          }}
                        />
                        <button
                          type="submit"
                          style={{
                            background: '#f59e0b',
                            border: 'none',
                            borderRadius: '4px',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#000',
                          }}
                        >
                          <Check size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingName(false)}
                          style={{
                            background: 'rgba(255,255,255,0.1)',
                            border: 'none',
                            borderRadius: '4px',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#94a3b8',
                          }}
                        >
                          <X size={13} />
                        </button>
                      </form>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                        <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', lineHeight: 1.2, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {userProfile.username}
                        </h4>
                        <button
                          onClick={() => {
                            setTempName(userProfile.username);
                            setIsEditingName(true);
                          }}
                          style={{
                            background: 'rgba(255,255,255,0.08)',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '3px 6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#f59e0b',
                          }}
                          title="Đổi tên"
                        >
                          <Pencil size={11} />
                        </button>
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#f59e0b',
                        background: 'rgba(245, 158, 11, 0.12)',
                        padding: '1px 7px',
                        borderRadius: '4px',
                      }}>
                        {rankInfo.currentTier.name}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
                        {userProfile.cultivationExp.toLocaleString()} EXP
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4 Quick Actions Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '14px' }}>
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); setIsAvatarModalOpen(true); }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.06)',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    <ImageIcon size={13} color="#f59e0b" /> Đổi Avatar
                  </button>

                  <button
                    onClick={() => { setIsMobileMenuOpen(false); setIsCultivationModalOpen(true); }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: 'rgba(245,158,11,0.12)',
                      border: 'none',
                      color: '#f59e0b',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    <Swords size={13} /> Tu Tiên
                  </button>

                  <button
                    onClick={() => { setIsMobileMenuOpen(false); checkInToday(); }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: isCheckedIn ? 'rgba(255,255,255,0.05)' : 'rgba(16,185,129,0.15)',
                      border: 'none',
                      color: isCheckedIn ? '#64748b' : '#34d399',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: isCheckedIn ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    <CalendarCheck size={13} /> {isCheckedIn ? 'Đã Điểm Danh' : 'Điểm Danh'}
                  </button>

                  <button
                    onClick={() => {
                      setTempName(userProfile.username);
                      setIsEditingName(true);
                    }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.06)',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    <Edit3 size={13} color="#f59e0b" /> Đổi Đạo Hiệu
                  </button>
                </div>
              </div>
            ) : isMounted && !isLoggedIn ? (
              <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <button
                  onClick={() => { setIsMobileMenuOpen(false); setIsAuthModalOpen(true); }}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    border: 'none',
                    color: '#000',
                    fontSize: '14px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 0 20px rgba(245,158,11,0.35)',
                  }}
                >
                  <LogIn size={16} /> Đăng Nhập / Đăng Ký
                </button>
              </div>
            ) : null}

            {/* Category Switcher */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
                Thể Loại
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                {[
                  { key: 'all', label: 'Tất Cả' },
                  { key: 'anime', label: 'Anime' },
                  { key: 'hh3d', label: 'HH3D' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => { handleToggleCategory(key as 'hh3d' | 'anime'); setActiveCategory(key as 'hh3d' | 'anime' | 'all'); setIsMobileMenuOpen(false); }}
                    style={{
                      padding: '8px 4px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 800,
                      border: 'none',
                      cursor: 'pointer',
                      background: activeCategory === key ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255,255,255,0.06)',
                      color: activeCategory === key ? '#000' : '#94a3b8',
                      transition: 'all 0.2s',
                      boxShadow: activeCategory === key ? '0 0 12px rgba(245,158,11,0.4)' : 'none',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation Links */}
            <nav style={{ padding: '12px 12px', flex: 1 }}>
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', padding: '4px 8px', marginBottom: '6px' }}>
                Điều Hướng
              </div>
              {[
                { href: '/', icon: <Flame size={16} />, label: 'Trang Chủ' },
                { href: '/schedule', icon: <Calendar size={16} />, label: 'Lịch Chiếu Tuần' },
                { href: '/watchlist', icon: <Bookmark size={16} />, label: `Thư Viện (${isLoggedIn ? watchlist.length : 0})` },
                { href: '/history', icon: <History size={16} />, label: 'Lịch Sử Xem' },
                { href: '/ranking', icon: <Swords size={16} />, label: 'Bảng Xếp Hạng Tu Tiên' },
              ].map(({ href, icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '11px 8px',
                    borderRadius: '10px',
                    color: '#cbd5e1',
                    fontSize: '14px',
                    fontWeight: 700,
                    textDecoration: 'none',
                    transition: 'all 0.15s',
                    marginBottom: '2px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(245,158,11,0.1)';
                    e.currentTarget.style.color = '#f59e0b';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#cbd5e1';
                  }}
                >
                  <span style={{ color: '#f59e0b', flexShrink: 0 }}>{icon}</span>
                  {label}
                </Link>
              ))}

              {/* Search */}
              <button
                onClick={() => { setIsMobileMenuOpen(false); setIsSearchModalOpen(true); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '11px 8px',
                  borderRadius: '10px',
                  color: '#cbd5e1',
                  fontSize: '14px',
                  fontWeight: 700,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  marginBottom: '2px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(245,158,11,0.1)';
                  e.currentTarget.style.color = '#f59e0b';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#cbd5e1';
                }}
              >
                <span style={{ color: '#f59e0b', flexShrink: 0 }}><Search size={16} /></span>
                Tìm Kiếm Phim
              </button>
            </nav>

            {/* Logout / Footer */}
            {isMounted && isLoggedIn && (
              <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <button
                  onClick={() => { setIsMobileMenuOpen(false); logoutUser(); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: 'rgba(239,68,68,0.08)',
                    border: 'none',
                    color: '#f87171',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <LogOut size={15} /> Đăng Xuất
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </header>
    {pathname !== '/' && (
      <div style={{ height: '64px', width: '100%', flexShrink: 0 }} aria-hidden="true" />
    )}
  </>
);
};
