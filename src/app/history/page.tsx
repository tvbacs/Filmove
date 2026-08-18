'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { History, Play, Trash2, ArrowRight, CheckSquare, Square, Check, X } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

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
      {/* Header Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        paddingBottom: '20px',
        marginBottom: '32px',
        flexWrap: 'wrap',
        gap: '14px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(6, 182, 212, 0.4)',
          }}>
            <History size={22} color="#000" />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', letterSpacing: '-0.3px' }}>
              Lịch Sử Xem Phim
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Tiến độ xem dở các tập phim gần đây ({watchHistory.length} tập)
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        {watchHistory.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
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
                borderRadius: 'var(--radius-sm)',
                background: isSelectMode ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                border: isSelectMode ? '1px solid #f59e0b' : 'none',
                color: isSelectMode ? '#f59e0b' : '#cbd5e1',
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
                    borderRadius: 'var(--radius-sm)',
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
                    borderRadius: 'var(--radius-sm)',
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
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(239, 68, 68, 0.14)',
                  border: 'none',
                  color: '#f87171',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.14)')}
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
                  borderRadius: 'var(--radius-lg)',
                  background: isSelected ? 'rgba(245, 158, 11, 0.12)' : '#161616',
                  border: 'none',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                  alignItems: 'center',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (!isSelectMode) {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.8), 0 0 16px rgba(245, 158, 11, 0.15)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelectMode) {
                    e.currentTarget.style.transform = 'translateY(0)';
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
                    background: isSelected ? '#f59e0b' : 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.2s',
                  }}>
                    {isSelected && <Check size={16} color="#000" strokeWidth={3} />}
                  </div>
                )}

                {/* Poster Thumbnail */}
                <div style={{
                  width: '74px',
                  height: '100px',
                  borderRadius: '8px',
                  backgroundImage: `url(${item.posterUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundColor: '#000',
                  flexShrink: 0,
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  {!isSelectMode && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(0,0,0,0.35)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '8px',
                        transition: 'background 0.2s',
                      }}
                    >
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 12px rgba(245, 158, 11, 0.7)',
                      }}>
                        <Play size={14} fill="#000" color="#000" style={{ marginLeft: '1px' }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                    <h4 style={{
                      fontSize: '14px',
                      fontWeight: 800,
                      color: '#fff',
                      lineHeight: 1.3,
                      marginBottom: '4px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {item.movieTitle}
                    </h4>

                    {/* Nút Xóa Từng Phim (1-Click Trash Icon) khi không ở chế độ chọn nhiều */}
                    {!isSelectMode && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeHistoryItem(item.movieSlug, item.episodeNumber);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#94a3b8',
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
                          e.currentTarget.style.color = '#94a3b8';
                          e.currentTarget.style.background = 'none';
                        }}
                        title="Xóa phim này khỏi lịch sử"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>

                  <div style={{ fontSize: '12px', color: '#f59e0b', fontWeight: 700, marginBottom: '6px' }}>
                    Tập {item.episodeNumber} • Đã xem {Math.floor(item.currentTimeSeconds / 60)} phút
                  </div>

                  {/* Progress Bar */}
                  <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${Math.min(100, Math.round((item.currentTimeSeconds / (item.durationSeconds || 1)) * 100))}%`,
                      height: '100%',
                      background: 'linear-gradient(to right, #f59e0b, #fbbf24)',
                      boxShadow: '0 0 8px rgba(245, 158, 11, 0.6)',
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
