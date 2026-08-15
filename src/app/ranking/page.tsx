'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { getUserRankInfo, getCultivationSystem } from '@/data/cultivation';
import { Movie } from '@/types/movie';
import { formatViews } from '@/utils/format';
import { Trophy, Flame, Zap, Crown, Star, Eye, Sparkles, Medal } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function RankingPage() {
  const { userProfile, setIsCultivationModalOpen } = useUser();
  const [rankingTab, setRankingTab] = useState<'cultivation' | 'movies'>('cultivation');
  const [movieCategory, setMovieCategory] = useState<'all' | 'hh3d' | 'anime'>('all');
  const [realRankMovies, setRealRankMovies] = useState<Movie[]>([]);
  const [isLoadingMovies, setIsLoadingMovies] = useState(false);

  useEffect(() => {
    let isSubscribed = true;
    setIsLoadingMovies(true);
    fetch(`/api/movies?category=${movieCategory}&page=1&limit=20`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          setRealRankMovies(json.movies);
        }
      })
      .catch((err) => console.error('Failed to load ranking movies:', err))
      .finally(() => {
        if (isSubscribed) setIsLoadingMovies(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [movieCategory]);

  const topViewsMovies = [...realRankMovies].sort((a, b) => (b.views || 0) - (a.views || 0));

  // Mock Top 10 Cultivators on server
  const topCultivators = [
    { rank: 1, name: 'TieuViem_DauDe', exp: 85200, systemId: 'dau-pha', avatar: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=100&auto=format&fit=crop&q=80' },
    { rank: 2, name: 'HanLap_ChayNhanh', exp: 76400, systemId: 'pham-nhan', avatar: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?w=100&auto=format&fit=crop&q=80' },
    { rank: 3, name: 'WangLin_SatThan', exp: 68900, systemId: 'tien-nghich', avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80' },
    { rank: 4, name: 'SungJinWoo_Arise', exp: 59000, systemId: 'solo-leveling', avatar: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=100&auto=format&fit=crop&q=80' },
    { rank: 5, name: 'HoangThienDe_Hoang', exp: 52100, systemId: 'the-gioi-hoan-my', avatar: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=100&auto=format&fit=crop&q=80' },
    { rank: 6, name: 'Luffy_Nika', exp: 44300, systemId: 'one-piece', avatar: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=100&auto=format&fit=crop&q=80' },
    { rank: 7, name: 'Gojo_VoLuong', exp: 38200, systemId: 'jujutsu-kaisen', avatar: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=100&auto=format&fit=crop&q=80' },
    { rank: 8, name: 'DuongTam_HaiThan', exp: 31000, systemId: 'dau-la', avatar: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=100&auto=format&fit=crop&q=80' },
    { rank: 9, name: userProfile.username, exp: userProfile.cultivationExp, systemId: userProfile.selectedSystemId, avatar: userProfile.avatar, isCurrentUser: true },
  ];

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: '#ffd700',
          fontSize: '12px',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '8px',
        }}>
          <Crown size={16} />
          BẢNG PHONG THẦN VÀ XẾP HẠNG
        </div>
        <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 900, color: '#fff', marginBottom: '12px' }}>
          Vinh Danh Top Cao Thủ & Phim Đình Đám
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '560px', margin: '0 auto' }}>
          Tích cực xem phim, điểm danh mỗi ngày và thảo luận bình luận để gia tăng Tu Vi EXP và khắc tên lên Bảng Phong Thần!
        </p>
      </div>

      {/* Tabs Switcher: Cultivation vs Movies */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '36px' }}>
        <button
          onClick={() => setRankingTab('cultivation')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 24px',
            borderRadius: '999px',
            fontSize: '14px',
            fontWeight: 800,
            background: rankingTab === 'cultivation' ? 'linear-gradient(135deg, #ffd700, #f59e0b)' : 'var(--bg-card)',
            color: rankingTab === 'cultivation' ? '#000' : 'var(--text-secondary)',
            boxShadow: rankingTab === 'cultivation' ? '0 0 20px rgba(255, 215, 0, 0.4)' : 'none',
            border: '1px solid var(--border-subtle)',
            transition: 'all 0.2s',
          }}
        >
          <Trophy size={16} />
          Bảng Phong Thần Tu Tiên
        </button>
        <button
          onClick={() => setRankingTab('movies')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 24px',
            borderRadius: '999px',
            fontSize: '14px',
            fontWeight: 800,
            background: rankingTab === 'movies' ? 'linear-gradient(135deg, #06b6d4, #3b82f6)' : 'var(--bg-card)',
            color: rankingTab === 'movies' ? '#000' : 'var(--text-secondary)',
            boxShadow: rankingTab === 'movies' ? '0 0 20px rgba(6, 182, 212, 0.4)' : 'none',
            border: '1px solid var(--border-subtle)',
            transition: 'all 0.2s',
          }}
        >
          <Flame size={16} />
          Top Phim Xem Nhiều Nhất
        </button>
      </div>

      {/* 1. Bảng Phong Thần Tu Tiên */}
      {rankingTab === 'cultivation' && (
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {topCultivators.map((user) => {
              const rankInfo = getUserRankInfo(user.exp, user.systemId);
              const isTop1 = user.rank === 1;
              const isTop2 = user.rank === 2;
              const isTop3 = user.rank === 3;

              return (
                <div
                  key={user.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 20px',
                    borderRadius: 'var(--radius-lg)',
                    background: user.isCurrentUser 
                      ? 'rgba(245, 158, 11, 0.12)' 
                      : 'var(--bg-card)',
                    border: user.isCurrentUser 
                      ? '2px solid #f59e0b' 
                      : isTop1 
                      ? '1px solid rgba(255, 215, 0, 0.5)' 
                      : '1px solid var(--border-subtle)',
                    boxShadow: isTop1 ? '0 0 25px rgba(255, 215, 0, 0.2)' : 'none',
                  }}
                >
                  {/* Left: Rank number & Avatar & Name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {/* Rank Badge */}
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: isTop1 
                        ? 'linear-gradient(135deg, #ffd700, #f59e0b)' 
                        : isTop2 
                        ? 'linear-gradient(135deg, #cbd5e1, #94a3b8)' 
                        : isTop3 
                        ? 'linear-gradient(135deg, #f97316, #ea580c)' 
                        : 'var(--bg-secondary)',
                      color: isTop1 || isTop2 || isTop3 ? '#000' : 'var(--text-muted)',
                      fontWeight: 900,
                      fontSize: '15px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {user.rank}
                    </div>

                    {/* Avatar */}
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      backgroundImage: user.avatar ? `url(${user.avatar})` : 'none',
                      backgroundColor: user.avatar ? 'transparent' : '#27272a',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      border: `2px solid ${rankInfo.currentTier.badgeColor}`,
                      boxShadow: `0 0 10px ${rankInfo.currentTier.glowColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '17px',
                      flexShrink: 0,
                    }}>
                      {!user.avatar && (user.name?.[0] || 'U').toUpperCase()}
                    </div>

                    {/* Name & Title */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 800, color: '#fff' }}>
                          {user.name}
                        </span>
                        {user.isCurrentUser && (
                          <span style={{ fontSize: '10px', color: '#f59e0b', fontWeight: 800, background: 'rgba(245, 158, 11, 0.2)', padding: '1px 6px', borderRadius: '4px' }}>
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
                      }}>
                        <span>[ {rankInfo.currentTier.name} ]</span>
                        <span style={{ color: 'var(--text-muted)' }}>• {rankInfo.system.name}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: EXP */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '16px', fontWeight: 900, color: '#ffd700' }}>
                      {user.exp.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Tu Vi EXP
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: 'center', marginTop: '28px' }}>
            <button
              onClick={() => setIsCultivationModalOpen(true)}
              style={{
                padding: '10px 24px',
                borderRadius: '999px',
                background: 'rgba(245, 158, 11, 0.15)',
                border: '1px solid rgba(245, 158, 11, 0.4)',
                color: '#f59e0b',
                fontSize: '13px',
                fontWeight: 700,
              }}
            >
              ⚙️ Đổi Con Đường Tu Luyện Của Bạn
            </button>
          </div>
        </div>
      )}

      {/* 2. Top Phim Xem Nhiều Nhất */}
      {rankingTab === 'movies' && (
        <div style={{ maxWidth: '860px', margin: '0 auto' }}>
          {/* Category Filter Switcher */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
            {(['all', 'hh3d', 'anime'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setMovieCategory(cat)}
                style={{
                  padding: '6px 18px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 800,
                  background: movieCategory === cat ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#121212',
                  color: movieCategory === cat ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: movieCategory === cat ? '0 0 14px rgba(245, 158, 11, 0.4)' : '0 2px 8px rgba(0,0,0,0.4)',
                  transition: 'all 0.2s',
                }}
              >
                {cat === 'all' ? 'Tất Cả' : cat === 'hh3d' ? 'Hoạt Hình 3D' : 'Anime'}
              </button>
            ))}
          </div>

          {isLoadingMovies ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              Đang tải bảng xếp hạng phim từ máy chủ...
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {topViewsMovies.map((movie, idx) => (
                <div
                  key={movie.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '12px 18px',
                    borderRadius: 'var(--radius-lg)',
                    background: '#121212',
                    border: 'none',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                  }}
                >
                  <div style={{
                    fontSize: '20px',
                    fontWeight: 900,
                    color: idx === 0 ? '#ffd700' : idx === 1 ? '#cbd5e1' : idx === 2 ? '#f97316' : 'var(--text-muted)',
                    width: '30px',
                    textAlign: 'center',
                  }}>
                    #{idx + 1}
                  </div>

                  <div style={{
                    width: '52px',
                    height: '70px',
                    borderRadius: '6px',
                    overflow: 'hidden',
                    flexShrink: 0,
                    backgroundColor: '#1a1a1a',
                  }}>
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                      <span className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'} style={{ fontSize: '9px', padding: '1px 5px' }}>
                        {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                      </span>
                      <span style={{ fontSize: '11px', color: '#34d399', fontWeight: 700 }}>
                        Tập {movie.currentEpisode}
                      </span>
                    </div>

                    <Link href={`/movie/${movie.slug}`} style={{ textDecoration: 'none' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {movie.title}
                      </h3>
                    </Link>

                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {movie.originalTitle || movie.genres.slice(0, 3).join(', ')}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b', fontSize: '13px', fontWeight: 800 }}>
                      <Eye size={14} />
                      <span>{formatViews(movie.views)}</span>
                    </div>
                    {movie.rating > 0 && (
                      <div style={{ fontSize: '11px', color: '#ffd700', marginTop: '2px' }}>
                        ⭐ {movie.rating}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
