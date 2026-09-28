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
  ShieldAlert, 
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
      showToast(`Cần tối thiểu 1.000 EXP để chuyển đổi Hệ Thống! (Hiện có: ${userProfile.cultivationExp.toLocaleString()} EXP)`);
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
        zIndex: 99999,
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      <div 
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#121212',
          border: 'none',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95)',
          borderRadius: 'var(--radius-xl)',
          width: '100%',
          maxWidth: '720px',
          height: '84vh',
          maxHeight: '84vh',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
          padding: 0,
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        
        {/* Modal Header */}
        <div style={{
          padding: '18px 22px',
          background: '#161616',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              minWidth: '38px',
              minHeight: '38px',
              borderRadius: '10px',
              background: 'rgba(6, 128, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Scroll size={20} color="var(--primary, #0680FF)" />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: 0, lineHeight: 1.2 }}>
                Hệ Thống Tu Vi & Cảnh Giới
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '3px 0 0 0' }}>
                Chọn bộ cảnh giới sức mạnh tương ứng theo từng bộ phim / anime
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsCultivationModalOpen(false)}
            style={{
              width: '34px',
              height: '34px',
              minWidth: '34px',
              minHeight: '34px',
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
            <X size={17} />
          </button>
        </div>

        {/* Status Bar & 2 Tabs Switcher */}
        <div style={{
          padding: '12px 20px',
          background: 'rgba(0, 0, 0, 0.4)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          flexShrink: 0,
        }}>
          {/* User Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '12px' }}>
            <span style={{ color: '#94a3b8' }}>Tu Vi Của Bạn:</span>
            <strong style={{ color: 'var(--primary, #0680FF)', fontSize: '13px' }}>
              {userProfile.cultivationExp.toLocaleString()} EXP
            </strong>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 8px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              background: isFirstTime ? 'rgba(16, 185, 129, 0.15)' : 'rgba(6, 128, 255, 0.15)',
              color: isFirstTime ? '#34d399' : 'var(--primary, #0680FF)',
            }}>
              <Coins size={11} />
              {isFirstTime ? 'Miễn phí lần đầu' : 'Phí đổi: 1.000 EXP'}
            </span>
          </div>

          {/* Category Tabs (Không Border) */}
          <div style={{
            display: 'flex',
            background: '#1a1a1a',
            borderRadius: '999px',
            padding: '3px',
            gap: '4px',
          }}>
            <button
              onClick={() => setActiveTab('hh3d')}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                color: activeTab === 'hh3d' ? '#fff' : '#94a3b8',
                background: activeTab === 'hh3d' ? 'var(--primary, #0680FF)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <Flame size={13} />
              HH3D ({hh3dSystems.length})
            </button>
            <button
              onClick={() => setActiveTab('anime')}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                color: activeTab === 'anime' ? '#fff' : '#94a3b8',
                background: activeTab === 'anime' ? 'linear-gradient(135deg, #6366f1, #3b82f6)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <Zap size={13} />
              Anime ({animeSystems.length})
            </button>
          </div>
        </div>

        {/* Scrollable Systems List */}
        <div 
          className="cultivation-systems-list"
          style={{
            padding: '16px 20px',
            overflowY: 'auto',
            flex: '1 1 0%',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {(activeTab === 'hh3d' ? hh3dSystems : animeSystems).map((sys) => {
            const isSelected = selectedId === sys.id;
            const isExpanded = expandedSystemId === sys.id;
            const isCurrent = userProfile.selectedSystemId === sys.id;
            const rankInThisSys = getUserRankInfo(userProfile.cultivationExp, sys.id);

            return (
              <div
                key={sys.id}
                onClick={() => setSelectedId(sys.id)}
                style={{
                  borderRadius: '12px',
                  background: isSelected ? '#1e1e1e' : 'rgba(255, 255, 255, 0.03)',
                  border: 'none',
                  boxShadow: isSelected ? '0 0 18px rgba(6, 128, 255, 0.2)' : 'none',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {/* System Header Row */}
                <div style={{
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}>
                  {/* Left: Radio Icon + Info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      minWidth: '20px',
                      minHeight: '20px',
                      borderRadius: '50%',
                      border: isSelected ? '5px solid var(--primary, #0680FF)' : '2px solid rgba(255,255,255,0.25)',
                      background: isSelected ? '#ffffff' : 'transparent',
                      flexShrink: 0,
                      boxSizing: 'border-box',
                    }} />

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h4 style={{
                          fontSize: '14px',
                          fontWeight: 800,
                          color: isSelected ? 'var(--primary, #0680FF)' : '#ffffff',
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

                  {/* Right: Expand Button */}
                  <button
                    onClick={(e) => toggleExpand(e, sys.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '5px 10px',
                      borderRadius: '6px',
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: 'none',
                      color: isExpanded ? 'var(--primary, #0680FF)' : '#cbd5e1',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <span>{sys.tiers.length} cảnh giới</span>
                    {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                </div>

                {/* Inline Current Realm Preview */}
                {isSelected && !isExpanded && (
                  <div style={{
                    padding: '8px 16px 12px 48px',
                    background: 'rgba(6, 128, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '6px',
                    fontSize: '11px',
                  }}>
                    <span style={{ color: '#94a3b8' }}>
                      Cảnh giới bạn đạt được: <strong style={{ color: '#fff' }}>{rankInThisSys.currentTier.name}</strong>
                    </span>
                    <span style={{ color: rankInThisSys.currentTier.badgeColor, fontWeight: 700 }}>
                      {rankInThisSys.currentTier.description}
                    </span>
                  </div>
                )}

                {/* Expanded Ladder (Không Border thô) */}
                {isExpanded && (
                  <div style={{
                    padding: '12px 16px',
                    background: 'rgba(0, 0, 0, 0.35)',
                  }}>
                    <div style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      color: 'var(--primary, #0680FF)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: '8px',
                    }}>
                      Thang Cảnh Giới Tu Vi ({sys.name}):
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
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
                              background: isUserCurrentTier ? 'rgba(6, 128, 255, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                              border: 'none',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                              <span style={{
                                fontSize: '11px',
                                fontWeight: 800,
                                color: isUnlocked ? 'var(--primary, #0680FF)' : '#64748b',
                                width: '18px',
                                flexShrink: 0,
                              }}>
                                #{idx + 1}
                              </span>
                              <div>
                                <div style={{
                                  fontSize: '12px',
                                  fontWeight: 800,
                                  color: isUserCurrentTier ? 'var(--primary, #0680FF)' : isUnlocked ? '#ffffff' : '#94a3b8',
                                }}>
                                  {tier.name}
                                  {isUserCurrentTier && (
                                    <span style={{
                                      fontSize: '9px',
                                      fontWeight: 800,
                                      color: '#fff',
                                      background: 'var(--primary, #0680FF)',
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
          padding: '14px 22px',
          background: '#161616',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          flexShrink: 0,
        }}>
          {/* Left: Summary */}
          <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
            Đang chọn: <strong style={{ color: 'var(--primary, #0680FF)' }}>{previewSystem.name}</strong> 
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
                  : 'var(--primary, #0680FF)',
              color: isCurrentlyActive ? '#94a3b8' : !canAfford ? '#ef4444' : '#ffffff',
              border: 'none',
              cursor: isCurrentlyActive || (!isFirstTime && !canAfford) ? 'not-allowed' : 'pointer',
              boxShadow: isCurrentlyActive || !canAfford ? 'none' : '0 0 16px rgba(6, 128, 255, 0.35)',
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
                <Zap size={15} />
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


