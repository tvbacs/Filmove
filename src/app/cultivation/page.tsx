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
  Coins, 
  Trophy, 
  ArrowLeft,
  ChevronDown,
  ChevronUp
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
      showToast(`Đã chuyển sang hệ thống ${sys.name}!`);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedSystemId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="container" style={{ paddingTop: '28px', paddingBottom: '70px', maxWidth: '1100px' }}>
      
      {/* Top Navigation */}
      <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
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
          }}
        >
          <ArrowLeft size={16} /> Trang Chủ
        </Link>

        <Link
          href="/ranking"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(245, 158, 11, 0.1)',
            padding: '5px 12px',
            borderRadius: '999px',
            color: '#f59e0b',
            fontSize: '12px',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          <Trophy size={13} /> Bảng Xếp Hạng
        </Link>
      </div>

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 900,
          color: '#ffffff',
          margin: '0 0 4px 0',
        }}>
          Hệ Thống Tu Luyện
        </h1>
        <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
          Chọn cảnh giới tu vi theo từng bộ phim / anime yêu thích.
        </p>
      </div>

      {/* User Status Bar */}
      <div style={{
        background: '#141414',
        borderRadius: '12px',
        padding: '14px 18px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        {/* Left: User details */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div style={{
            width: '46px',
            height: '46px',
            minWidth: '46px',
            minHeight: '46px',
            borderRadius: '50%',
            backgroundImage: userProfile.avatar ? `url(${userProfile.avatar})` : 'none',
            backgroundColor: userProfile.avatar ? 'transparent' : '#27272a',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            border: `2px solid ${userCurrentFrame.borderColor}`,
            boxShadow: `0 0 12px ${userCurrentFrame.glowColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '17px',
            flexShrink: 0,
          }}>
            {!userProfile.avatar && (userProfile.username?.[0] || 'U').toUpperCase()}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>
                {userProfile.username}
              </span>
              <span style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#f59e0b',
                background: 'rgba(245, 158, 11, 0.12)',
                padding: '2px 7px',
                borderRadius: '4px',
              }}>
                {currentRank.currentTier.name}
              </span>
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
              Đang dùng: <strong style={{ color: '#fff' }}>{currentRank.system.name}</strong>
            </div>
          </div>
        </div>

        {/* Right: EXP & Fee status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ fontSize: '11px', color: '#94a3b8', marginRight: '6px' }}>Tu Vi:</span>
            <strong style={{ fontSize: '15px', color: '#f59e0b' }}>
              {userProfile.cultivationExp.toLocaleString()} EXP
            </strong>
          </div>

          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 700,
            background: isFirstTime ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
            color: isFirstTime ? '#34d399' : '#f59e0b',
          }}>
            <Coins size={12} />
            {isFirstTime ? 'Đổi lần đầu: Miễn Phí' : 'Phí: 1.000 EXP'}
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        marginBottom: '20px',
      }}>
        <div style={{
          display: 'inline-flex',
          background: '#161616',
          borderRadius: '999px',
          padding: '3px',
          gap: '4px',
        }}>
          <button
            onClick={() => setActiveTab('hh3d')}
            style={{
              padding: '8px 18px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: activeTab === 'hh3d' ? '#000000' : '#94a3b8',
              background: activeTab === 'hh3d' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Flame size={14} />
            <span>HH3D ({hh3dSystems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('anime')}
            style={{
              padding: '8px 18px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: activeTab === 'anime' ? '#ffffff' : '#94a3b8',
              background: activeTab === 'anime' ? 'linear-gradient(135deg, #6366f1, #3b82f6)' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Zap size={14} />
            <span>Anime ({animeSystems.length})</span>
          </button>
        </div>
      </div>

      {/* Systems Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '14px',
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
                borderRadius: '12px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: isCurrent ? '0 0 16px rgba(245, 158, 11, 0.2)' : 'none',
                gap: '12px',
              }}
            >
              {/* Top: System Name & Current Rank */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                    {sys.name}
                  </h3>

                  {isCurrent ? (
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      color: '#34d399',
                      background: 'rgba(16, 185, 129, 0.15)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                    }}>
                      <Check size={11} /> Đang Dùng
                    </span>
                  ) : (
                    <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                      {sys.tiers.length} cảnh giới
                    </span>
                  )}
                </div>

                {/* Achievement */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: '8px',
                  padding: '8px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '6px',
                  fontSize: '12px',
                }}>
                  <span style={{ color: '#94a3b8' }}>
                    Cảnh giới đạt: <strong style={{ color: '#fff' }}>{rankInThisSys.currentTier.name}</strong>
                  </span>
                  <span style={{ color: rankInThisSys.currentTier.badgeColor, fontWeight: 700, fontSize: '11px' }}>
                    {rankInThisSys.currentTier.description}
                  </span>
                </div>

                {/* Expand / Collapse Ladder */}
                <div style={{ marginTop: '8px' }}>
                  <button
                    onClick={() => toggleExpand(sys.id)}
                    style={{
                      width: '100%',
                      padding: '6px 8px',
                      borderRadius: '6px',
                      background: 'transparent',
                      border: 'none',
                      color: isExpanded ? '#f59e0b' : '#94a3b8',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{isExpanded ? 'Thu gọn bậc cảnh giới' : `Xem toàn bộ ${sys.tiers.length} bậc`}</span>
                    {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>

                  {isExpanded && (
                    <div style={{
                      marginTop: '6px',
                      padding: '8px',
                      background: 'rgba(0, 0, 0, 0.4)',
                      borderRadius: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      maxHeight: '220px',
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
                              gap: '6px',
                              padding: '5px 8px',
                              borderRadius: '4px',
                              background: isUserCurrentTier ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                              fontSize: '11px',
                            }}
                          >
                            <span style={{
                              color: isUserCurrentTier ? '#f59e0b' : isUnlocked ? '#ffffff' : '#64748b',
                              fontWeight: isUserCurrentTier ? 800 : 600,
                            }}>
                              #{idx + 1} {tier.name} {isUserCurrentTier && '(Hiện tại)'}
                            </span>
                            <span style={{ color: isUnlocked ? '#34d399' : '#64748b', fontSize: '10px' }}>
                              {tier.minExp === 0 ? '0 EXP' : `${tier.minExp.toLocaleString()} EXP`}
                            </span>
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
                    padding: '10px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 800,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '5px',
                    cursor: isCurrent || (!isFirstTime && !canAfford) ? 'not-allowed' : 'pointer',
                    background: isCurrent 
                      ? 'rgba(255, 255, 255, 0.06)' 
                      : !canAfford 
                        ? 'rgba(239, 68, 68, 0.15)' 
                        : 'linear-gradient(135deg, #f59e0b, #d97706)',
                    color: isCurrent ? '#64748b' : !canAfford ? '#ef4444' : '#000000',
                    transition: 'all 0.2s',
                  }}
                >
                  {isCurrent ? (
                    <>
                      <Check size={14} />
                      <span>Đang Tu Luyện Hệ Này</span>
                    </>
                  ) : isFirstTime ? (
                    <>
                      <Sparkles size={14} />
                      <span>Gia Nhập (Miễn Phí)</span>
                    </>
                  ) : canAfford ? (
                    <>
                      <Coins size={14} />
                      <span>Chuyển Hệ (-1.000 EXP)</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert size={14} />
                      <span>Cần 1.000 EXP</span>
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
