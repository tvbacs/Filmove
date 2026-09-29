'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { normalizeMovieTitle } from '@/services/movieApi';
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
  Bell,
  Camera,
  Pencil,
  Check,
  Square,
  SlidersHorizontal,
  Shield
} from 'lucide-react';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    isAdmin,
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
  const [isScrolled, setIsScrolled] = useState(false);
  const [isGenreOpen, setIsGenreOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileCategoryOpen, setIsMobileCategoryOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const genreRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const mobileCategoryRef = useRef<HTMLDivElement>(null);

  // Desktop Search Dropdown State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const HOT_KEYWORDS = [
    'Đấu Phá Thương Khung',
    'Solo Leveling',
    'Tiên Nghịch',
    'Phàm Nhân Tu Tiên',
    'Thế Giới Hoàn Mỹ',
    'Frieren',
    'Jujutsu Kaisen',
    'One Piece',
  ];

  useEffect(() => {
    setIsMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const rankInfo = getUserRankInfo(userProfile.cultivationExp, userProfile.selectedSystemId);
  const today = isMounted ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date()) : '';
  const isCheckedIn = isMounted && isLoggedIn && userProfile.dailyCheckinDate === today;

  // Search Debounce Effect
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setSearchResults(json.data);
        }
      } catch (err) {
        console.error('Desktop search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (genreRef.current && !genreRef.current.contains(event.target as Node)) {
        setIsGenreOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setIsAccountOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (mobileCategoryRef.current && !mobileCategoryRef.current.contains(event.target as Node)) {
        setIsMobileCategoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleCategory = (cat: 'all' | 'hh3d' | 'anime') => {
    setActiveCategory(cat);
    if (pathname !== '/' && !pathname.startsWith('/filter')) router.push('/');
  };

  return (
    <>
      <header
        className="app-header-bar"
        suppressHydrationWarning
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          width: '100%',
          zIndex: isMobileMenuOpen ? 999999 : 1000,
          backgroundColor: isScrolled ? 'rgba(9, 10, 13, 0.95)' : 'transparent',
          backgroundImage: 'none',
          border: 'none',
          borderBottom: 'none',
          boxShadow: isScrolled ? '0 10px 30px rgba(0, 0, 0, 0.7)' : 'none',
          backdropFilter: isScrolled ? 'blur(16px)' : 'none',
          WebkitBackdropFilter: isScrolled ? 'blur(16px)' : 'none',
          transition: 'background 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease, backdrop-filter 0.35s ease',
        }}
      >
        {/* ================= SINGLE TIER HEADER BAR ================= */}
        <div className="container header-inner-container" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '68px',
          gap: '16px',
        }}>
          {/* LEFT: Logo + Nav Links (Trang chủ, Thể loại, Lịch chiếu, Anime / HH3D) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '38px', flexShrink: 0 }}>
            {/* Logo */}
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '9px', flexShrink: 0 }}>
              <img
                src="/logonobg.png"
                alt="FILMOVE"
                className="header-brand-logo"
                style={{ width: 'auto', objectFit: 'contain', display: 'block' }}
              />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="desktop-left-nav" style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
              {/* Trang chủ */}
              <Link
                href="/"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: '36px',
                  lineHeight: 1,
                  fontSize: '13.5px',
                  fontWeight: pathname === '/' ? 800 : 500,
                  color: pathname === '/' ? '#ffffff' : '#94a3b8',
                  textDecoration: 'none',
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = pathname === '/' ? '#ffffff' : '#94a3b8';
                }}
              >
                Trang chủ
              </Link>

              {/* 2. Lọc phim */}
              <Link
                href="/filter"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: '36px',
                  lineHeight: 1,
                  fontSize: '13.5px',
                  fontWeight: (pathname === '/filter' || pathname.startsWith('/genre')) ? 800 : 500,
                  color: (pathname === '/filter' || pathname.startsWith('/genre')) ? '#ffffff' : '#94a3b8',
                  textDecoration: 'none',
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = (pathname === '/filter' || pathname.startsWith('/genre')) ? '#ffffff' : '#94a3b8';
                }}
              >
                Lọc phim
              </Link>

              {/* 3. Lịch chiếu */}
              <Link
                href="/schedule"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: '36px',
                  lineHeight: 1,
                  fontSize: '13.5px',
                  fontWeight: pathname === '/schedule' ? 800 : 500,
                  color: pathname === '/schedule' ? '#ffffff' : '#94a3b8',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = pathname === '/schedule' ? '#ffffff' : '#94a3b8';
                }}
              >
                Lịch chiếu
              </Link>

              {/* 4. Nút chọn Anime / HH3D */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: '36px',
                  lineHeight: 1,
                  background: 'transparent',
                  padding: '0',
                  gap: '4px',
                }}
              >
                <button
                  suppressHydrationWarning
                  onClick={() => handleToggleCategory('anime')}
                  style={{
                    padding: '2px 4px',
                    fontSize: '13.5px',
                    fontWeight: activeCategory === 'anime' ? 800 : 500,
                    color: activeCategory === 'anime' ? '#ffffff' : '#94a3b8',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'color 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = activeCategory === 'anime' ? '#ffffff' : '#94a3b8';
                  }}
                >
                  Anime
                </button>

                <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11px' }}>/</span>

                <button
                  suppressHydrationWarning
                  onClick={() => handleToggleCategory('hh3d')}
                  style={{
                    padding: '2px 4px',
                    fontSize: '13.5px',
                    fontWeight: activeCategory === 'hh3d' ? 800 : 500,
                    color: activeCategory === 'hh3d' ? '#ffffff' : '#94a3b8',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'color 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = activeCategory === 'hh3d' ? '#ffffff' : '#94a3b8';
                  }}
                >
                  HH3D
                </button>
              </div>
            </nav>
          </div>

          {/* RIGHT: Search Box + Bookmark Icon + Check-in Icon + User Profile Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Search Box ngay bên phải trên Desktop */}
            <div
              ref={searchContainerRef}
              className="header-search-bar desktop-search-bar"
              style={{
                position: 'relative',
                width: '250px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: isSearchOpen ? 'rgba(15, 17, 24, 0.95)' : 'rgba(255, 255, 255, 0.1)',
                  border: isSearchOpen ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid rgba(255, 255, 255, 0.12)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  borderRadius: '20px',
                  padding: '0 14px',
                  height: '36px',
                  width: '100%',
                  boxSizing: 'border-box',
                  transition: 'all 0.25s ease',
                  boxShadow: isSearchOpen ? '0 8px 24px rgba(0, 0, 0, 0.6)' : 'none',
                }}
              >
                <Search size={14} color={isSearchOpen ? '#0680FF' : '#94a3b8'} style={{ flexShrink: 0 }} />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (!isSearchOpen) setIsSearchOpen(true);
                  }}
                  onFocus={() => setIsSearchOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setIsSearchOpen(false);
                      searchInputRef.current?.blur();
                    } else if (e.key === 'Enter') {
                      if (searchResults.length > 0) {
                        router.push(`/movie/${searchResults[0].slug}`);
                        setIsSearchOpen(false);
                        searchInputRef.current?.blur();
                      }
                    }
                  }}
                  placeholder="Tìm kiếm anime, phim..."
                  suppressHydrationWarning
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#ffffff',
                    fontSize: '13px',
                    minWidth: 0,
                  }}
                />
                {isSearching && (
                  <div
                    style={{
                      width: '13px',
                      height: '13px',
                      border: '2px solid rgba(6, 128, 255, 0.3)',
                      borderTopColor: 'var(--primary, #0680FF)',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                      flexShrink: 0,
                    }}
                  />
                )}
                {searchQuery && !isSearching && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchQuery('');
                      setSearchResults([]);
                      searchInputRef.current?.focus();
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#94a3b8',
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Live Autocomplete Dropdown */}
              {isSearchOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    width: '340px',
                    background: 'rgba(18, 20, 24, 0.98)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 18px 45px rgba(0, 0, 0, 0.95), 0 0 25px rgba(6, 128, 255, 0.12)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    zIndex: 999999,
                    maxHeight: '440px',
                    overflowY: 'auto',
                    padding: '10px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  {!searchQuery.trim() && (
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: 'var(--primary, #0680FF)',
                          marginBottom: '8px',
                          padding: '0 4px',
                        }}
                      >
                        <Flame size={13} color="var(--primary, #0680FF)" />
                        <span>Từ khóa tìm kiếm hot:</span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {HOT_KEYWORDS.map((kw) => (
                          <button
                            key={kw}
                            onClick={() => {
                              setSearchQuery(kw);
                              searchInputRef.current?.focus();
                            }}
                            style={{
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: 'none',
                              color: '#cbd5e1',
                              padding: '4px 9px',
                              borderRadius: '6px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'var(--primary-subtle, rgba(6, 128, 255, 0.15))';
                              e.currentTarget.style.color = 'var(--primary, #0680FF)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                              e.currentTarget.style.color = '#cbd5e1';
                            }}
                          >
                            {kw}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {searchResults.slice(0, 7).map((movie) => (
                        <Link
                          key={movie.id || movie.slug}
                          href={`/movie/${movie.slug}`}
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery('');
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '6px 8px',
                            borderRadius: '8px',
                            background: 'transparent',
                            textDecoration: 'none',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <img
                            src={movie.posterUrl || movie.backdropUrl}
                            alt=""
                            style={{
                              width: '34px',
                              height: '46px',
                              borderRadius: '4px',
                              objectFit: 'cover',
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                              fontSize: '12.5px',
                              fontWeight: 700,
                              color: '#ffffff',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              lineHeight: 1.3,
                            }}>
                              {normalizeMovieTitle(movie.slug, movie.title)}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                              <span style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 800 }}>
                                ★ {movie.rating || 9.5}
                              </span>
                              <span style={{ fontSize: '10px', color: '#94a3b8' }}>
                                {movie.releaseYear || 2024}
                              </span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {searchQuery.trim() && !isSearching && searchResults.length === 0 && (
                    <div style={{ padding: '16px 8px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                      Không tìm thấy phim phù hợp
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Category Dropdown Selector (Anime / HH3D / Tất Cả) */}
            <div ref={mobileCategoryRef} className="mobile-only-category-dropdown" style={{ position: 'relative' }}>
              <button
                onClick={() => setIsMobileCategoryOpen(!isMobileCategoryOpen)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  height: '36px',
                  padding: '0 10px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: 'none',
                  color: 'var(--primary, #0680FF)',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                title="Chọn thể loại: Anime / Hoạt Hình 3D"
              >
                <span>{activeCategory === 'anime' ? 'Anime' : activeCategory === 'hh3d' ? 'HH3D' : 'Tất Cả'}</span>
                <ChevronDown size={13} color="var(--primary, #0680FF)" style={{ transform: isMobileCategoryOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>

              {isMobileCategoryOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '160px',
                    background: '#15171e',
                    borderRadius: '8px',
                    boxShadow: '0 12px 36px rgba(0,0,0,0.9)',
                    padding: '6px',
                    zIndex: 999999,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    border: 'none',
                    backdropFilter: 'blur(16px)',
                  }}
                >
                  <button
                    onClick={() => {
                      handleToggleCategory('anime');
                      setIsMobileCategoryOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      fontSize: '12.5px',
                      fontWeight: activeCategory === 'anime' ? 800 : 600,
                      color: activeCategory === 'anime' ? 'var(--primary, #0680FF)' : '#cbd5e1',
                      background: activeCategory === 'anime' ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span>Anime Nhật Bản</span>
                    {activeCategory === 'anime' && <Check size={14} color="var(--primary, #0680FF)" />}
                  </button>

                  <button
                    onClick={() => {
                      handleToggleCategory('hh3d');
                      setIsMobileCategoryOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      fontSize: '12.5px',
                      fontWeight: activeCategory === 'hh3d' ? 800 : 600,
                      color: activeCategory === 'hh3d' ? 'var(--primary, #0680FF)' : '#cbd5e1',
                      background: activeCategory === 'hh3d' ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span>Hoạt Hình 3D</span>
                    {activeCategory === 'hh3d' && <Check size={14} color="var(--primary, #0680FF)" />}
                  </button>

                  <button
                    onClick={() => {
                      handleToggleCategory('all');
                      setIsMobileCategoryOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      fontSize: '12.5px',
                      fontWeight: activeCategory === 'all' ? 800 : 600,
                      color: activeCategory === 'all' ? 'var(--primary, #0680FF)' : '#cbd5e1',
                      background: activeCategory === 'all' ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span>Tất Cả Phim</span>
                    {activeCategory === 'all' && <Check size={14} color="var(--primary, #0680FF)" />}
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Search Button */}
            <button
              onClick={() => setIsSearchModalOpen(true)}
              className="mobile-only-search-btn"
              style={{
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '6px',
                border: 'none',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#e2e8f0',
                cursor: 'pointer',
              }}
              title="Tìm kiếm"
            >
              <Search size={16} />
            </button>

            {/* Bookmark / Watchlist (Chỉ chừa Icon) */}
            <button
              suppressHydrationWarning
              onClick={() => {
                requireAuth(() => {
                  router.push('/watchlist');
                }, 'Vui lòng đăng nhập để xem thư viện phim đã lưu!');
              }}
              className="desktop-only-icon"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                color: '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                transition: 'all 0.2s ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
                e.currentTarget.style.color = 'var(--primary, #0680FF)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.color = '#e2e8f0';
              }}
              title="Phim đã lưu"
            >
              <Bookmark size={16} />
              {isLoggedIn && watchlist.length > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    background: 'var(--primary, #0680FF)',
                    color: '#ffffff',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    padding: '1px 5px',
                    borderRadius: '4px',
                    lineHeight: 1.2,
                  }}
                >
                  {watchlist.length}
                </span>
              )}
            </button>

            {/* Điểm danh Checkin (Chỉ chừa Icon) */}
            <button
              suppressHydrationWarning
              onClick={checkInToday}
              disabled={isCheckedIn}
              className="desktop-only-icon"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                color: isCheckedIn ? '#10b981' : '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: isCheckedIn ? 'default' : 'pointer',
                position: 'relative',
                transition: 'all 0.2s ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                if (!isCheckedIn) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
                  e.currentTarget.style.color = 'var(--primary, #0680FF)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isCheckedIn) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = '#e2e8f0';
                }
              }}
              title={isCheckedIn ? 'Hôm nay đã điểm danh (+50 EXP)' : 'Điểm danh nhận +50 EXP'}
            >
              <CalendarCheck size={16} color={isCheckedIn ? '#10b981' : 'currentColor'} />
              {!isCheckedIn && (
                <span
                  style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: 'var(--primary, #0680FF)',
                  }}
                />
              )}
            </button>

            {/* Nút Admin trên Desktop Header (Khi là Admin) - Icon duy nhất, phong cách tối giản */}
            {isMounted && isAdmin && (
              <Link
                href="/admin"
                className="desktop-only-icon"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '34px',
                  borderRadius: '6px',
                  background: pathname === '/admin' ? 'var(--primary-subtle, rgba(6, 128, 255, 0.15))' : 'rgba(255, 255, 255, 0.08)',
                  border: 'none',
                  color: pathname === '/admin' ? 'var(--primary, #0680FF)' : '#e2e8f0',
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
                  e.currentTarget.style.color = 'var(--primary, #0680FF)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = pathname === '/admin' ? 'var(--primary-subtle, rgba(6, 128, 255, 0.15))' : 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = pathname === '/admin' ? 'var(--primary, #0680FF)' : '#e2e8f0';
                }}
                title="Bảng Quản Trị (Admin Dashboard)"
                aria-label="Bảng Quản Trị"
              >
                <Shield size={16} />
              </Link>
            )}

            {/* User Account Profile Pill / Login Button */}
            <div className="desktop-only-user">
              {isMounted && (!isLoggedIn || !userProfile.username) ? (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  title="Đăng Nhập"
                  aria-label="Đăng Nhập"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    borderRadius: '6px',
                    background: '#0680FF',
                    color: '#ffffff',
                    cursor: 'pointer',
                    border: 'none',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box',
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#006ce6';
                    e.currentTarget.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#0680FF';
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  <LogIn size={17} color="#ffffff" />
                </button>
              ) : isMounted && isLoggedIn && userProfile.username ? (
                <div ref={accountRef} style={{ position: 'relative' }}>
                  <div
                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      height: '36px',
                      minHeight: '36px',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '0 4px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      boxSizing: 'border-box',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1';
                    }}
                  >
                    <UserAvatar
                      avatarUrl={userProfile.avatar}
                      username={userProfile.username}
                      frameId={userProfile.avatarFrameId}
                      size={28}
                      showGlow={false}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0px' }}>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#ffffff',
                          maxWidth: '100px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          lineHeight: 1.2,
                        }}
                      >
                        {userProfile.nickname || userProfile.username}
                      </span>
                      <span style={{ fontSize: '9.5px', color: '#f59e0b', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '2px' }}>
                        {rankInfo.currentTier.name || 'Thành viên'} <ChevronDown size={9} color="#f59e0b" />
                      </span>
                    </div>
                  </div>

                  {/* Dropdown Menu Tài Khoản */}
                  {isAccountOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        right: 0,
                        width: '260px',
                        background: '#15171e',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 18px 45px rgba(0, 0, 0, 0.95)',
                        padding: '14px',
                        zIndex: 999999,
                        backdropFilter: 'blur(20px)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <UserAvatar
                          avatarUrl={userProfile.avatar}
                          username={userProfile.username}
                          frameId={userProfile.avatarFrameId}
                          size={40}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {userProfile.nickname || userProfile.username}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--primary, #0680FF)', fontWeight: 700 }}>
                            {rankInfo.currentTier.name} • {userProfile.cultivationExp.toLocaleString()} EXP
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {isAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setIsAccountOpen(false)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '8px 10px',
                              borderRadius: '6px',
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                              color: '#f8fafc',
                              fontSize: '12.5px',
                              fontWeight: 700,
                              textDecoration: 'none',
                              marginBottom: '2px',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                              e.currentTarget.style.color = 'var(--primary, #0680FF)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                              e.currentTarget.style.color = '#f8fafc';
                            }}
                          >
                            <Shield size={14} color="var(--primary, #0680FF)" />
                            <span>Bảng Quản Trị (Admin)</span>
                          </Link>
                        )}

                        <button
                          onClick={() => {
                            setIsAccountOpen(false);
                            setIsAvatarModalOpen(true);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            background: 'transparent',
                            border: 'none',
                            color: '#cbd5e1',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                            e.currentTarget.style.color = 'var(--primary, #0680FF)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#cbd5e1';
                          }}
                        >
                          <Square size={14} />
                          <span>Đổi Khung & Avatar</span>
                        </button>

                        <Link
                          href="/cultivation"
                          onClick={() => setIsAccountOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            background: 'transparent',
                            color: '#cbd5e1',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            textDecoration: 'none',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                            e.currentTarget.style.color = 'var(--primary, #0680FF)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#cbd5e1';
                          }}
                        >
                          <Swords size={14} />
                          <span>Hệ Thống Tu Tiên</span>
                        </Link>

                        <Link
                          href="/history"
                          onClick={() => setIsAccountOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            background: 'transparent',
                            color: '#cbd5e1',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            textDecoration: 'none',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                            e.currentTarget.style.color = 'var(--primary, #0680FF)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#cbd5e1';
                          }}
                        >
                          <History size={14} />
                          <span>Lịch Sử Đã Xem</span>
                        </Link>

                        <button
                          onClick={() => {
                            setIsAccountOpen(false);
                            logoutUser();
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            background: 'transparent',
                            border: 'none',
                            color: '#f87171',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            marginTop: '4px',
                            textAlign: 'left',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <LogOut size={14} />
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
              className="mobile-toggle-btn"
              style={{
                display: 'none',
                width: '36px',
                height: '36px',
                borderRadius: '6px',
                border: 'none',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#fff',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* ================= MOBILE DRAWER MENU ================= */}
      {isMounted && isMobileMenuOpen && createPortal(
        <>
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

          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            bottom: 0,
            width: '290px',
            maxWidth: '85vw',
            backgroundColor: '#111216',
            zIndex: 999999,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            boxShadow: '8px 0 32px rgba(0,0,0,0.8)',
            animation: 'slideInLeft 0.25s ease-out',
          }}>
            {/* Header Drawer: Logo & Close */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 18px',
              borderBottom: '1px solid rgba(255,255,255,0.07)',
            }}>
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src="/logonobg.png" alt="FILMOVE" style={{ height: '28px', width: 'auto' }} />
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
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
                      background: 'var(--primary, #0680FF)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 8px rgba(0,0,0,0.8)',
                      zIndex: 10,
                    }}>
                      <Camera size={10} color="#ffffff" />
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
                            border: '1px solid var(--primary, #0680FF)',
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
                            background: 'var(--primary, #0680FF)',
                            border: 'none',
                            borderRadius: '4px',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#ffffff',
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
                          {userProfile.nickname || userProfile.username || 'Đạo Hữu'}
                        </h4>
                        <button
                          onClick={() => {
                            setTempName(userProfile.nickname || userProfile.username || '');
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
                            color: 'var(--primary, #0680FF)',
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
                        color: 'var(--primary, #0680FF)',
                        background: 'var(--primary-subtle, rgba(6, 128, 255, 0.12))',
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
                      <Square size={13} color="var(--primary, #0680FF)" />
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

                  <button
                    onClick={() => { setIsMobileMenuOpen(false); setIsCultivationModalOpen(true); }}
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
                      boxSizing: 'border-box',
                      transition: 'all 0.2s',
                    }}
                  >
                    <Swords size={14} color="var(--primary, #0680FF)" />
                    <span>Đổi Hệ Thống Tu Luyện</span>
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
                    background: '#0680FF',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 0 20px rgba(6, 128, 255, 0.35)',
                  }}
                >
                  <LogIn size={16} /> Đăng Nhập / Đăng Ký
                </button>
              </div>
            ) : null}

            {/* Category Segmented Switcher (Anime / HH3D / Tất Cả) trong Mobile Drawer */}
            <div style={{ padding: '14px 14px 4px 14px' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                background: 'rgba(0, 0, 0, 0.4)',
                borderRadius: '8px',
                padding: '3px',
                gap: '3px',
                border: 'none',
              }}>
                <button
                  onClick={() => {
                    handleToggleCategory('anime');
                    setIsMobileMenuOpen(false);
                  }}
                  style={{
                    padding: '8px 4px',
                    fontSize: '12px',
                    fontWeight: 800,
                    borderRadius: '6px',
                    border: 'none',
                    background: activeCategory === 'anime' ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                    color: activeCategory === 'anime' ? 'var(--primary, #0680FF)' : '#94a3b8',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  Anime
                </button>
                <button
                  onClick={() => {
                    handleToggleCategory('hh3d');
                    setIsMobileMenuOpen(false);
                  }}
                  style={{
                    padding: '8px 4px',
                    fontSize: '12px',
                    fontWeight: 800,
                    borderRadius: '6px',
                    border: 'none',
                    background: activeCategory === 'hh3d' ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                    color: activeCategory === 'hh3d' ? 'var(--primary, #0680FF)' : '#94a3b8',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  HH3D
                </button>
                <button
                  onClick={() => {
                    handleToggleCategory('all');
                    setIsMobileMenuOpen(false);
                  }}
                  style={{
                    padding: '8px 4px',
                    fontSize: '12px',
                    fontWeight: 800,
                    borderRadius: '6px',
                    border: 'none',
                    background: activeCategory === 'all' ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                    color: activeCategory === 'all' ? 'var(--primary, #0680FF)' : '#94a3b8',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  Tất Cả
                </button>
              </div>
            </div>

            {/* Nút Mở Bộ Lọc Phim Đa Năng */}
            <div style={{ padding: '8px 14px 4px 14px' }}>
              <Link
                href="/filter"
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 800,
                  textDecoration: 'none',
                  transition: 'background 0.2s',
                }}
              >
                <SlidersHorizontal size={15} color="var(--primary, #0680FF)" />
                <span>Mở Bộ Lọc Phim Đa Năng</span>
              </Link>
            </div>

            {/* Nút Bảng Quản Trị trong Mobile Drawer (Khi là Admin) */}
            {isMounted && isAdmin && (
              <div style={{ padding: '4px 14px 4px 14px' }}>
                <Link
                  href="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    color: '#f8fafc',
                    fontSize: '13px',
                    fontWeight: 800,
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Shield size={16} color="var(--primary, #0680FF)" />
                    <span>Bảng Quản Trị Website</span>
                  </div>
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 900,
                    padding: '2px 7px',
                    borderRadius: '4px',
                    background: 'var(--primary, #0680FF)',
                    color: '#fff',
                    letterSpacing: '0.5px',
                  }}>
                    ADMIN
                  </span>
                </Link>
              </div>
            )}

            {/* Subheading: ĐIỀU HƯỚNG */}
            <div style={{
              fontSize: '10.5px',
              fontWeight: 800,
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
              padding: '12px 18px 4px 18px',
            }}>
              Điều Hướng
            </div>

            {/* Mobile Nav Links với Icon Sinh Động */}
            <nav style={{ padding: '4px 12px', display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
              {[
                { href: '/', label: 'Trang Chủ', icon: <Flame size={17} color="#94a3b8" /> },
                { href: '/filter', label: 'Bộ Lọc Phim', icon: <SlidersHorizontal size={17} color="#94a3b8" /> },
                { href: '/schedule', label: 'Lịch Chiếu Tuần', icon: <Calendar size={17} color="#94a3b8" /> },
                { href: '/watchlist', label: `Thư Viện Phim (${isLoggedIn ? watchlist.length : 0})`, icon: <Bookmark size={17} color="#94a3b8" /> },
                { href: '/history', label: 'Lịch Sử Xem', icon: <History size={17} color="#94a3b8" /> },
                { href: '/cultivation', label: 'Bảng Xếp Hạng Tu Tiên', icon: <Swords size={17} color="#94a3b8" /> },
                ...(isAdmin
                  ? [{ href: '/admin', label: 'Bảng Quản Trị (Admin)', icon: <Shield size={17} color="var(--primary, #0680FF)" /> }]
                  : [{ href: '/admin', label: 'Quản Trị Viên (Admin)', icon: <Shield size={17} color="#94a3b8" /> }]
                ),
              ].map(({ href, label, icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    textDecoration: 'none',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px' }}>
                    {icon}
                  </span>
                  <span>{label}</span>
                </Link>
              ))}
            </nav>

            {/* Mobile Bottom: Đăng Xuất (khi đã login) */}
            {isLoggedIn && (
              <div style={{ padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 'auto' }}>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logoutUser();
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '10px',
                    borderRadius: '8px',
                    background: 'rgba(239, 68, 68, 0.12)',
                    border: 'none',
                    color: '#f87171',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  <LogOut size={15} />
                  <span>Đăng Xuất</span>
                </button>
              </div>
            )}
          </div>
        </>
      , document.body)}

      {pathname !== '/' && (
        <div style={{ height: '68px', width: '100%', flexShrink: 0 }} aria-hidden="true" />
      )}
    </>
  );
};
