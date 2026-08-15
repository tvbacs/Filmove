'use client';

import React, { useState, useRef } from 'react';
import { useUser } from '@/context/UserContext';
import { AVATAR_FRAMES, PRESET_AVATARS, getAvatarFrame, getUserRankInfo } from '@/data/cultivation';
import { 
  X, 
  Check, 
  Lock, 
  Sparkles, 
  Image as ImageIcon, 
  Upload, 
  Link as LinkIcon, 
  ShieldCheck, 
  Camera, 
  User 
} from 'lucide-react';

export const AvatarFrameModal: React.FC = () => {
  const { 
    userProfile, 
    setAvatar, 
    setAvatarFrame, 
    isAvatarModalOpen, 
    setIsAvatarModalOpen,
    showToast
  } = useUser();

  const [activeTab, setActiveTab] = useState<'avatar' | 'frame'>('avatar');
  const [avatarCategory, setAvatarCategory] = useState<'all' | 'hh3d' | 'anime'>('all');
  const [customUrl, setCustomUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isAvatarModalOpen) return null;

  const currentFrame = getAvatarFrame(userProfile.avatarFrameId);
  const rankInfo = getUserRankInfo(userProfile.cultivationExp, userProfile.selectedSystemId);

  const filteredAvatars = avatarCategory === 'all' 
    ? PRESET_AVATARS 
    : PRESET_AVATARS.filter((a) => a.category === avatarCategory);

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) {
      showToast('Vui lòng nhập đường dẫn hình ảnh hợp lệ!');
      return;
    }
    setAvatar(customUrl.trim());
    setCustomUrl('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Vui lòng chọn file hình ảnh (PNG, JPG, WEBP)!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setAvatar(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="modal-overlay"
      onClick={() => setIsAvatarModalOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0, 0, 0, 0.88)',
        backdropFilter: 'blur(16px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '660px',
          margin: '0 auto',
          background: '#121212',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
          padding: 0,
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '18px 24px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#161616',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '9px',
              background: '#222',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Camera size={18} color="#f59e0b" />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#fff' }}>
                Đổi Avatar & Khung Viền
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Tùy biến hình ảnh nhân vật và hào quang tu vi của bạn
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAvatarModalOpen(false)}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Live Preview Box */}
        <div style={{
          padding: '16px 24px',
          background: 'rgba(0, 0, 0, 0.4)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Avatar Preview */}
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundImage: userProfile.avatar ? `url(${userProfile.avatar})` : 'none',
              backgroundColor: userProfile.avatar ? 'transparent' : '#27272a',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              border: `3px solid ${currentFrame.borderColor}`,
              boxShadow: `0 0 16px ${currentFrame.glowColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '22px',
              flexShrink: 0,
            }}>
              {!userProfile.avatar && (userProfile.username[0] || 'F').toUpperCase()}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '15px', fontWeight: 800, color: '#fff' }}>
                  {userProfile.username}
                </span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#ffffff',
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                }}>
                  {rankInfo.currentTier.name}
                </span>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                Khung hiện tại: <strong style={{ color: currentFrame.borderColor }}>{currentFrame.name}</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept="image/*" 
              style={{ display: 'none' }} 
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                background: '#222222',
                border: 'none',
                color: '#fff',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#2a2a2a';
                e.currentTarget.style.color = '#f59e0b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#222222';
                e.currentTarget.style.color = '#fff';
              }}
            >
              <Upload size={13} />
              <span>Tải Ảnh Từ Máy</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(0,0,0,0.2)',
        }}>
          <button
            onClick={() => setActiveTab('avatar')}
            style={{
              flex: 1,
              padding: '12px',
              fontSize: '13px',
              fontWeight: 800,
              color: activeTab === 'avatar' ? '#ffffff' : '#94a3b8',
              borderBottom: activeTab === 'avatar' ? '2px solid #ffffff' : '2px solid transparent',
              background: activeTab === 'avatar' ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
            }}
          >
            <User size={15} />
            <span>Chọn Ảnh Avatar ({PRESET_AVATARS.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('frame')}
            style={{
              flex: 1,
              padding: '12px',
              fontSize: '13px',
              fontWeight: 800,
              color: activeTab === 'frame' ? '#ffffff' : '#94a3b8',
              borderBottom: activeTab === 'frame' ? '2px solid #ffffff' : '2px solid transparent',
              background: activeTab === 'frame' ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
            }}
          >
            <Sparkles size={15} />
            <span>Khung Viền Tu Vi ({AVATAR_FRAMES.length})</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}>
          {activeTab === 'avatar' ? (
            /* ================= TAB 1: ĐỔI ẢNH AVATAR ================= */
            <div>
              {/* Category Sub-filter (Không Border) */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: 'Tất Cả Avatar' },
                  { id: 'hh3d', label: 'Hoạt Hình 3D' },
                  { id: 'anime', label: 'Anime Nhật Bản' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setAvatarCategory(cat.id as any)}
                    style={{
                      padding: '6px 16px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 700,
                      background: avatarCategory === cat.id ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1a1a1a',
                      border: 'none',
                      color: avatarCategory === cat.id ? '#000000' : '#94a3b8',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      boxShadow: avatarCategory === cat.id ? '0 0 12px rgba(245, 158, 11, 0.4)' : 'none',
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Avatar Grid (Không Border) */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                gap: '12px',
                marginBottom: '20px',
              }}>
                {filteredAvatars.map((avt) => {
                  const isSelected = userProfile.avatar === avt.url;

                  return (
                    <div
                      key={avt.id}
                      onClick={() => setAvatar(avt.url)}
                      style={{
                        padding: '12px 8px',
                        borderRadius: 'var(--radius-md)',
                        background: isSelected ? '#222222' : '#161616',
                        border: 'none',
                        boxShadow: isSelected ? '0 0 16px rgba(245, 158, 11, 0.45)' : 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s',
                        position: 'relative',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.background = '#1e1e1e';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.background = '#161616';
                      }}
                    >
                      {/* Avatar Image with Active Checkmark */}
                      <div style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '50%',
                        backgroundImage: `url(${avt.url})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        position: 'relative',
                        boxShadow: isSelected ? '0 0 12px rgba(245, 158, 11, 0.5)' : 'none',
                      }}>
                        {isSelected && (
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
                            boxShadow: '0 0 6px rgba(0,0,0,0.8)',
                          }}>
                            <Check size={11} color="#000" strokeWidth={3} />
                          </div>
                        )}
                      </div>

                      <div style={{ textAlign: 'center', width: '100%' }}>
                        <div style={{
                          fontSize: '12px',
                          fontWeight: 800,
                          color: isSelected ? '#f59e0b' : '#fff',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {avt.name}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {avt.source}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Paste Custom Image URL Form (Không Border) */}
              <form onSubmit={handleApplyCustomUrl} style={{
                background: '#161616',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
              }}>
                <LinkIcon size={15} color="#94a3b8" />
                <input
                  type="url"
                  placeholder="Hoặc dán URL ảnh trực tiếp (https://...)"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '7px 16px',
                    borderRadius: '6px',
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    color: '#000',
                    fontSize: '12px',
                    fontWeight: 800,
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Áp Dụng
                </button>
              </form>
            </div>
          ) : (
            /* ================= TAB 2: KHUNG VIỀN TU VI (Không Border) ================= */
            <div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '12px',
              }}>
                {AVATAR_FRAMES.map((frame) => {
                  const isUnlocked = userProfile.cultivationExp >= frame.requiredExp;
                  const isSelected = userProfile.avatarFrameId === frame.id;

                  return (
                    <div
                      key={frame.id}
                      onClick={() => {
                        if (isUnlocked) {
                          setAvatarFrame(frame.id);
                        } else {
                          showToast(`Cần tối thiểu ${frame.requiredExp.toLocaleString()} EXP để mở khóa khung này!`);
                        }
                      }}
                      style={{
                        padding: '14px',
                        borderRadius: 'var(--radius-md)',
                        background: isSelected ? '#222222' : '#161616',
                        border: 'none',
                        boxShadow: isSelected ? '0 0 16px rgba(245, 158, 11, 0.4)' : 'none',
                        opacity: isUnlocked ? 1 : 0.6,
                        cursor: isUnlocked ? 'pointer' : 'not-allowed',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        transition: 'all 0.2s',
                      }}
                    >
                      {/* Avatar with Frame Preview */}
                      <div style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '50%',
                        backgroundImage: userProfile.avatar ? `url(${userProfile.avatar})` : 'none',
                        backgroundColor: userProfile.avatar ? 'transparent' : '#27272a',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        border: `3px solid ${frame.borderColor}`,
                        boxShadow: `0 0 14px ${frame.glowColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: 800,
                        fontSize: '18px',
                        flexShrink: 0,
                        position: 'relative',
                      }}>
                        {!userProfile.avatar && (userProfile.username[0] || 'F').toUpperCase()}
                        {!isUnlocked && (
                          <div style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(0,0,0,0.65)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                            <Lock size={15} color="#cbd5e1" />
                          </div>
                        )}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <h4 style={{ fontSize: '13px', fontWeight: 800, color: isUnlocked ? '#fff' : 'var(--text-muted)' }}>
                            {frame.name}
                          </h4>
                          {isSelected && (
                            <Check size={14} color="#f59e0b" strokeWidth={3} />
                          )}
                        </div>

                        <div style={{ fontSize: '11px', color: isUnlocked ? '#34d399' : '#94a3b8', marginTop: '2px' }}>
                          {frame.requiredExp === 0 ? 'Mặc định' : `${frame.requiredExp.toLocaleString()} EXP`}
                        </div>

                        <p style={{
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          lineHeight: 1.3,
                          marginTop: '3px',
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}>
                          {frame.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
