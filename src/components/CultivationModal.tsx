'use client';

import React, { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { CULTIVATION_SYSTEMS, getUserRankInfo, getCultivationSystem } from '@/data/cultivation';
import { X, Flame, Zap, Check, RotateCcw, Shield, Award } from 'lucide-react';

export const CultivationModal: React.FC = () => {
  const { 
    userProfile, 
    setCultivationSystem, 
    isCultivationModalOpen, 
    setIsCultivationModalOpen 
  } = useUser();

  const [activeTab, setActiveTab] = useState<'hh3d' | 'anime'>('hh3d');
  const [selectedId, setSelectedId] = useState(userProfile.selectedSystemId);

  if (!isCultivationModalOpen) return null;

  const currentRank = getUserRankInfo(userProfile.cultivationExp, selectedId);
  const previewSystem = getCultivationSystem(selectedId);

  const hh3dSystems = CULTIVATION_SYSTEMS.filter((s) => s.category === 'hh3d');
  const animeSystems = CULTIVATION_SYSTEMS.filter((s) => s.category === 'anime');

  const handleSave = () => {
    setCultivationSystem(selectedId);
    setIsCultivationModalOpen(false);
  };

  const handleReset = () => {
    setSelectedId('dau-pha');
  };

  return (
    <div style={{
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
      padding: '20px',
      boxSizing: 'border-box',
    }}>
      <div style={{
        background: '#121212',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95)',
        borderRadius: 'var(--radius-xl)',
        width: '100%',
        maxWidth: '680px',
        maxHeight: '90vh',
        overflowY: 'auto',
        position: 'relative',
        padding: '28px',
        margin: '0 auto',
      }}>
        
        {/* Close Button */}
        <button
          onClick={() => setIsCultivationModalOpen(false)}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.06)',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <div style={{
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '2px',
            color: '#f59e0b',
            textTransform: 'uppercase',
            marginBottom: '6px',
          }}>
            CHỌN CON ĐƯỜNG TU LUYỆN & DANH HIỆU
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
            Hệ Thống Phân Cấp Sức Mạnh
          </h2>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.06)',
            border: 'none',
            borderRadius: '999px',
            padding: '5px 16px',
            fontSize: '13px',
          }}>
            <span style={{ color: 'var(--text-secondary)' }}>Biệt danh:</span>
            <strong style={{ color: '#fff' }}>{userProfile.username}</strong>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
            <span style={{ color: 'var(--text-secondary)' }}>Tổng Tu Vi:</span>
            <strong style={{ color: '#f59e0b' }}>{userProfile.cultivationExp.toLocaleString()} EXP</strong>
          </div>
        </div>

        {/* 2 Tabs: HH3D vs Anime (Không Border) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: 'rgba(0, 0, 0, 0.4)',
          borderRadius: 'var(--radius-md)',
          padding: '4px',
          gap: '6px',
          marginBottom: '20px',
        }}>
          <button
            onClick={() => setActiveTab('hh3d')}
            style={{
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              color: activeTab === 'hh3d' ? '#000' : 'var(--text-secondary)',
              background: activeTab === 'hh3d' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
              border: 'none',
              boxShadow: activeTab === 'hh3d' ? '0 0 16px rgba(245, 158, 11, 0.4)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Flame size={15} />
            Hệ Thống Hoạt Hình 3D
          </button>
          <button
            onClick={() => setActiveTab('anime')}
            style={{
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              color: activeTab === 'anime' ? '#fff' : 'var(--text-secondary)',
              background: activeTab === 'anime' ? 'linear-gradient(135deg, #6366f1, #3b82f6)' : 'transparent',
              border: 'none',
              boxShadow: activeTab === 'anime' ? '0 0 16px rgba(99, 102, 241, 0.4)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Zap size={15} />
            Hệ Thống Anime Nhật Bản
          </button>
        </div>

        {/* List of systems (Không Border) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '22px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Chọn Hệ Thống Tu Luyện:
          </div>

          {(activeTab === 'hh3d' ? hh3dSystems : animeSystems).map((sys) => {
            const isSelected = selectedId === sys.id;
            return (
              <div
                key={sys.id}
                onClick={() => setSelectedId(sys.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: isSelected ? '#222222' : 'rgba(255, 255, 255, 0.04)',
                  border: 'none',
                  boxShadow: isSelected ? '0 0 16px rgba(245, 158, 11, 0.35)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    border: isSelected ? '5px solid #f59e0b' : '2px solid var(--text-muted)',
                    background: '#000',
                  }} />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: isSelected ? '#fff' : 'var(--text-primary)' }}>
                      {sys.name}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {sys.tagline}
                    </div>
                  </div>
                </div>

                <div style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: isSelected ? '#f59e0b' : 'var(--text-muted)',
                  background: 'rgba(0,0,0,0.3)',
                  padding: '4px 10px',
                  borderRadius: '999px',
                }}>
                  {sys.tiers.length} Cấp Bậc
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Preview Box */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.5)',
          border: 'none',
          boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '24px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Cảnh giới tương ứng của bạn tại hệ này:
            </span>
            <span style={{
              fontSize: '12px',
              fontWeight: 800,
              color: '#ffffff',
              padding: '3px 12px',
              borderRadius: '999px',
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
            }}>
              [ {currentRank.currentTier.name} ]
            </span>
          </div>

          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
            {currentRank.currentTier.description}
          </div>

          {/* Progress bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
            <span>Tiến độ cảnh giới</span>
            <span>{userProfile.cultivationExp} / {currentRank.currentTier.maxExp === Infinity ? 'MAX' : `${currentRank.currentTier.maxExp} EXP`}</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{
              width: `${currentRank.progressPercent}%`,
              height: '100%',
              background: currentRank.currentTier.badgeColor,
              boxShadow: `0 0 8px ${currentRank.currentTier.badgeColor}`,
            }} />
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={handleReset}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: 700,
              background: '#15803d',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <RotateCcw size={14} />
            Đặt Lại
          </button>
          <button
            onClick={handleSave}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 24px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              border: 'none',
              color: '#000',
              boxShadow: '0 4px 16px rgba(245, 158, 11, 0.4)',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Check size={16} />
            Chọn Hệ Thống
          </button>
        </div>

      </div>
    </div>
  );
};
