'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { getUserRankInfo, getAvatarFrame } from '@/data/cultivation';
import { UserAvatar } from '@/components/UserAvatar';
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
  Edit3,
  Square,
  Trophy,
  SlidersHorizontal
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
  const today = isMounted ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date()) : '';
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
      <header
        suppressHydrationWarning
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          width: '100%',
          zIndex: isMobileMenuOpen ? 999999 : 1000,
          backgroundColor: 'var(--bg-primary, #121316)',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          borderBottom: 'none',
          boxShadow: 'none',
        }}
      >
        {/* ================= TẦNG 1: LOGO + SEARCH BOX CẠNH NHAU + USER ACTIONS ================= */}
        <div className="container" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '56px',
          gap: '12px',
        }}>
          {/* LEFT: Logo + Search Box ngay sát cạnh */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 0', minWidth: 0, overflow: 'hidden' }}>
            {/* Logo */}
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '9px', flexShrink: 0 }}>
              <img
                src="/logo.png"
                alt="FILMOVE"
                style={{ height: '34px', width: 'auto', maxHeight: '34px', objectFit: 'contain', display: 'block' }}
              />
            </Link>

            {/* Search Box ngay sát bên phải Logo (Phong cách HHPANDA) - Chỉ hiện trên Desktop */}
            <div
              onClick={() => setIsSearchModalOpen(true)}
              className="header-search-bar desktop-search-bar"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'rgba(255, 255, 255, 0.07)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '24px',
                padding: '7px 16px',
                maxWidth: '360px',
                width: '100%',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                overflow: 'hidden',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(245, 158, 11, 0.5)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.07)';
              }}
            >
              <Search size={15} color="#94a3b8" />
              <span style={{ fontSize: '13px', color: '#94a3b8', userSelect: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Tìm kiếm phim, anime, hoạt hình 3D...
              </span>
            </div>
          </div>

          {/* RIGHT: Bookmark, Check-in, Account Profile (Desktop & Mobile) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            {/* Mobile Category Dropdown Selector (Chỉ hiển thị trên Mobile Header) */}
            <div className="mobile-only-category-dropdown" ref={mobileCategoryRef} style={{ position: 'relative' }}>
              <button
                suppressHydrationWarning
                onClick={() => setIsMobileCategoryOpen(!isMobileCategoryOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  height: '38px',
                  minHeight: '38px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 800,
                  padding: '0 12px',
                  borderRadius: '8px',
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
                      suppressHydrationWarning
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

            {/* Mobile Search Icon Button (Nằm bên phải nút chọn Anime/HH3D trên Mobile) */}
            <button
              suppressHydrationWarning
              onClick={() => setIsSearchModalOpen(true)}
              className="mobile-only-search-btn"
              style={{
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                minWidth: '38px',
                minHeight: '38px',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#cbd5e1',
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
                boxSizing: 'border-box',
                flexShrink: 0,
                transition: 'all 0.2s',
              }}
              title="Tìm kiếm phim"
            >
              <Search size={16} color="#cbd5e1" />
            </button>

            {/* Icon Thư Viện Bookmark (Ẩn trên mobile vì đã có trong menu) */}
          <button
            suppressHydrationWarning
            onClick={() => {
              requireAuth(() => {
                router.push('/watchlist');
              }, 'Vui lòng đăng nhập để xem thư viện phim đã lưu!');
            }}
            className="header-icon-btn desktop-only-icon"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '0 18px',
              minWidth: '110px',
              height: '38px',
              borderRadius: '4px',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(10px)',
              border: 'none',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
              color: '#cbd5e1',
              position: 'relative',
              flexShrink: 0,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.color = '#f59e0b';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.color = '#cbd5e1';
            }}
            title="Thư viện phim đã lưu"
          >
            <Bookmark size={16} />
            <span style={{ fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap' }}>
              Thư Viện
            </span>
            {isLoggedIn && watchlist.length > 0 && (
              <span style={{
                background: '#f59e0b',
                color: '#000',
                fontSize: '11px',
                fontWeight: 900,
                padding: '2px 7px',
                borderRadius: '999px',
                marginLeft: '4px',
                boxShadow: '0 0 6px rgba(245, 158, 11, 0.6)',
              }}>
                {watchlist.length}
              </span>
            )}
          </button>

          {/* Nút Điểm Danh (Ẩn trên mobile vì đã có trong menu) */}
          <button
            suppressHydrationWarning
            onClick={checkInToday}
            disabled={isCheckedIn}
            className="header-icon-btn desktop-only-icon"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '0 18px',
              minWidth: '125px',
              height: '38px',
              borderRadius: '4px',
              background: isCheckedIn ? 'rgba(52, 211, 153, 0.12)' : 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(10px)',
              border: isCheckedIn ? '1px solid rgba(52, 211, 153, 0.25)' : 'none',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
              color: isCheckedIn ? '#34d399' : '#cbd5e1',
              position: 'relative',
              flexShrink: 0,
              cursor: isCheckedIn ? 'default' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isCheckedIn) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                e.currentTarget.style.color = '#f59e0b';
              }
            }}
            onMouseLeave={(e) => {
              if (!isCheckedIn) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.color = '#cbd5e1';
              }
            }}
            title={isCheckedIn ? 'Hôm nay đã điểm danh (+50 EXP)' : 'Điểm danh nhận +50 Tu Vi EXP'}
          >
            <CalendarCheck size={16} color={isCheckedIn ? '#34d399' : 'currentColor'} />
            <span style={{ fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap' }}>
              {isCheckedIn ? 'Đã Điểm Danh' : 'Điểm Danh'}
            </span>
            {!isCheckedIn && (
              <span style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: '#f59e0b',
                boxShadow: '0 0 6px rgba(245, 158, 11, 0.8)',
              }} />
            )}
          </button>

          {/* User Account / Login Button Gated (Ẩn trên Mobile, chỉ hiện trên Desktop) */}
          <div className="desktop-only-user">
            {isMounted && (!isLoggedIn || !userProfile.username) ? (
              /* Khi CHƯA ĐĂNG NHẬP HOẶC CHƯA CÓ PROFILE: Nút Đăng Nhập rộng rãi */
              <button
                suppressHydrationWarning
                onClick={() => setIsAuthModalOpen(true)}
                className="header-login-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '0 20px',
                  minWidth: '125px',
                  height: '38px',
                  borderRadius: '4px',
                  boxSizing: 'border-box',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: '#000',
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
                <LogIn size={16} color="#000" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#000', whiteSpace: 'nowrap' }}>
                  Đăng Nhập
                </span>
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
                    borderRadius: '4px',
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
                  <UserAvatar
                    avatarUrl={userProfile.avatar}
                    username={userProfile.username}
                    frameId={userProfile.avatarFrameId}
                    size={30}
                    showGlow={false}
                  />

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
                        cursor: 'pointer',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                      title="Nhấn để đổi ảnh & khung Avatar"
                    >
                      <UserAvatar
                        avatarUrl={userProfile.avatar}
                        username={userProfile.username}
                        frameId={userProfile.avatarFrameId}
                        size={48}
                        showGlow={true}
                      />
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
                        zIndex: 10,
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
                            placeholder="Nhập tên mới..."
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
                            title="Lưu tên"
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
                    {/* Nút 1: Đổi Khung */}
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
                      <Square size={16} />
                      <span>Đổi Khung</span>
                    </button>

                    {/* Nút 3: Đổi Hệ Thống Tu Luyện (Chuyển đến trang /cultivation) */}
                    <Link
                      href="/cultivation"
                      onClick={() => setIsAccountOpen(false)}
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
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                        boxSizing: 'border-box',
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
                    </Link>

                    {/* Nút 3.5: Bảng Xếp Hạng Tu Tiên */}
                    <Link
                      href="/ranking"
                      onClick={() => setIsAccountOpen(false)}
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
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                        boxSizing: 'border-box',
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
                      <Trophy size={16} />
                      <span>Bảng Xếp Hạng Tu Tiên</span>
                    </Link>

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
            suppressHydrationWarning
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            style={{
              display: 'none',
              width: '38px',
              height: '38px',
              minWidth: '38px',
              minHeight: '38px',
              borderRadius: '8px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#fff',
              flexShrink: 0,
              cursor: 'pointer',
            }}
            className="mobile-toggle-btn"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

      </div>

      {/* ================= TẦNG 2: THANH MENU ĐIỀU HƯỚNG (GỌN GÀNG CÓ BACKGROUND) ================= */}
      <div className="container header-subnav-tier" style={{
        display: 'flex',
        alignItems: 'center',
        paddingTop: '2px',
        paddingBottom: '6px',
      }}>
        {/* Khối Sub-Nav có Background kéo dài hết sang phải container */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          width: '100%',
          background: 'rgba(255, 255, 255, 0.05)',
          border: 'none',
          borderRadius: '4px',
          padding: '4px 10px',
          overflow: 'visible',
          boxSizing: 'border-box',
        }}>
          {/* Trang Chủ */}
          <Link
            href="/"
            className="nav-link-item"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: pathname === '/' ? 800 : 600,
              color: pathname === '/' ? '#f59e0b' : 'var(--text-secondary)',
              padding: '5px 12px',
              borderRadius: '6px',
              background: 'transparent',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
              textDecoration: 'none',
            }}
          >
            <span>Trang Chủ</span>
          </Link>

          {/* Divider */}
          <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: '14px', userSelect: 'none', flexShrink: 0 }}>|</span>

          {/* Thể Loại Mega Dropdown */}
          <div ref={genreRef} style={{ position: 'relative' }}>
            <button
              suppressHydrationWarning
              onClick={() => setIsGenreOpen(!isGenreOpen)}
              className="nav-link-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '13px',
                fontWeight: 600,
                color: isGenreOpen ? '#f59e0b' : 'var(--text-secondary)',
                padding: '5px 12px',
                borderRadius: '6px',
                transition: 'all 0.2s',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Compass size={14} />
              <span>Thể Loại</span>
              <ChevronDown size={13} style={{ transform: isGenreOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {isGenreOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                width: '560px',
                background: '#151821',
                border: 'none',
                borderRadius: '12px',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)',
                padding: '20px',
                zIndex: 120,
                backdropFilter: 'blur(24px)',
              }}>
                {/* Grid 3 Cột Bao Quát */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.1fr 1fr', gap: '18px', marginBottom: '16px' }}>
                  {/* Cột 1: HH3D Trung */}
                  <div>
                    <div style={{ color: '#f59e0b', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.5px' }}>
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
                    <div style={{ color: '#f59e0b', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.5px' }}>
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
                    <div style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.5px' }}>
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
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: '#ffffff',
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
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                >
                  <span>Mở Bộ Lọc Phim Đa Năng (3.500+ Phim)</span>
                  <span>→</span>
                </Link>
              </div>
            )}
          </div>
          {/* Divider */}
          <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: '14px', userSelect: 'none', flexShrink: 0 }}>|</span>

          {/* Lịch Chiếu */}
          <Link
            href="/schedule"
            className="nav-link-item"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: pathname === '/schedule' ? 800 : 600,
              color: pathname === '/schedule' ? '#f59e0b' : 'var(--text-secondary)',
              padding: '5px 12px',
              borderRadius: '6px',
              background: 'transparent',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
              textDecoration: 'none',
            }}
          >
            <Calendar size={13} />
            <span>Lịch Chiếu</span>
          </Link>

          {/* Divider */}
          <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: '14px', userSelect: 'none', flexShrink: 0 }}>|</span>

          {/* Anime | HH3D Toggle Switcher (NẰM BÊN TRÁI CẠNH LỊCH CHIẾU) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.06)',
            borderRadius: '6px',
            padding: '2px 6px',
            gap: '2px',
            marginLeft: '4px',
          }}>
            <button
              suppressHydrationWarning
              onClick={() => handleToggleCategory('anime')}
              style={{
                padding: '3px 8px',
                fontSize: '12px',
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

            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>|</span>

            <button
              suppressHydrationWarning
              onClick={() => handleToggleCategory('hh3d')}
              style={{
                padding: '3px 8px',
                fontSize: '12px',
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
    </header>
      {isMounted && isMobileMenuOpen && createPortal(
        <>
          {/* Backdrop */}
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.8)',
              backdropFilter: 'blur(8px)',
              zIndex: 999998,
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
            zIndex: 999999,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            boxShadow: '8px 0 32px rgba(0,0,0,0.8)',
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
                background: '#111115',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div 
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsAvatarModalOpen(true);
                    }}
                    style={{
                      cursor: 'pointer',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                    title="Nhấn để đổi ảnh & khung Avatar"
                  >
                    <UserAvatar
                      avatarUrl={userProfile.avatar}
                      username={userProfile.username}
                      frameId={userProfile.avatarFrameId}
                      size={48}
                      showGlow={true}
                    />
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
                      zIndex: 10,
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

                {/* Quick Actions: Đổi Khung, Điểm Danh & Đổi Hệ Thống Tu Luyện */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '14px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <button
                      onClick={() => { setIsMobileMenuOpen(false); setIsAvatarModalOpen(true); }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        transition: 'background 0.2s',
                      }}
                    >
                      <Square size={13} color="#f59e0b" />
                      <span>Đổi Khung</span>
                    </button>

                    <button
                      onClick={() => { setIsMobileMenuOpen(false); checkInToday(); }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: isCheckedIn ? 'rgba(255,255,255,0.04)' : 'rgba(16,185,129,0.15)',
                        border: isCheckedIn ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(16,185,129,0.3)',
                        color: isCheckedIn ? '#64748b' : '#34d399',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: isCheckedIn ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                    >
                      <CalendarCheck size={13} /> 
                      <span>{isCheckedIn ? 'Đã Điểm Danh' : 'Điểm Danh (+100 EXP)'}</span>
                    </button>
                  </div>

                  <Link
                    href="/cultivation"
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      textDecoration: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s',
                    }}
                  >
                    <Swords size={14} color="#f59e0b" />
                    <span>Đổi Hệ Thống Tu Luyện</span>
                  </Link>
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

            {/* Navigation Links */}
            <nav style={{ padding: '14px 12px', flex: 1 }}>
              {/* Nút Bộ Lọc Phim Nổi Bật */}
              <div style={{ marginBottom: '14px' }}>
                <Link
                  href="/filter"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#ffffff',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    textDecoration: 'none',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s',
                  }}
                >
                  <SlidersHorizontal size={16} color="#f59e0b" />
                  <span>Mở Bộ Lọc Phim Đa Năng</span>
                </Link>
              </div>

              <div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', padding: '4px 8px', marginBottom: '8px' }}>
                Điều Hướng
              </div>
              {[
                { href: '/', icon: <Flame size={16} />, label: 'Trang Chủ' },
                { href: '/filter', icon: <SlidersHorizontal size={16} />, label: 'Bộ Lọc Phim' },
                { href: '/schedule', icon: <Calendar size={16} />, label: 'Lịch Chiếu Tuần' },
                { href: '/watchlist', icon: <Bookmark size={16} />, label: `Thư Viện Phim (${isLoggedIn ? watchlist.length : 0})` },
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
                    padding: '11px 10px',
                    borderRadius: '10px',
                    color: '#cbd5e1',
                    fontSize: '14px',
                    fontWeight: 700,
                    textDecoration: 'none',
                    transition: 'all 0.15s',
                    marginBottom: '4px',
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
      , document.body)}
      {pathname !== '/' && (
        <div style={{ height: '64px', width: '100%', flexShrink: 0 }} aria-hidden="true" />
      )}
    </>
);
};
