'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { CULTIVATION_SYSTEMS, getUserRankInfo, getAvatarFrame } from '@/data/cultivation';
import { CultivationSystem } from '@/types/cultivation';
import { 
  Flame, 
  Zap, 
  Check, 
  Sparkles, 
  ShieldAlert, 
  Scroll, 
  Coins, 
  Trophy, 
  ArrowLeft,
  ChevronRight,
  Shield,
  Layers,
  Crown
} from 'lucide-react';

export default function CultivationPage() {
  const { 
    userProfile, 
    setCultivationSystem, 
    showToast 
  } = useUser();

  const [activeTab, setActiveTab] = useState<'hh3d' | 'anime'>('hh3d');
  const [expandedSystemId, setExpandedSystemId] = useState<string | null>(null);

  const hh3dSystems = CULTIVATION_SYSTEMS.filter((s) => s.category === 'hh3d');
  const animeSystems = CULTIVATION_SYSTEMS.filter((s) => s.category === 'anime');
  const activeSystems = activeTab === 'hh3d' ? hh3dSystems : animeSystems;

  const currentSystemId = userProfile.selectedSystemId || 'dau-pha';
  const currentRank = getUserRankInfo(userProfile.cultivationExp, currentSystemId);
  const userCurrentFrame = getAvatarFrame(userProfile.avatarFrameId || 'default');

  const switchCount = userProfile.systemSwitchCount || 0;
  const isFirstTime = switchCount === 0;
  const canAfford = isFirstTime || userProfile.cultivationExp >= 1000;

  const handleSelectSystem = (sys: CultivationSystem) => {
    if (userProfile.selectedSystemId === sys.id) {
      showToast('Đạo hữu hiện đang tu luyện hệ thống này rồi!');
      return;
    }

    if (!isFirstTime && userProfile.cultivationExp < 1000) {
      showToast(`Cần tối thiểu 1.000 Tu Vi EXP để chuyển đổi Hệ Thống! (Hiện có: ${userProfile.cultivationExp.toLocaleString()} EXP)`);
      return;
    }

    const res = setCultivationSystem(sys.id);
    if (res !== false) {
      showToast(`Chúc mừng! Bạn đã chuyển sang hệ thống ${sys.name}!`);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedSystemId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="container" style={{ paddingTop: '32px', paddingBottom: '80px', maxWidth: '1200px' }}>
      
      {/* Back to Home & Breadcrumb */}
      <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <Link 
          href="/" 
          style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '6px', 
            color: '#94a3b8', 
            fontSize: '13px', 
            fontWeight: 700, 
            textDecoration: 'none',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#f59e0b'}
          onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
        >
          <ArrowLeft size={16} /> Quay lại Trang Chủ
        </Link>

        <Link
          href="/ranking"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(245, 158, 11, 0.1)',
            border: 'none',
            padding: '6px 14px',
            borderRadius: '999px',
            color: '#f59e0b',
            fontSize: '12px',
            fontWeight: 800,
            textDecoration: 'none',
          }}
        >
          <Trophy size={14} /> Xem Bảng Xếp Hạng Tu Tiên
        </Link>
      </div>

      {/* Hero Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: '999px',
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(217, 119, 6, 0.08))',
          border: 'none',
          color: '#f59e0b',
          fontSize: '13px',
          fontWeight: 800,
          marginBottom: '12px',
          boxShadow: '0 0 20px rgba(245, 158, 11, 0.15)',
        }}>
          <Scroll size={16} />
          <span>VẠN GIỚI TU HÀNH • BÁCH ĐẠO TRANH PHONG</span>
        </div>

        <h1 style={{
          fontSize: 'clamp(24px, 4vw, 36px)',
          fontWeight: 900,
          color: '#ffffff',
          letterSpacing: '-0.5px',
          margin: '0 0 8px 0',
        }}>
          Hệ Thống Cảnh Giới Tu Luyện
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          maxWidth: '680px',
          margin: '0 auto',
          lineHeight: 1.5,
        }}>
          Lựa chọn con đường tu hành và hệ thống cảnh giới sức mạnh tương ứng theo bộ phim / anime yêu thích của đạo hữu.
        </p>
      </div>

      {/* User Status Card */}
      <div style={{
        background: '#141414',
        border: 'none',
        borderRadius: '16px',
        padding: '20px 24px',
        marginBottom: '32px',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        {/* Left: Avatar & User details */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
          <div style={{
            width: '56px',
            height: '56px',
            minWidth: '56px',
            minHeight: '56px',
            borderRadius: '50%',
            backgroundImage: userProfile.avatar ? `url(${userProfile.avatar})` : 'none',
            backgroundColor: userProfile.avatar ? 'transparent' : '#27272a',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            border: `2.5px solid ${userCurrentFrame.borderColor}`,
            boxShadow: `0 0 16px ${userCurrentFrame.glowColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '20px',
            flexShrink: 0,
          }}>
            {!userProfile.avatar && (userProfile.username?.[0] || 'U').toUpperCase()}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '17px', fontWeight: 900, color: '#ffffff' }}>
                {userProfile.username}
              </span>
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                color: currentRank.currentTier.badgeColor,
                background: 'rgba(255, 255, 255, 0.08)',
                padding: '2px 8px',
                borderRadius: '4px',
              }}>
                {currentRank.currentTier.name}
              </span>
            </div>

            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
              Hệ thống đang tu luyện: <strong style={{ color: '#f59e0b' }}>{currentRank.system.name}</strong>
            </div>
          </div>
        </div>

        {/* Right: EXP & Fee status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Tu Vi Hiện Có
            </div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#f59e0b' }}>
              {userProfile.cultivationExp.toLocaleString()} <span style={{ fontSize: '13px', color: '#cbd5e1' }}>EXP</span>
            </div>
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 800,
            background: isFirstTime ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
            color: isFirstTime ? '#34d399' : '#f59e0b',
          }}>
            <Coins size={15} />
            <span>{isFirstTime ? '🎁 Đổi lần đầu: MIỄN PHÍ' : '⚡ Phí chuyển hệ: 1.000 EXP'}</span>
          </div>
        </div>
      </div>

      {/* Category Tabs (Hoạt Hình 3D vs Anime) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '28px',
      }}>
        <div style={{
          display: 'flex',
          background: '#161616',
          borderRadius: '999px',
          padding: '4px',
          gap: '6px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
        }}>
          <button
            onClick={() => setActiveTab('hh3d')}
            style={{
              padding: '10px 24px',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: activeTab === 'hh3d' ? '#000000' : '#94a3b8',
              background: activeTab === 'hh3d' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              boxShadow: activeTab === 'hh3d' ? '0 0 16px rgba(245, 158, 11, 0.4)' : 'none',
            }}
          >
            <Flame size={16} />
            <span>Hoạt Hình 3D Trung Quốc ({hh3dSystems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('anime')}
            style={{
              padding: '10px 24px',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: activeTab === 'anime' ? '#ffffff' : '#94a3b8',
              background: activeTab === 'anime' ? 'linear-gradient(135deg, #6366f1, #3b82f6)' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              boxShadow: activeTab === 'anime' ? '0 0 16px rgba(99, 102, 241, 0.4)' : 'none',
            }}
          >
            <Zap size={16} />
            <span>Anime Nhật Bản ({animeSystems.length})</span>
          </button>
        </div>
      </div>

      {/* Systems Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
        gap: '20px',
      }}>
        {activeSystems.map((sys) => {
          const isCurrent = userProfile.selectedSystemId === sys.id;
          const isExpanded = expandedSystemId === sys.id;
          const rankInThisSys = getUserRankInfo(userProfile.cultivationExp, sys.id);

          return (
            <div
              key={sys.id}
              style={{
                background: '#141414',
                border: 'none',
                borderRadius: '16px',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: isCurrent 
                  ? '0 12px 36px rgba(0, 0, 0, 0.8), 0 0 24px rgba(245, 158, 11, 0.2)' 
                  : '0 8px 24px rgba(0, 0, 0, 0.6)',
                transition: 'all 0.25s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Top Row: System Name & Tag */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: sys.category === 'hh3d' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {sys.category === 'hh3d' ? <Flame size={18} color="#f59e0b" /> : <Zap size={18} color="#818cf8" />}
                    </div>
                    <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#ffffff', margin: 0, lineHeight: 1.2 }}>
                      {sys.name}
                    </h3>
                  </div>

                  {isCurrent ? (
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      color: '#000000',
                      background: '#34d399',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}>
                      <Check size={12} /> Đang Dùng
                    </span>
                  ) : (
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#94a3b8',
                      background: 'rgba(255, 255, 255, 0.05)',
                      padding: '3px 8px',
                      borderRadius: '6px',
                    }}>
                      {sys.tiers.length} Cảnh Giới
                    </span>
                  )}
                </div>

                {/* Tagline */}
                <p style={{
                  fontSize: '12px',
                  color: '#94a3b8',
                  fontStyle: 'italic',
                  margin: '0 0 16px 0',
                  lineHeight: 1.4,
                  minHeight: '34px',
                }}>
                  "{sys.tagline}"
                </p>

                {/* Current Achievement Preview */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
                      Cảnh giới đạt được:
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
                      {rankInThisSys.currentTier.name}
                    </div>
                  </div>

                  <span style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    color: rankInThisSys.currentTier.badgeColor,
                    background: 'rgba(255, 255, 255, 0.06)',
                    padding: '3px 8px',
                    borderRadius: '6px',
                  }}>
                    {rankInThisSys.currentTier.description}
                  </span>
                </div>

                {/* Expand / Collapse Tiers Ladder */}
                <div style={{ marginBottom: '16px' }}>
                  <button
                    onClick={() => toggleExpand(sys.id)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: isExpanded ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255, 255, 255, 0.04)',
                      border: 'none',
                      color: isExpanded ? '#f59e0b' : '#cbd5e1',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span>{isExpanded ? 'Thu gọn danh sách cảnh giới' : `Xem chi tiết ${sys.tiers.length} cảnh giới`}</span>
                    <ChevronRight 
                      size={14} 
                      style={{ 
                        transform: isExpanded ? 'rotate(90deg)' : 'none', 
                        transition: 'transform 0.2s ease' 
                      }} 
                    />
                  </button>

                  {/* Expanded Full Ladder */}
                  {isExpanded && (
                    <div style={{
                      marginTop: '10px',
                      padding: '12px',
                      background: 'rgba(0, 0, 0, 0.4)',
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      maxHeight: '260px',
                      overflowY: 'auto',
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
                              background: isUserCurrentTier ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255, 255, 255, 0.02)',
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
                                      fontSize: '9px',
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
                  )}
                </div>
              </div>

              {/* Bottom Action Button */}
              <div>
                <button
                  onClick={() => handleSelectSystem(sys)}
                  disabled={isCurrent || (!isFirstTime && !canAfford)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 800,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: isCurrent || (!isFirstTime && !canAfford) ? 'not-allowed' : 'pointer',
                    background: isCurrent 
                      ? 'rgba(255, 255, 255, 0.08)' 
                      : !canAfford 
                        ? 'rgba(239, 68, 68, 0.15)' 
                        : 'linear-gradient(135deg, #f59e0b, #d97706)',
                    color: isCurrent ? '#94a3b8' : !canAfford ? '#ef4444' : '#000000',
                    boxShadow: isCurrent || !canAfford ? 'none' : '0 4px 16px rgba(245, 158, 11, 0.3)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isCurrent ? (
                    <>
                      <Check size={16} />
                      <span>Đang Tu Luyện Hệ Này</span>
                    </>
                  ) : isFirstTime ? (
                    <>
                      <Sparkles size={16} />
                      <span>Gia Nhập Hệ Này (Miễn Phí)</span>
                    </>
                  ) : canAfford ? (
                    <>
                      <Coins size={16} />
                      <span>Chuyển Sang Hệ Này (-1.000 EXP)</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert size={16} />
                      <span>Thiếu EXP (Cần 1.000 EXP)</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
