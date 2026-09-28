'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { Search, X, Star, Flame, Filter, ArrowRight, History } from 'lucide-react';

export const SearchModal: React.FC = () => {
  const { isSearchModalOpen, setIsSearchModalOpen } = useUser();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const hotKeywords = [
    'Thanh Gươm Diệt Quỷ',
    'Đấu Phá Thương Khung',
    'Solo Leveling',
    'Tiên Nghịch',
    'Phàm Nhân Tu Tiên',
    'Thế Giới Hoàn Mỹ',
    'Frieren',
    'Jujutsu Kaisen',
  ];

  // Đọc lịch sử tìm kiếm từ localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('filmove_search_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSearchHistory(parsed);
        }
      }
    } catch {}
  }, [isSearchModalOpen]);

  // Thêm từ khóa vào lịch sử
  const addToHistory = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 10);
      try {
        localStorage.setItem('filmove_search_history', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Xóa 1 từ khóa khỏi lịch sử
  const removeFromHistory = (e: React.MouseEvent, itemToRemove: string) => {
    e.stopPropagation();
    setSearchHistory((prev) => {
      const updated = prev.filter((item) => item !== itemToRemove);
      try {
        localStorage.setItem('filmove_search_history', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Xóa toàn bộ lịch sử tìm kiếm
  const clearAllHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory([]);
    try {
      localStorage.removeItem('filmove_search_history');
    } catch {}
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isSearchModalOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isSearchModalOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchModalOpen) {
        setIsSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchModalOpen, setIsSearchModalOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const json = await res.json();
        if (json.success) setResults(json.data);
      } catch (err) {
        console.error('Search error', err);
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isSearchModalOpen) return null;

  return (
    <>
      {/* 1. Backdrop Overlay (Click outside để đóng) */}
      <div
        onClick={() => setIsSearchModalOpen(false)}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.72)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 9999998,
          transition: 'opacity 0.2s ease',
        }}
      />

      {/* 2. KHỐI TÌM KIẾM TRÊN MOBILE: HỘP NỔI BO GÓC TRÒN VÀ CHỪA KHOẢNG CÁCH 2 BÊN */}
      {isMobile ? (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: '68px',
            left: '12px',
            right: '12px',
            width: 'calc(100% - 24px)',
            maxWidth: '480px',
            margin: '0 auto',
            zIndex: 9999999,
            background: '#151518',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95), 0 0 20px rgba(0, 0, 0, 0.6)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'modalFadeDown 0.2s ease-out',
            boxSizing: 'border-box',
          }}
        >
          {/* Thanh Input Hàng Đầu (Icon Lọc + Ô Tìm Kiếm + Nút Đóng) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 14px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            boxSizing: 'border-box',
          }}>
            {/* Nút Bộ Lọc (Icon Phễu) */}
            <button
              onClick={() => {
                setIsSearchModalOpen(false);
                router.push('/filter');
              }}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'background 0.2s',
              }}
              title="Bộ lọc phim"
            >
              <Filter size={18} />
            </button>

            {/* Ô Nhập Tìm Kiếm */}
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              background: '#ffffff',
              borderRadius: '8px',
              padding: '0 10px',
              height: '38px',
              gap: '6px',
              boxSizing: 'border-box',
            }}>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim()) {
                    addToHistory(query);
                  }
                }}
                placeholder="Tìm kiếm phim..."
                style={{
                  flex: 1,
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  color: '#0f172a',
                  fontSize: '13px',
                  fontWeight: 600,
                  width: '100%',
                }}
              />
              {query ? (
                <button
                  onClick={() => setQuery('')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <X size={16} />
                </button>
              ) : null}
              <Search size={17} color="#0f172a" />
            </div>

            {/* Nút Đóng [X] */}
            <button
              onClick={() => setIsSearchModalOpen(false)}
              style={{
                width: '36px',
                height: '36px',
                minWidth: '36px',
                minHeight: '36px',
                maxWidth: '36px',
                maxHeight: '36px',
                aspectRatio: '1 / 1',
                padding: 0,
                boxSizing: 'border-box',
                borderRadius: '50%',
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <X size={20} style={{ flexShrink: 0 }} />
            </button>
          </div>

          {/* Nội dung gợi ý từ khóa hoặc Kết quả tìm kiếm dưới Mobile */}
          <div style={{
            maxHeight: 'min(70vh, 440px)',
            overflowY: 'auto',
            padding: '12px 14px',
            boxSizing: 'border-box',
            WebkitOverflowScrolling: 'touch',
          }}>
            {!query ? (
              <div>
                {/* 1. Lịch sử tìm kiếm trên Mobile */}
                {searchHistory.length > 0 && (
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '11px',
                      fontWeight: 800,
                      color: '#94a3b8',
                      textTransform: 'uppercase',
                      marginBottom: '8px',
                      letterSpacing: '0.4px',
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <History size={13} color="#ffffff" /> Lịch sử tìm kiếm
                      </span>
                      <button
                        onClick={clearAllHistory}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#64748b',
                          fontSize: '11px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: '2px 4px',
                          borderRadius: '4px',
                        }}
                      >
                        Xóa tất cả
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {searchHistory.map((item) => (
                        <div
                          key={item}
                          onClick={() => {
                            setQuery(item);
                            addToHistory(item);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 10px',
                            borderRadius: '999px',
                            background: 'rgba(255, 255, 255, 0.08)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            color: '#e2e8f0',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          <History size={11} color="#94a3b8" />
                          <span>{item}</span>
                          <button
                            onClick={(e) => removeFromHistory(e, item)}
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
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Tìm kiếm thịnh hành trên Mobile */}
                <div>
                  <div style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    letterSpacing: '0.4px',
                  }}>
                    <Flame size={13} color="#f87171" /> Tìm kiếm thịnh hành
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {hotKeywords.map((kw) => (
                      <button
                        key={kw}
                        onClick={() => {
                          setQuery(kw);
                          addToHistory(kw);
                        }}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          background: 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                          color: '#cbd5e1',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={`mob-skeleton-${idx}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: '#18181c',
                      }}
                    >
                      <div
                        style={{
                          width: '40px',
                          height: '54px',
                          borderRadius: '6px',
                          background: 'linear-gradient(90deg, #27272a 25%, #3f3f46 50%, #27272a 75%)',
                          backgroundSize: '200% 100%',
                          animation: 'pulse 1.5s ease-in-out infinite',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ width: '60px', height: '12px', borderRadius: '4px', background: '#27272a', animation: 'pulse 1.5s ease-in-out infinite' }} />
                        <div style={{ width: '80%', height: '14px', borderRadius: '4px', background: '#27272a', animation: 'pulse 1.5s ease-in-out infinite' }} />
                      </div>
                    </div>
                  ))
                ) : results.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                    Không tìm thấy phim với từ khóa &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  results.map((movie) => (
                    <Link
                      key={movie.id}
                      href={`/movie/${movie.slug}`}
                      onClick={() => {
                        addToHistory(query || movie.title);
                        setIsSearchModalOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: '#18181c',
                        border: 'none',
                        textDecoration: 'none',
                      }}
                    >
                      <div style={{
                        width: '40px',
                        height: '54px',
                        borderRadius: '6px',
                        backgroundImage: `url(${movie.posterUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundColor: '#27272a',
                        flexShrink: 0,
                      }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                          <span className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'} style={{ fontSize: '9px', padding: '1px 5px', fontWeight: 800 }}>
                            {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                          </span>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                            {movie.episodes?.length ? `${movie.episodes.length} tập` : 'Đang phát sóng'}
                          </span>
                        </div>
                        <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0 }}>
                          {movie.title}
                        </h4>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--star-yellow, #f59e0b)', fontSize: '12px', fontWeight: 800, flexShrink: 0 }}>
                        <Star size={12} fill="var(--star-yellow, #f59e0b)" color="var(--star-yellow, #f59e0b)" />
                        <span>{movie.rating ? Number(movie.rating).toFixed(1) : '9.0'}</span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* 3. KHỐI TÌM KIẾM TRÊN PC (SPOTLIGHT COMMAND BAR CĂN GIỮA ĐỈNH TRANG) */
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '560px',
            maxWidth: 'calc(100vw - 32px)',
            zIndex: 9999999,
            background: '#141418',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.98), 0 8px 30px rgba(0, 0, 0, 0.8)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: 'min(75vh, 520px)',
            animation: 'modalScaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            boxSizing: 'border-box',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Header Popover: Search Input */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '14px 18px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            background: '#1a1a20',
            flexShrink: 0,
          }}>
            <Search size={18} color="#ffffff" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) {
                  addToHistory(query);
                }
              }}
              placeholder="Tìm kiếm phim, anime, hoạt hình 3D..."
              style={{
                flex: 1,
                background: 'none',
                border: 'none',
                outline: 'none',
                color: '#fff',
                fontSize: '14px',
                fontWeight: 600,
              }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            )}
            <button
              onClick={() => setIsSearchModalOpen(false)}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                borderRadius: '50%',
                width: '26px',
                height: '26px',
                minWidth: '26px',
                minHeight: '26px',
                maxWidth: '26px',
                maxHeight: '26px',
                aspectRatio: '1 / 1',
                padding: 0,
                boxSizing: 'border-box',
                color: '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                marginLeft: '4px',
                flexShrink: 0,
              }}
              title="Đóng tìm kiếm (Esc)"
            >
              <X size={14} style={{ flexShrink: 0 }} />
            </button>
          </div>

          {/* Lịch Sử Tìm Kiếm & Từ Khóa Thịnh Hành (Khi chưa nhập gì) */}
          {!query && (
            <div style={{ padding: '16px 18px', overflowY: 'auto', maxHeight: '340px' }}>
              {/* 1. Lịch sử tìm kiếm trên PC */}
              {searchHistory.length > 0 && (
                <div style={{ marginBottom: '18px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    fontWeight: 800,
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                    letterSpacing: '0.4px',
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <History size={13} color="#ffffff" /> Lịch sử tìm kiếm
                    </span>
                    <button
                      onClick={clearAllHistory}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#64748b',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '2px 4px',
                        borderRadius: '4px',
                        transition: 'color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = '#f87171')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = '#64748b')}
                    >
                      Xóa tất cả
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {searchHistory.map((item) => (
                      <div
                        key={item}
                        onClick={() => {
                          setQuery(item);
                          addToHistory(item);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 12px',
                          borderRadius: '999px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          color: '#e2e8f0',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          userSelect: 'none',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                        }}
                      >
                        <History size={11} color="#94a3b8" />
                        <span>{item}</span>
                        <button
                          onClick={(e) => removeFromHistory(e, item)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#94a3b8',
                            cursor: 'pointer',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginLeft: '2px',
                            borderRadius: '50%',
                            width: '14px',
                            height: '14px',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
                          onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                          title="Xóa từ khóa này"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Tìm kiếm thịnh hành trên PC */}
              <div>
                <div style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  color: '#94a3b8',
                  textTransform: 'uppercase',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  letterSpacing: '0.4px',
                }}>
                  <Flame size={13} color="#f87171" /> Tìm kiếm thịnh hành
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {hotKeywords.map((kw) => (
                    <button
                      key={kw}
                      onClick={() => {
                        setQuery(kw);
                        addToHistory(kw);
                      }}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '999px',
                        background: 'rgba(255, 255, 255, 0.06)',
                        border: '1px solid rgba(255, 255, 255, 0.06)',
                        color: '#cbd5e1',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#cbd5e1';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                      }}
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Link to Filter */}
              <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <Link
                  href="/filter"
                  onClick={() => setIsSearchModalOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#94a3b8',
                    textDecoration: 'none',
                    transition: 'color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Filter size={13} /> Mở bộ lọc nâng cao (3.500+ Phim)
                  </span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          )}

          {/* Results List */}
          {query && (
            <div
              style={{
                padding: '10px',
                overflowY: 'auto',
                flex: 1,
                maxHeight: '380px',
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={`pc-skeleton-${idx}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      width: '100%',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div
                      style={{
                        width: '42px',
                        height: '58px',
                        minWidth: '42px',
                        minHeight: '58px',
                        borderRadius: '6px',
                        background: 'linear-gradient(90deg, #27272a 25%, #3f3f46 50%, #27272a 75%)',
                        backgroundSize: '200% 100%',
                        animation: 'pulse 1.5s ease-in-out infinite',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ width: '80px', height: '14px', borderRadius: '4px', background: '#27272a', animation: 'pulse 1.5s ease-in-out infinite' }} />
                      <div style={{ width: '65%', height: '16px', borderRadius: '4px', background: '#27272a', animation: 'pulse 1.5s ease-in-out infinite' }} />
                      <div style={{ width: '40%', height: '12px', borderRadius: '4px', background: '#27272a', animation: 'pulse 1.5s ease-in-out infinite' }} />
                    </div>
                  </div>
                ))
              ) : results.length === 0 ? (
                <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                  Không tìm thấy phim phù hợp với từ khóa &ldquo;{query}&rdquo;
                </div>
              ) : (
                results.map((movie) => (
                  <Link
                    key={movie.id}
                    href={`/movie/${movie.slug}`}
                    onClick={() => {
                      addToHistory(query || movie.title);
                      setIsSearchModalOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: 'none',
                      transition: 'all 0.15s ease',
                      flexShrink: 0,
                      width: '100%',
                      boxSizing: 'border-box',
                      textDecoration: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
                    }}
                  >
                    {/* Poster thumbnail */}
                    <div style={{
                      width: '42px',
                      height: '58px',
                      minWidth: '42px',
                      minHeight: '58px',
                      borderRadius: '6px',
                      backgroundImage: `url(${movie.posterUrl})`,
                      backgroundColor: '#27272a',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      flexShrink: 0,
                    }} />

                    {/* Title & Metadata */}
                    <div style={{
                      flex: 1,
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'} style={{ fontSize: '9.5px', padding: '1px 5px', fontWeight: 800 }}>
                          {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                        </span>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {movie.episodes?.length ? `${movie.episodes.length} tập` : 'Đang phát'}
                        </span>
                      </div>

                      <div style={{
                        fontSize: '13.5px',
                        fontWeight: 700,
                        color: '#ffffff',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: 1.3,
                      }}>
                        {movie.title}
                      </div>

                      <div style={{
                        fontSize: '11px',
                        color: '#94a3b8',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {movie.originalTitle || movie.genres.slice(0, 2).join(', ')}
                      </div>
                    </div>

                    {/* Rating */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                      color: 'var(--star-yellow, #f59e0b)',
                      fontSize: '12.5px',
                      fontWeight: 800,
                      flexShrink: 0,
                    }}>
                      <Star size={13} fill="var(--star-yellow, #f59e0b)" color="var(--star-yellow, #f59e0b)" />
                      <span>{movie.rating ? Number(movie.rating).toFixed(1) : '9.0'}</span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};
