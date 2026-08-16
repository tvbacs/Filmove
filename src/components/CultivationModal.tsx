'use client';

import React, { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { CULTIVATION_SYSTEMS, getUserRankInfo, getCultivationSystem } from '@/data/cultivation';
import { 
  X, 
  Flame, 
  Zap, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  ShieldAlert, 
  Info,
  Scroll,
  Coins
} from 'lucide-react';

export const CultivationModal: React.FC = () => {
  const { 
    userProfile, 
    setCultivationSystem, 
    isCultivationModalOpen, 
    setIsCultivationModalOpen,
    showToast
  } = useUser();

  const [activeTab, setActiveTab] = useState<'hh3d' | 'anime'>('hh3d');
  const [selectedId, setSelectedId] = useState(userProfile.selectedSystemId || 'dau-pha');
  const [expandedSystemId, setExpandedSystemId] = useState<string | null>(null);

  if (!isCultivationModalOpen) return null;

  const currentRank = getUserRankInfo(userProfile.cultivationExp, selectedId);
  const previewSystem = getCultivationSystem(selectedId);

  const hh3dSystems = CULTIVATION_SYSTEMS.filter((s) => s.category === 'hh3d');
  const animeSystems = CULTIVATION_SYSTEMS.filter((s) => s.category === 'anime');

  const switchCount = userProfile.systemSwitchCount || 0;
  const isFirstTime = switchCount === 0;
  const isCurrentlyActive = userProfile.selectedSystemId === selectedId;
  const canAfford = isFirstTime || userProfile.cultivationExp >= 1000;

  const handleSave = () => {
    if (isCurrentlyActive) {
      showToast('Đạo hữu hiện đang tu luyện hệ thống này rồi!');
      return;
    }

    if (!isFirstTime && userProfile.cultivationExp < 1000) {
      showToast(`Cần tối thiểu 1.000 Tu Vi EXP để chuyển đổi Hệ Thống! (Hiện có: ${userProfile.cultivationExp.toLocaleString()} EXP)`);
      return;
    }

    const res = setCultivationSystem(selectedId);
    if (res !== false) {
      setIsCultivationModalOpen(false);
    }
  };

  const toggleExpand = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setExpandedSystemId((prev) => (prev === id ? null : id));
  };

  return (
    <div 
      className="modal-overlay"
      onClick={() => setIsCultivationModalOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.88)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '12px',
        boxSizing: 'border-box',
      }}
    >
      <div 
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#121212',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95)',
          borderRadius: 'var(--radius-xl)',
          width: '100%',
          maxWidth: '720px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
          padding: 0,
          margin: '0 auto',
        }}
      >
        
        {/* Modal Header */}
        <div style={{
          padding: '18px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: '#161616',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              minWidth: '36px',
              minHeight: '36px',
              borderRadius: '10px',
              background: 'rgba(245, 158, 11, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Scroll size={18} color="#f59e0b" />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: 0, lineHeight: 1.2 }}>
                Hệ Thống Tu Vi & Cảnh Giới
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                Chọn bộ cảnh giới sức mạnh tương ứng theo từng bộ phim/anime
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsCultivationModalOpen(false)}
            style={{
              width: '32px',
              height: '32px',
              minWidth: '32px',
              minHeight: '32px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'background 0.2s',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* User Status Bar & Fee Notice */}
        <div style={{
          padding: '12px 20px',
          background: 'rgba(0, 0, 0, 0.5)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '12px',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ color: '#94a3b8' }}>Tu Vi Hiện Có:</span>
            <strong style={{ color: '#f59e0b', fontSize: '13px' }}>
              {userProfile.cultivationExp.toLocaleString()} EXP
            </strong>
          </div>

          {/* Chi phí đổi hệ thống */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 10px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 700,
            background: isFirstTime ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
            color: isFirstTime ? '#34d399' : '#f59e0b',
            border: 'none',
          }}>
            <Coins size={12} />
            <span>{isFirstTime ? '🎁 Đổi lần đầu: MIỄN PHÍ' : '⚡ Phí đổi hệ: 1.000 EXP'}</span>
          </div>
        </div>

        {/* 2 Tabs: HH3D vs Anime */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: 'rgba(0,0,0,0.3)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          padding: '4px',
          gap: '4px',
          flexShrink: 0,
        }}>
          <button
            onClick={() => setActiveTab('hh3d')}
            style={{
              padding: '10px 8px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              color: activeTab === 'hh3d' ? '#000' : '#94a3b8',
              background: activeTab === 'hh3d' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
              border: 'none',
              boxShadow: activeTab === 'hh3d' ? '0 0 14px rgba(245, 158, 11, 0.35)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Flame size={14} />
            Hoạt Hình 3D Trung Quốc ({hh3dSystems.length})
          </button>
          <button
            onClick={() => setActiveTab('anime')}
            style={{
              padding: '10px 8px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              color: activeTab === 'anime' ? '#fff' : '#94a3b8',
              background: activeTab === 'anime' ? 'linear-gradient(135deg, #6366f1, #3b82f6)' : 'transparent',
              border: 'none',
              boxShadow: activeTab === 'anime' ? '0 0 14px rgba(99, 102, 241, 0.35)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Zap size={14} />
            Anime Nhật Bản ({animeSystems.length})
          </button>
        </div>

        {/* Scrollable Systems List & Realm Details */}
        <div style={{
          padding: '16px',
          overflowY: 'auto',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}>
          {(activeTab === 'hh3d' ? hh3dSystems : animeSystems).map((sys) => {
            const isSelected = selectedId === sys.id;
            const isExpanded = expandedSystemId === sys.id;
            const isCurrent = userProfile.selectedSystemId === sys.id;
            
            // Tính cảnh giới tương ứng của user trong hệ này
            const rankInThisSys = getUserRankInfo(userProfile.cultivationExp, sys.id);

            return (
              <div
                key={sys.id}
                onClick={() => setSelectedId(sys.id)}
                style={{
                  borderRadius: '12px',
                  background: isSelected ? '#1c1c1c' : 'rgba(255, 255, 255, 0.03)',
                  border: isSelected ? '1px solid rgba(245, 158, 11, 0.35)' : '1px solid rgba(255, 255, 255, 0.05)',
                  boxShadow: isSelected ? '0 0 16px rgba(245, 158, 11, 0.25)' : 'none',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {/* System Header Row */}
                <div style={{
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}>
                  {/* Left: Radio Circle + Title & Tagline */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                    {/* Un-distortable Radio Icon */}
                    <div style={{
                      width: '20px',
                      height: '20px',
                      minWidth: '20px',
                      minHeight: '20px',
                      maxWidth: '20px',
                      maxHeight: '20px',
                      borderRadius: '50%',
                      border: isSelected ? '5px solid #f59e0b' : '2px solid rgba(255,255,255,0.3)',
                      background: isSelected ? '#ffffff' : 'transparent',
                      flexShrink: 0,
                      boxSizing: 'border-box',
                    }} />

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h4 style={{
                          fontSize: '14px',
                          fontWeight: 800,
                          color: isSelected ? '#f59e0b' : '#ffffff',
                          margin: 0,
                          lineHeight: 1.2,
                        }}>
                          {sys.name}
                        </h4>
                        {isCurrent && (
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            color: '#34d399',
                            background: 'rgba(16, 185, 129, 0.15)',
                            padding: '1px 6px',
                            borderRadius: '4px',
                          }}>
                            Đang dùng
                          </span>
                        )}
                      </div>
                      <p style={{
                        fontSize: '11px',
                        color: '#94a3b8',
                        margin: '3px 0 0 0',
                        lineHeight: 1.3,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: 'vertical',
                      }}>
                        {sys.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Right: Badge & Expand Button */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    <button
                      onClick={(e) => toggleExpand(e, sys.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '5px 8px',
                        borderRadius: '6px',
                        background: 'rgba(255, 255, 255, 0.06)',
                        border: 'none',
                        color: isExpanded ? '#f59e0b' : '#cbd5e1',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                      title="Xem danh sách cảnh giới"
                    >
                      <span>{sys.tiers.length} cảnh giới</span>
                      {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>
                </div>

                {/* Inline Current Realm Preview on Active Select */}
                {isSelected && !isExpanded && (
                  <div style={{
                    padding: '8px 14px 12px 46px',
                    borderTop: '1px solid rgba(255,255,255,0.04)',
                    background: 'rgba(245, 158, 11, 0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '6px',
                    fontSize: '11px',
                  }}>
                    <span style={{ color: '#94a3b8' }}>
                      Cảnh giới đạt được: <strong style={{ color: '#fff' }}>{rankInThisSys.currentTier.name}</strong>
                    </span>
                    <span style={{ color: rankInThisSys.currentTier.badgeColor, fontWeight: 700 }}>
                      {rankInThisSys.currentTier.description}
                    </span>
                  </div>
                )}

                {/* Expanded Full List of Realm Tiers (Chi tiết cảnh giới của từng phim) */}
                {isExpanded && (
                  <div style={{
                    padding: '12px 14px',
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                    background: 'rgba(0, 0, 0, 0.35)',
                  }}>
                    <div style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      color: '#f59e0b',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: '8px',
                    }}>
                      Thang Cảnh Giới Tu Vi ({sys.name}):
                    </div>

                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}>
                      {sys.tiers.map((tier, idx) => {
                        const isUserCurrentTier = userProfile.cultivationExp >= tier.minExp && userProfile.cultivationExp < tier.maxExp;
                        const isUnlocked = userProfile.cultivationExp >= tier.minExp;

                        return (
                          <div
                            key={tier.name}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              padding: '8px 10px',
                              borderRadius: '6px',
                              background: isUserCurrentTier ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                              border: isUserCurrentTier ? '1px solid rgba(245, 158, 11, 0.4)' : 'none',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                              <span style={{
                                fontSize: '11px',
                                fontWeight: 800,
                                color: isUnlocked ? '#f59e0b' : '#64748b',
                                width: '18px',
                                flexShrink: 0,
                              }}>
                                #{idx + 1}
                              </span>
                              <div>
                                <div style={{
                                  fontSize: '12px',
                                  fontWeight: 800,
                                  color: isUserCurrentTier ? '#f59e0b' : isUnlocked ? '#ffffff' : '#94a3b8',
                                }}>
                                  {tier.name}
                                  {isUserCurrentTier && (
                                    <span style={{
                                      fontSize: '10px',
                                      fontWeight: 800,
                                      color: '#000',
                                      background: '#f59e0b',
                                      padding: '1px 5px',
                                      borderRadius: '3px',
                                      marginLeft: '6px',
                                    }}>
                                      Hiện tại
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '1px' }}>
                                  {tier.description}
                                </div>
                              </div>
                            </div>

                            <div style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              color: isUnlocked ? '#34d399' : '#64748b',
                              whiteSpace: 'nowrap',
                              flexShrink: 0,
                            }}>
                              {tier.minExp === 0 ? '0 EXP' : `${tier.minExp.toLocaleString()} EXP`}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Modal Footer / Save Actions */}
        <div style={{
          padding: '14px 20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: '#161616',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          flexShrink: 0,
        }}>
          {/* Left: Summary */}
          <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
            Đang chọn: <strong style={{ color: '#f59e0b' }}>{previewSystem.name}</strong> 
            <span style={{ color: '#94a3b8', marginLeft: '6px' }}>
              ({currentRank.currentTier.name})
            </span>
          </div>

          {/* Right: Apply Button */}
          <button
            onClick={handleSave}
            disabled={isCurrentlyActive || (!isFirstTime && !canAfford)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '10px 22px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 800,
              background: isCurrentlyActive 
                ? 'rgba(255, 255, 255, 0.08)'
                : !canAfford 
                  ? 'rgba(239, 68, 68, 0.2)' 
                  : 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: isCurrentlyActive ? '#94a3b8' : !canAfford ? '#ef4444' : '#000000',
              border: 'none',
              cursor: isCurrentlyActive || (!isFirstTime && !canAfford) ? 'not-allowed' : 'pointer',
              boxShadow: isCurrentlyActive || !canAfford ? 'none' : '0 0 16px rgba(245, 158, 11, 0.35)',
              transition: 'all 0.2s',
            }}
          >
            {isCurrentlyActive ? (
              <>
                <Check size={15} />
                <span>Đang Tu Luyện Hệ Này</span>
              </>
            ) : isFirstTime ? (
              <>
                <Sparkles size={15} />
                <span>Gia Nhập Hệ Này (Miễn Phí)</span>
              </>
            ) : canAfford ? (
              <>
                <Coins size={15} />
                <span>Chuyển Đổi Hệ (-1.000 EXP)</span>
              </>
            ) : (
              <>
                <ShieldAlert size={15} />
                <span>Thiếu EXP (Cần 1.000 EXP)</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

