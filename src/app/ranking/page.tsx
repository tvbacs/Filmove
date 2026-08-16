'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { getUserRankInfo, getAvatarFrame, getCultivationSystem } from '@/data/cultivation';
import { fetchLeaderboardFromDb } from '@/lib/supabase';
import { Trophy, Crown, Sparkles, Scroll, UserCheck, ShieldCheck, Flame } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface LeaderboardUser {
  id?: string;
  username: string;
  avatar: string;
  avatarFrameId: string;
  cultivationExp: number;
  selectedSystemId: string;
  isCurrentUser?: boolean;
}

export default function RankingPage() {
  const { userProfile, setIsCultivationModalOpen } = useUser();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetchLeaderboardFromDb(50)
      .then((dbUsers) => {
        if (!isSubscribed) return;

        // Kết hợp dữ liệu từ Supabase và user hiện tại
        const list: LeaderboardUser[] = [...dbUsers];

        // Nếu user hiện tại chưa có trong danh sách DB thì thêm vào
        const existingIndex = list.findIndex(
          (u) => (userProfile.username && u.username.toLowerCase() === userProfile.username.toLowerCase())
        );

        if (existingIndex >= 0) {
          list[existingIndex] = {
            ...list[existingIndex],
            username: userProfile.username,
            avatar: userProfile.avatar || list[existingIndex].avatar,
            avatarFrameId: userProfile.avatarFrameId || list[existingIndex].avatarFrameId,
            cultivationExp: Math.max(list[existingIndex].cultivationExp, userProfile.cultivationExp),
            selectedSystemId: userProfile.selectedSystemId || list[existingIndex].selectedSystemId,
            isCurrentUser: true,
          };
        } else {
          list.push({
            username: userProfile.username || 'Bạn',
            avatar: userProfile.avatar || '',
            avatarFrameId: userProfile.avatarFrameId || 'default',
            cultivationExp: userProfile.cultivationExp || 100,
            selectedSystemId: userProfile.selectedSystemId || 'dau-pha',
            isCurrentUser: true,
          });
        }

        // Sắp xếp theo EXP giảm dần
        list.sort((a, b) => (b.cultivationExp || 0) - (a.cultivationExp || 0));

        setLeaderboard(list);
      })
      .catch((err) => {
        console.error('Failed to load cultivation leaderboard:', err);
        // Fallback hiển thị chính user hiện tại
        setLeaderboard([{
          username: userProfile.username || 'Bạn',
          avatar: userProfile.avatar || '',
          avatarFrameId: userProfile.avatarFrameId || 'default',
          cultivationExp: userProfile.cultivationExp || 100,
          selectedSystemId: userProfile.selectedSystemId || 'dau-pha',
          isCurrentUser: true,
        }]);
      })
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [userProfile]);

  const userRankInfo = getUserRankInfo(userProfile.cultivationExp, userProfile.selectedSystemId);
  const userCurrentFrame = getAvatarFrame(userProfile.avatarFrameId || 'default');

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '70px' }}>
      
      {/* Header Phong Thần */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: '#f59e0b',
          fontSize: '12px',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '1px',
          background: 'rgba(245, 158, 11, 0.12)',
          padding: '4px 14px',
          borderRadius: '999px',
          marginBottom: '10px',
        }}>
          <Crown size={14} />
          BẢNG PHONG THẦN TU TIÊN
        </div>

        <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
          Vinh Danh Đại Năng Cao Thủ
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '560px', margin: '0 auto', lineHeight: 1.6 }}>
          Tích cực điểm danh mỗi ngày, tu luyện cảnh giới và đàm đạo để gia tăng Tu Vi EXP và khắc tên lên Bảng Phong Thần!
        </p>
      </div>

      {/* Hero Card: Thẻ Tu Vi Của Bản Thân */}
      <div style={{
        maxWidth: '820px',
        margin: '0 auto 30px auto',
        padding: '18px 22px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(0, 0, 0, 0.6))',
        border: '1px solid rgba(245, 158, 11, 0.3)',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Avatar User */}
          <div style={{
            width: '54px',
            height: '54px',
            minWidth: '54px',
            minHeight: '54px',
            borderRadius: '50%',
            backgroundImage: userProfile.avatar ? `url(${userProfile.avatar})` : 'none',
            backgroundColor: userProfile.avatar ? 'transparent' : '#27272a',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            border: `2.5px solid ${userCurrentFrame.borderColor}`,
            boxShadow: `0 0 14px ${userCurrentFrame.glowColor}`,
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>
                {userProfile.username}
              </span>
              <span style={{
                fontSize: '10px',
                fontWeight: 800,
                color: '#f59e0b',
                background: 'rgba(245, 158, 11, 0.2)',
                padding: '2px 7px',
                borderRadius: '4px',
              }}>
                BẠN
              </span>
            </div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 700,
              color: userRankInfo.currentTier.badgeColor,
              marginTop: '3px',
            }}>
              <span>[ {userRankInfo.currentTier.name} ]</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                • {userRankInfo.system.name}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#f59e0b' }}>
              {userProfile.cultivationExp.toLocaleString()}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Tu Vi EXP
            </div>
          </div>

          <Link
            href="/cultivation"
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              border: 'none',
              color: '#000',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
              textDecoration: 'none',
              boxShadow: '0 0 12px rgba(245, 158, 11, 0.35)',
              transition: 'all 0.2s',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Đổi Hệ Thống Tu Luyện
          </Link>
        </div>
      </div>

      {/* Danh Sách Cao Thủ */}
      <div style={{ maxWidth: '820px', margin: '0 auto' }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 800,
          color: '#94a3b8',
          textTransform: 'uppercase',
          letterSpacing: '0.8px',
          marginBottom: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}>
          <Trophy size={14} color="#f59e0b" />
          <span>Danh Sách Đại Năng Tu Vi ({leaderboard.length})</span>
        </div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            Đang triệu hồi Bảng Phong Thần...
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {leaderboard.map((user, idx) => {
              const rankNumber = idx + 1;
              const rankInfo = getUserRankInfo(user.cultivationExp, user.selectedSystemId);
              const frame = getAvatarFrame(user.avatarFrameId || 'default');
              const isTop1 = rankNumber === 1;
              const isTop2 = rankNumber === 2;
              const isTop3 = rankNumber === 3;

              return (
                <div
                  key={`${user.username}-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 18px',
                    borderRadius: '12px',
                    background: user.isCurrentUser 
                      ? 'rgba(245, 158, 11, 0.12)' 
                      : '#121212',
                    border: user.isCurrentUser 
                      ? '1.5px solid rgba(245, 158, 11, 0.5)' 
                      : isTop1 
                      ? '1px solid rgba(255, 215, 0, 0.4)' 
                      : '1px solid rgba(255, 255, 255, 0.05)',
                    boxShadow: isTop1 ? '0 0 20px rgba(255, 215, 0, 0.18)' : '0 2px 10px rgba(0, 0, 0, 0.5)',
                    transition: 'all 0.2s',
                  }}
                >
                  {/* Left: Rank badge, Avatar, Name & Realm */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0, flex: 1 }}>
                    {/* Rank Badge Number */}
                    <div style={{
                      width: '32px',
                      height: '32px',
                      minWidth: '32px',
                      minHeight: '32px',
                      borderRadius: '50%',
                      background: isTop1 
                        ? 'linear-gradient(135deg, #ffd700, #f59e0b)' 
                        : isTop2 
                        ? 'linear-gradient(135deg, #e2e8f0, #94a3b8)' 
                        : isTop3 
                        ? 'linear-gradient(135deg, #f97316, #ea580c)' 
                        : 'rgba(255, 255, 255, 0.05)',
                      color: isTop1 || isTop2 || isTop3 ? '#000' : '#94a3b8',
                      fontWeight: 900,
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {rankNumber}
                    </div>

                    {/* Avatar with Frame */}
                    <div style={{
                      width: '42px',
                      height: '42px',
                      minWidth: '42px',
                      minHeight: '42px',
                      borderRadius: '50%',
                      backgroundImage: user.avatar ? `url(${user.avatar})` : 'none',
                      backgroundColor: user.avatar ? 'transparent' : '#27272a',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      border: `2px solid ${frame.borderColor}`,
                      boxShadow: `0 0 10px ${frame.glowColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '16px',
                      flexShrink: 0,
                    }}>
                      {!user.avatar && (user.username?.[0] || 'U').toUpperCase()}
                    </div>

                    {/* Name & System Tier */}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{
                          fontSize: '14px',
                          fontWeight: 800,
                          color: user.isCurrentUser ? '#f59e0b' : '#ffffff',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {user.username}
                        </span>
                        {user.isCurrentUser && (
                          <span style={{
                            fontSize: '9px',
                            color: '#f59e0b',
                            fontWeight: 800,
                            background: 'rgba(245, 158, 11, 0.2)',
                            padding: '1px 5px',
                            borderRadius: '3px',
                          }}>
                            BẠN
                          </span>
                        )}
                      </div>

                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: rankInfo.currentTier.badgeColor,
                        marginTop: '2px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        <span>[ {rankInfo.currentTier.name} ]</span>
                        <span style={{ color: '#64748b' }}>• {rankInfo.system.name}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: EXP */}
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '12px' }}>
                    <div style={{ fontSize: '15px', fontWeight: 900, color: '#f59e0b' }}>
                      {user.cultivationExp.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>
                      Tu Vi EXP
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}

