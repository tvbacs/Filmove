'use client';

import React, { useState, useRef } from 'react';
import { useUser } from '@/context/UserContext';
import { AVATAR_FRAMES, getAvatarFrame, getUserRankInfo, isUserEligibleForFrame } from '@/data/cultivation';
import { UserAvatar } from '@/components/UserAvatar';
import { 
  X, 
  Check, 
  Lock, 
  Square, 
  Upload, 
  Camera,
  Sparkles,
  Award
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

  const [activeTab, setActiveTab] = useState<'frame' | 'avatar'>('frame');
  const [previewFrameId, setPreviewFrameId] = useState<string>(userProfile.avatarFrameId || 'none');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isAvatarModalOpen) return null;

  const currentFrame = getAvatarFrame(userProfile.avatarFrameId || 'none');
  const activePreviewFrame = getAvatarFrame(previewFrameId);
  const isPreviewUnlocked = isUserEligibleForFrame(userProfile, activePreviewFrame);
  const isPreviewSelected = userProfile.avatarFrameId === activePreviewFrame.id;
  const isExclusiveFrame = activePreviewFrame.id === 'frame-16' || activePreviewFrame.name?.includes('Thái Sơ Sáng Thế');
  const rankInfo = getUserRankInfo(userProfile.cultivationExp, userProfile.selectedSystemId);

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
        showToast('Đã cập nhật ảnh đại diện thành công!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyFrame = () => {
    if (!isPreviewUnlocked) {
      if (isExclusiveFrame) {
        showToast('Khung này là Độc Quyền dành riêng cho Đạo Chủ (bactrv.52@gmail)!');
      } else {
        showToast(`Cần tối thiểu ${activePreviewFrame.requiredExp.toLocaleString()} EXP để mở khóa khung này!`);
      }
      return;
    }
    setAvatarFrame(activePreviewFrame.id);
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
        zIndex: 99999,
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
          maxWidth: '780px',
          margin: '0 auto',
          background: '#101014',
          border: 'none',
          borderRadius: 'var(--radius-xl)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95), 0 0 40px rgba(245, 158, 11, 0.1)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
          padding: 0,
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#15151a',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '9px',
              background: '#22222a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Sparkles size={18} color="#f59e0b" />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#fff' }}>
                Khung Avatar & Danh Hiệu
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Tùy biến khung hào quang anime và tiên hiệp lộng lẫy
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

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(0,0,0,0.3)',
        }}>
          <button
            onClick={() => setActiveTab('frame')}
            style={{
              flex: 1,
              padding: '13px',
              fontSize: '13px',
              fontWeight: 800,
              color: activeTab === 'frame' ? '#f59e0b' : '#94a3b8',
              background: activeTab === 'frame' ? 'rgba(245, 158, 11, 0.08)' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'frame' ? '2px solid #f59e0b' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s',
            }}
          >
            <Sparkles size={15} />
            <span>Kho Khung Avatar ({AVATAR_FRAMES.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('avatar')}
            style={{
              flex: 1,
              padding: '13px',
              fontSize: '13px',
              fontWeight: 800,
              color: activeTab === 'avatar' ? '#f59e0b' : '#94a3b8',
              background: activeTab === 'avatar' ? 'rgba(245, 158, 11, 0.08)' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'avatar' ? '2px solid #f59e0b' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s',
            }}
          >
            <Camera size={15} />
            <span>Đổi Ảnh Đại Diện</span>
          </button>
        </div>

        {/* Modal Body */}
        <div style={{
          padding: '18px 20px',
          overflowY: 'auto',
          flex: 1,
        }}>
          {activeTab === 'frame' ? (
            /* ================= TAB 1: DANH SÁCH KHUNG AVATAR LỘNG LẪY ================= */
            <div>
              {/* Top Showcase Preview Box */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(24, 24, 32, 0.9) 0%, rgba(14, 14, 18, 0.95) 100%)',
                borderRadius: '16px',
                padding: '18px 22px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  {/* Large Avatar Showcase */}
                  <div style={{ padding: '8px' }}>
                    <UserAvatar
                      avatarUrl={userProfile.avatar}
                      username={userProfile.username}
                      frameId={previewFrameId}
                      size={68}
                      showGlow={true}
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
                        {activePreviewFrame.name}
                      </h4>
                      {activePreviewFrame.iconNumber !== undefined && activePreviewFrame.iconNumber > 0 && (
                        <span style={{
                          fontSize: '11px',
                          fontWeight: 900,
                          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                          color: '#000',
                          padding: '1px 7px',
                          borderRadius: '4px',
                        }}>
                          Khung #{activePreviewFrame.iconNumber}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '360px', lineHeight: 1.4, marginBottom: '6px' }}>
                      {activePreviewFrame.description}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: isExclusiveFrame 
                          ? (isPreviewUnlocked ? '#00f0ff' : '#f87171')
                          : (isPreviewUnlocked ? '#34d399' : '#f87171'),
                      }}>
                        {isExclusiveFrame
                          ? (isPreviewUnlocked ? '✨ Đặc Quyền Sáng Lập (bactrv.52@gmail - Đã Mở Khóa)' : '🔒 Độc Quyền (Chỉ dành riêng cho bactrv.52@gmail)')
                          : activePreviewFrame.requiredExp === 0
                            ? 'Mở khóa sẵn'
                            : `Yêu cầu: ${activePreviewFrame.requiredExp.toLocaleString()} EXP (Hiện có: ${userProfile.cultivationExp.toLocaleString()})`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Apply Button */}
                <div>
                  <button
                    onClick={handleApplyFrame}
                    disabled={!isPreviewUnlocked || isPreviewSelected}
                    style={{
                      padding: '10px 24px',
                      borderRadius: '999px',
                      fontSize: '13px',
                      fontWeight: 800,
                      background: isPreviewSelected 
                        ? 'rgba(255, 255, 255, 0.08)' 
                        : isPreviewUnlocked 
                          ? 'linear-gradient(135deg, #f59e0b, #d97706)' 
                          : 'rgba(255, 255, 255, 0.05)',
                      color: isPreviewSelected ? '#94a3b8' : isPreviewUnlocked ? '#000000' : '#64748b',
                      border: 'none',
                      cursor: isPreviewUnlocked && !isPreviewSelected ? 'pointer' : 'not-allowed',
                      boxShadow: isPreviewUnlocked && !isPreviewSelected ? '0 4px 16px rgba(245, 158, 11, 0.4)' : 'none',
                      transition: 'all 0.2s',
                    }}
                  >
                    {isPreviewSelected ? 'Đang Dùng' : isPreviewUnlocked ? 'Sử Dụng Khung' : isExclusiveFrame ? 'Độc Quyền' : 'Chưa Đủ EXP'}
                  </button>
                </div>
              </div>

              {/* Grid 16 Khung Avatar (Chuẩn layout như ảnh mẫu) */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))',
                gap: '12px',
              }}>
                {AVATAR_FRAMES.map((frame) => {
                  const isUnlocked = isUserEligibleForFrame(userProfile, frame);
                  const isEquipped = userProfile.avatarFrameId === frame.id;
                  const isPreviewing = previewFrameId === frame.id;

                  return (
                    <div
                      key={frame.id}
                      onClick={() => setPreviewFrameId(frame.id)}
                      style={{
                        position: 'relative',
                        aspectRatio: '1 / 1',
                        borderRadius: '12px',
                        background: '#16161c',
                        border: isPreviewing ? '2px solid #f59e0b' : '2px solid transparent',
                        boxShadow: isPreviewing ? '0 0 16px rgba(245, 158, 11, 0.5)' : 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '8px',
                        transition: 'all 0.2s',
                        userSelect: 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!isPreviewing) e.currentTarget.style.background = '#202028';
                      }}
                      onMouseLeave={(e) => {
                        if (!isPreviewing) e.currentTarget.style.background = '#16161c';
                      }}
                    >
                      {/* Inner Thumbnail Preview */}
                      <div style={{
                        position: 'relative',
                        width: '46px',
                        height: '46px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '6px',
                      }}>
                        {frame.id === 'none' ? (
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: '#22222a',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '9px',
                            fontWeight: 700,
                            color: '#94a3b8',
                            textAlign: 'center',
                            lineHeight: 1.1,
                          }}>
                            Không<br />khung
                          </div>
                        ) : (
                          <div
                            style={{
                              width: '100%',
                              height: '100%',
                              pointerEvents: 'none',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                            dangerouslySetInnerHTML={{ __html: frame.svgArt || '' }}
                          />
                        )}

                        {/* Lock Icon nếu chưa đủ EXP */}
                        {!isUnlocked && (
                          <div style={{
                            position: 'absolute',
                            inset: '-4px',
                            background: 'rgba(0, 0, 0, 0.65)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 10,
                          }}>
                            <Lock size={14} color="#e2e8f0" />
                          </div>
                        )}
                      </div>

                      {/* Name / Title underneath */}
                      <span 
                        title={frame.name}
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: isPreviewing ? '#f59e0b' : isUnlocked ? '#cbd5e1' : '#64748b',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          maxWidth: '100%',
                          textAlign: 'center',
                        }}
                      >
                        {frame.iconNumber === 0 ? 'Không dùng' : frame.name}
                      </span>

                      {/* Equipped Badge */}
                      {isEquipped && (
                        <div style={{
                          position: 'absolute',
                          top: '4px',
                          right: '4px',
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          background: '#10b981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <Check size={9} color="#fff" strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* ================= TAB 2: ĐỔI ẢNH ĐẠI DIỆN ================= */
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px 16px',
              textAlign: 'center',
            }}>
              {/* Large Avatar Centerpiece with Frame */}
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  position: 'relative',
                  padding: '12px',
                  cursor: 'pointer',
                  marginBottom: '16px',
                  transition: 'transform 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                title="Bấm để chọn ảnh mới từ máy"
              >
                <UserAvatar
                  avatarUrl={userProfile.avatar}
                  username={userProfile.username}
                  frameId={userProfile.avatarFrameId}
                  size={96}
                  showGlow={true}
                />
                
                <div style={{
                  position: 'absolute',
                  bottom: '12px',
                  right: '12px',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.8)',
                  color: '#000',
                  zIndex: 10,
                }}>
                  <Camera size={16} />
                </div>
              </div>

              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                style={{ display: 'none' }} 
              />

              <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
                {userProfile.username}
              </h4>
              <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '380px', lineHeight: 1.5, marginBottom: '24px' }}>
                Chọn ảnh chân dung hoặc hình đại diện yêu thích từ thư viện ảnh trên điện thoại hoặc máy tính của bạn.
              </p>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', maxWidth: '320px' }}>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '13px 20px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    color: '#000000',
                    fontSize: '14px',
                    fontWeight: 800,
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 4px 20px rgba(245, 158, 11, 0.4)',
                    transition: 'all 0.2s',
                  }}
                >
                  <Upload size={17} />
                  <span>Chọn & Tải Ảnh Lên</span>
                </button>

                {userProfile.avatar && (
                  <button
                    onClick={() => {
                      setAvatar('');
                      showToast('Đã đặt lại Avatar mặc định!');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      width: '100%',
                      padding: '10px 16px',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.06)',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 700,
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    <span>Dùng Avatar Chữ Mặc Định</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
