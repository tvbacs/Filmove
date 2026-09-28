'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { History, Play, Trash2, ArrowRight, CheckSquare, Square, Check, X } from 'lucide-react';
import { normalizeMovieTitle } from '@/services/movieApi';

export default function HistoryPage() {
  const router = useRouter();
  const { watchHistory, removeHistoryItem, removeMultipleHistoryItems, clearAllHistory } = useUser();
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  // Tạo key định danh cho từng bản ghi lịch sử
  const getItemKey = (movieSlug: string, episodeNumber: number) => `${movieSlug}-${episodeNumber}`;

  // Chọn / Bỏ chọn 1 phim
  const toggleSelectItem = (key: string) => {
    setSelectedKeys((prev) => 
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // Chọn tất cả
  const handleSelectAll = () => {
    if (selectedKeys.length === watchHistory.length) {
      setSelectedKeys([]);
    } else {
      setSelectedKeys(watchHistory.map((item) => getItemKey(item.movieSlug, item.episodeNumber)));
    }
  };

  // Xóa các phim đã chọn
  const handleDeleteSelected = () => {
    if (selectedKeys.length === 0) return;
    if (confirm(`Bạn có chắc chắn muốn xóa ${selectedKeys.length} phim đã chọn khỏi lịch sử?`)) {
      const itemsToDelete = watchHistory
        .filter((item) => selectedKeys.includes(getItemKey(item.movieSlug, item.episodeNumber)))
        .map((item) => ({ movieSlug: item.movieSlug, episodeNumber: item.episodeNumber }));
      
      removeMultipleHistoryItems(itemsToDelete);
      setSelectedKeys([]);
      setIsSelectMode(false);
    }
  };

  // Xóa toàn bộ lịch sử
  const handleClearAll = () => {
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử xem không?')) {
      clearAllHistory();
      setSelectedKeys([]);
      setIsSelectMode(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header Bar - Căn giữa tiêu đề & Tối giản */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        borderBottom: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
        paddingBottom: '24px',
        marginBottom: '32px',
        gap: '14px',
      }}>
        <div>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 900,
            color: 'var(--text-primary, #ffffff)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom: '6px',
          }}>
            Lịch Sử Xem Phim
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary, #94a3b8)', margin: 0 }}>
            Tiến độ xem dở các tập phim gần đây ({watchHistory.length} phim)
          </p>
        </div>

        {/* Action Buttons */}
        {watchHistory.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '6px' }}>
            {/* Nút bật/tắt chế độ chọn nhiều */}
            <button
              onClick={() => {
                setIsSelectMode(!isSelectMode);
                setSelectedKeys([]);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: 'var(--radius-sm, 6px)',
                background: isSelectMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                color: isSelectMode ? '#ffffff' : 'var(--text-secondary, #cbd5e1)',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {isSelectMode ? <X size={14} /> : <CheckSquare size={14} />}
              <span>{isSelectMode ? 'Hủy Chọn' : 'Chọn Phim Để Xóa'}</span>
            </button>

            {/* Nút xóa các mục đã chọn (khi ở chế độ chọn) */}
            {isSelectMode && (
              <>
                <button
                  onClick={handleSelectAll}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-sm, 6px)',
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: 'none',
                    color: '#fff',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <span>{selectedKeys.length === watchHistory.length ? 'Bỏ Chọn Hết' : 'Chọn Tất Cả'}</span>
                </button>

                <button
                  onClick={handleDeleteSelected}
                  disabled={selectedKeys.length === 0}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm, 6px)',
                    background: selectedKeys.length > 0 ? 'rgba(239, 68, 68, 0.9)' : 'rgba(239, 68, 68, 0.2)',
                    border: 'none',
                    color: selectedKeys.length > 0 ? '#fff' : '#f87171',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: selectedKeys.length > 0 ? 'pointer' : 'not-allowed',
                    opacity: selectedKeys.length > 0 ? 1 : 0.6,
                    transition: 'all 0.2s',
                    boxShadow: selectedKeys.length > 0 ? '0 0 15px rgba(239, 68, 68, 0.4)' : 'none',
                  }}
                >
                  <Trash2 size={14} /> Xóa ({selectedKeys.length}) Phim Đã Chọn
                </button>
              </>
            )}

            {/* Nút Xóa Toàn Bộ */}
            {!isSelectMode && (
              <button
                onClick={handleClearAll}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm, 6px)',
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: 'none',
                  color: '#f87171',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.22)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)')}
              >
                <Trash2 size={14} /> Xóa Toàn Bộ
              </button>
            )}
          </div>
        )}
      </div>

      {/* History Items Grid */}
      {watchHistory.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          background: 'rgba(255, 255, 255, 0.04)',
          borderRadius: 'var(--radius-xl)',
          border: 'none',
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
        }}>
          <History size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>
            Bạn chưa xem bộ phim nào gần đây
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Hãy chọn một bộ phim hấp dẫn để bắt đầu theo dõi tiến độ xem nhé!
          </p>
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 24px',
              borderRadius: '999px',
              background: '#06b6d4',
              color: '#000',
              fontWeight: 800,
              fontSize: '13px',
              textDecoration: 'none',
            }}
          >
            Khám Phá Phim Ngay
          </Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '16px',
        }}>
          {watchHistory.map((item) => {
            const itemKey = getItemKey(item.movieSlug, item.episodeNumber);
            const isSelected = selectedKeys.includes(itemKey);

            return (
              <div
                key={itemKey}
                onClick={() => {
                  if (isSelectMode) {
                    toggleSelectItem(itemKey);
                  } else {
                    router.push(`/watch/${item.movieSlug}/tap-${item.episodeNumber}`);
                  }
                }}
                style={{
                  display: 'flex',
                  gap: '14px',
                  padding: '14px',
                  borderRadius: 'var(--radius-lg, 16px)',
                  background: isSelected ? 'rgba(245, 158, 11, 0.12)' : 'var(--bg-card, #1F1F1F)',
                  border: isSelected ? '1px solid rgba(245, 158, 11, 0.4)' : 'none',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                  alignItems: 'center',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isSelectMode) {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.background = 'var(--bg-card-hover, #292929)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.6)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelectMode) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.background = isSelected ? 'rgba(245, 158, 11, 0.12)' : 'var(--bg-card, #1F1F1F)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.4)';
                  }
                }}
              >
                {/* Selection Checkbox (khi ở chế độ chọn nhiều) */}
                {isSelectMode && (
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: isSelected ? 'var(--primary, #0680FF)' : 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.2s',
                  }}>
                    {isSelected && <Check size={15} color="#ffffff" strokeWidth={3} />}
                  </div>
                )}

                {/* Poster Thumbnail */}
                <div style={{
                  width: '70px',
                  height: '95px',
                  borderRadius: '8px',
                  backgroundImage: `url(${item.posterUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundColor: '#181818',
                  flexShrink: 0,
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                }}>
                  {!isSelectMode && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(0,0,0,0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '8px',
                        transition: 'background 0.2s',
                      }}
                    >
                      <div style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        background: 'rgba(0, 0, 0, 0.65)',
                        backdropFilter: 'blur(6px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
                      }}>
                        <Play size={12} fill="#ffffff" color="#ffffff" style={{ marginLeft: '1px' }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '2px' }}>
                    <h4 style={{
                      fontSize: '14px',
                      fontWeight: 800,
                      color: 'var(--text-primary, #ffffff)',
                      lineHeight: 1.3,
                      margin: 0,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {normalizeMovieTitle(item.movieSlug, item.movieTitle)}
                    </h4>

                    {/* Nút Xóa Từng Phim */}
                    {!isSelectMode && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeHistoryItem(item.movieSlug, item.episodeNumber);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted, #64748b)',
                          cursor: 'pointer',
                          padding: '4px',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#f87171';
                          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'var(--text-muted, #64748b)';
                          e.currentTarget.style.background = 'none';
                        }}
                        title="Xóa phim này khỏi lịch sử"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--text-secondary, #94a3b8)', fontWeight: 600, marginBottom: '6px' }}>
                    <span style={{ color: 'var(--text-primary, #ffffff)', fontWeight: 700 }}>Tập {item.episodeNumber}</span>
                    {' '}• Đã xem {Math.floor(item.currentTimeSeconds / 60)} phút
                  </div>

                  {/* Progress Bar */}
                  <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${Math.min(100, Math.round((item.currentTimeSeconds / (item.durationSeconds || 1)) * 100))}%`,
                      height: '100%',
                      background: '#ffffff',
                      borderRadius: '2px',
                      boxShadow: '0 0 6px rgba(255, 255, 255, 0.4)',
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
