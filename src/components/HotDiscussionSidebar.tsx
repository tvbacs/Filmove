'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { UserAvatar } from '@/components/UserAvatar';
import { Flame, Star, MessageCircle, ThumbsUp, ArrowRight, Send, MessageSquare, LogIn } from 'lucide-react';

import { likeCommentInDb, fetchUserLikedCommentIds } from '@/lib/supabase';

interface HotComment {
  id: string;
  user: string;
  avatar: string;
  cultivationTier?: string;
  timeAgo: string;
  content: string;
  likes: number;
}

interface TrendingMovieInfo {
  title: string;
  subTitle: string;
  slug: string;
  rating: number;
  episodeText: string;
  year: number;
  backdropUrl: string;
  todayCommentsCount: string;
}

export const HotDiscussionSidebar: React.FC = () => {
  const { activeCategory, showToast, isLoggedIn, setIsAuthModalOpen, userProfile, addComment, likeComment } = useUser();
  const [tab, setTab] = useState<'newest' | 'top'>('newest');
  const [movie, setMovie] = useState<TrendingMovieInfo | null>(null);
  const [comments, setComments] = useState<HotComment[]>([]);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [likeCountMap, setLikeCountMap] = useState<Record<string, number>>({});
  const [inputComment, setInputComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [imgSrc, setImgSrc] = useState<string>('');

  // Tải dữ liệu thật từ API phân tích database
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/trending-comments?category=${activeCategory}`)
      .then((res) => res.json())
      .then(async (data) => {
        if (isSubscribed && data.success && data.movie) {
          setMovie(data.movie);
          setImgSrc(data.movie.backdropUrl);

          let likedIds = new Set<string>();
          try {
            if (userProfile?.id) {
              likedIds = await fetchUserLikedCommentIds(userProfile.id);
              localStorage.setItem('filmove_liked_comment_ids', JSON.stringify(Array.from(likedIds)));
            } else {
              const rawLiked = localStorage.getItem('filmove_liked_comment_ids');
              if (rawLiked) likedIds = new Set(JSON.parse(rawLiked));
            }
          } catch {}

          const lMap: Record<string, boolean> = {};
          const cMap: Record<string, number> = {};

          const fetchedComments: HotComment[] = (data.comments || []).map((c: any) => {
            const isLiked = likedIds.has(c.id);
            const likes = typeof c.likes === 'number' ? c.likes : 0;
            lMap[c.id] = isLiked;
            cMap[c.id] = likes;
            return {
              ...c,
              likes,
            };
          });

          setLikedMap(lMap);
          setLikeCountMap(cMap);
          setComments(fetchedComments);
        }
      })
      .catch((err) => console.error('Failed to fetch trending comments:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory, userProfile?.id]);

  const handleLike = (commentId: string, baseLikes: number) => {
    if (!isLoggedIn || !userProfile?.id) {
      if (setIsAuthModalOpen) setIsAuthModalOpen(true);
      if (showToast) showToast('Vui lòng đăng nhập để thích bình luận');
      return;
    }

    const isLiked = !!likedMap[commentId];
    const currentLikes = likeCountMap[commentId] !== undefined ? likeCountMap[commentId] : (baseLikes || 0);
    const targetLikes = isLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1;
    const newLiked = !isLiked;

    setLikedMap((prev) => ({ ...prev, [commentId]: newLiked }));
    setLikeCountMap((prev) => ({ ...prev, [commentId]: targetLikes }));

    try {
      const rawLiked = localStorage.getItem('filmove_liked_comment_ids');
      const likedSet = new Set<string>(rawLiked ? JSON.parse(rawLiked) : []);
      if (newLiked) {
        likedSet.add(commentId);
      } else {
        likedSet.delete(commentId);
      }
      localStorage.setItem('filmove_liked_comment_ids', JSON.stringify(Array.from(likedSet)));
    } catch {}

    if (commentId && !commentId.startsWith('live-cmt-') && !commentId.startsWith('local-')) {
      likeCommentInDb(commentId, userProfile.id, newLiked).catch(() => {});
    }

    if (showToast) showToast(newLiked ? 'Đã thích bình luận' : 'Đã bỏ thích');
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputComment.trim()) return;

    if (!isLoggedIn) {
      if (setIsAuthModalOpen) setIsAuthModalOpen(true);
      if (showToast) showToast('Vui lòng đăng nhập để bình luận');
      return;
    }

    if (!movie) return;

    const newCommentItem: HotComment = {
      id: `live-cmt-${Date.now()}`,
      user: userProfile?.username || userProfile?.nickname || 'Bạn',
      avatar: userProfile?.avatar || '',
      cultivationTier: 'Đạo Hữu',
      timeAgo: 'Vừa xong',
      content: inputComment.trim(),
      likes: 1,
    };

    setComments((prev) => [newCommentItem, ...prev]);
    if (addComment) {
      addComment(movie.slug, 0, inputComment.trim());
    }
    setInputComment('');
    if (showToast) showToast('Đã gửi bình luận thành công!');
  };

  const sortedComments = [...comments].sort((a, b) => {
    const aLikes = likeCountMap[a.id] !== undefined ? likeCountMap[a.id] : a.likes;
    const bLikes = likeCountMap[b.id] !== undefined ? likeCountMap[b.id] : b.likes;
    if (tab === 'top') {
      return bLikes - aLikes;
    }
    return 0; // Giữ nguyên thứ tự mới nhất
  });

  const sectionTitle =
    activeCategory === 'anime'
      ? 'Anime Sôi Nổi Hôm Nay'
      : activeCategory === 'hh3d'
      ? 'HH3D Sôi Nổi Hôm Nay'
      : 'Phim Sôi Nổi Hôm Nay';

  return (
    <aside
      className="hot-discussion-sidebar"
      style={{
        background: '#121317',
        border: 'none',
        borderRadius: '8px',
        padding: '18px',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Header Section */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '16px',
        }}
      >
        <Flame size={16} color="#ef4444" />
        <h3
          style={{
            fontSize: '14.5px',
            fontWeight: 800,
            color: '#ffffff',
            letterSpacing: '0.4px',
            textTransform: 'uppercase',
            margin: 0,
          }}
        >
          {sectionTitle}
        </h3>
      </div>

      {isLoading || !movie ? (
        /* Loading Skeleton */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              width: '100%',
              aspectRatio: '16 / 9.5',
              borderRadius: '6px',
              background: 'rgba(255, 255, 255, 0.06)',
            }}
          />
          <div style={{ height: '18px', width: '60%', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px' }} />
          <div style={{ height: '36px', width: '100%', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '6px' }} />
          <div style={{ height: '60px', width: '100%', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '6px' }} />
        </div>
      ) : (
        <>
          {/* Featured Movie Banner Card */}
          <Link
            href={`/movie/${movie.slug}`}
            style={{
              display: 'block',
              position: 'relative',
              borderRadius: '6px',
              overflow: 'hidden',
              aspectRatio: '16 / 9.5',
              textDecoration: 'none',
              marginBottom: '16px',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.7)',
              border: 'none',
              background: '#1a1c23',
              transition: 'transform 0.25s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <img
              src={imgSrc || movie.backdropUrl}
              alt=""
              onError={() => {
                setImgSrc('https://phimimg.com/upload/vod/20240310-1/d61250d0c1670917fd783a1b48cbb29c.jpg');
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
            {/* Gradient Overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 50%, rgba(0,0,0,0.1) 100%)',
              }}
            />

            {/* Text & Badges Overlay */}
            <div
              style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                right: '12px',
                zIndex: 2,
              }}
            >
              <h4
                style={{
                  fontSize: '15px',
                  fontWeight: 800,
                  color: '#ffffff',
                  lineHeight: 1.3,
                  margin: '0 0 2px 0',
                  textShadow: '0 2px 6px rgba(0,0,0,0.9)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {movie.title}
              </h4>
              {movie.subTitle && (
                <div
                  style={{
                    fontSize: '12px',
                    color: '#cbd5e1',
                    marginBottom: '8px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {movie.subTitle}
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    background: 'rgba(0, 0, 0, 0.65)',
                    border: 'none',
                    color: '#f59e0b',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: '4px',
                  }}
                >
                  <Star size={11} fill="#f59e0b" />
                  {movie.rating}
                </span>
                <span
                  style={{
                    background: 'rgba(0, 0, 0, 0.65)',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: '4px',
                  }}
                >
                  {movie.episodeText}
                </span>
                <span
                  style={{
                    background: 'rgba(0, 0, 0, 0.65)',
                    border: 'none',
                    color: '#94a3b8',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '2px 7px',
                    borderRadius: '4px',
                  }}
                >
                  {movie.year}
                </span>
              </div>
            </div>
          </Link>

          {/* Discussion Stats Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              paddingBottom: '14px',
              borderBottom: 'none',
              marginBottom: '14px',
            }}
          >
            <MessageCircle size={15} color="#f59e0b" />
            <span style={{ fontSize: '12.5px', color: '#cbd5e1' }}>
              <strong style={{ color: '#f59e0b', fontWeight: 800 }}>{comments.length}</strong> bình luận
            </span>
          </div>

          {/* Sub Tabs: Mới Nhất / Nổi Bật */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '14px',
              borderBottom: 'none',
              paddingBottom: '2px',
            }}
          >
            <button
              onClick={() => setTab('newest')}
              style={{
                background: 'none',
                border: 'none',
                color: tab === 'newest' ? '#ffffff' : '#94a3b8',
                fontSize: '13px',
                fontWeight: tab === 'newest' ? 800 : 600,
                cursor: 'pointer',
                padding: '6px 0 8px 0',
                position: 'relative',
                transition: 'color 0.2s',
              }}
            >
              Mới nhất
              {tab === 'newest' && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-1px',
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: '#f59e0b',
                    borderRadius: '2px',
                  }}
                />
              )}
            </button>

            <button
              onClick={() => setTab('top')}
              style={{
                background: 'none',
                border: 'none',
                color: tab === 'top' ? '#ffffff' : '#94a3b8',
                fontSize: '13px',
                fontWeight: tab === 'top' ? 800 : 600,
                cursor: 'pointer',
                padding: '6px 0 8px 0',
                position: 'relative',
                transition: 'color 0.2s',
              }}
            >
              Nổi bật
              {tab === 'top' && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-1px',
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: '#f59e0b',
                    borderRadius: '2px',
                  }}
                />
              )}
            </button>
          </div>

          {/* Comment Input Box or Gated Login Prompt */}
          {!isLoggedIn ? (
            <div
              onClick={() => {
                if (setIsAuthModalOpen) setIsAuthModalOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '6px',
                padding: '8px 12px',
                marginBottom: '16px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.16)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.07)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <LogIn size={14} color="#f59e0b" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: 600 }}>
                  <strong style={{ color: '#f59e0b' }}>Đăng nhập</strong> để bình luận
                </span>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  color: '#000000',
                  background: '#f59e0b',
                  padding: '4px 9px',
                  borderRadius: '4px',
                  flexShrink: 0,
                  boxShadow: '0 2px 6px rgba(245, 158, 11, 0.25)',
                }}
              >
                Đăng nhập
              </span>
            </div>
          ) : (
            <form
              onSubmit={handleCommentSubmit}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '6px',
                padding: '6px 8px 6px 12px',
                marginBottom: '16px',
              }}
            >
              <UserAvatar
                avatarUrl={userProfile?.avatar}
                username={userProfile?.username || userProfile?.nickname || 'Bạn'}
                frameId={userProfile?.avatarFrameId}
                size={24}
                showGlow={false}
              />
              <input
                type="text"
                value={inputComment}
                onChange={(e) => setInputComment(e.target.value)}
                placeholder="Viết bình luận..."
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#ffffff',
                  fontSize: '12.5px',
                  minWidth: 0,
                }}
              />
              <button
                type="submit"
                disabled={!inputComment.trim()}
                style={{
                  background: inputComment.trim() ? '#f59e0b' : 'rgba(255, 255, 255, 0.06)',
                  border: 'none',
                  borderRadius: '4px',
                  width: '28px',
                  height: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: inputComment.trim() ? 'pointer' : 'default',
                  color: inputComment.trim() ? '#000000' : '#64748b',
                  flexShrink: 0,
                  transition: 'all 0.2s',
                }}
                title="Gửi bình luận"
              >
                <Send size={13} />
              </button>
            </form>
          )}

          {/* Real Comments List or Clean Empty State */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
            {sortedComments.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '24px 12px',
                  color: '#94a3b8',
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '6px',
                }}
              >
                <MessageSquare size={26} color="#64748b" style={{ margin: '0 auto 8px', display: 'block', opacity: 0.6 }} />
                <p style={{ margin: 0, fontSize: '12.5px', fontWeight: 600, color: '#cbd5e1' }}>
                  Chưa có bình luận nào
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#64748b' }}>
                  Hãy là người đầu tiên chia sẻ cảm nghĩ của bạn!
                </p>
              </div>
            ) : (
              sortedComments.map((c) => {
                const isLiked = likedMap[c.id];
                const likesCount = likeCountMap[c.id] !== undefined ? likeCountMap[c.id] : c.likes;

                return (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'flex-start',
                    }}
                  >
                    {/* User Avatar with Initial Letter Fallback */}
                    <UserAvatar
                      avatarUrl={c.avatar}
                      username={c.user}
                      size={34}
                      showGlow={false}
                    />

                    {/* Comment Content Block */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#ffffff' }}>
                          {c.user}
                        </span>
                        {Boolean(c.cultivationTier && c.cultivationTier !== 'VIP') && (
                          <span
                            style={{
                              background: 'rgba(245, 158, 11, 0.15)',
                              color: '#f59e0b',
                              fontSize: '9.5px',
                              fontWeight: 800,
                              padding: '1px 6px',
                              borderRadius: '3px',
                            }}
                          >
                            {c.cultivationTier}
                          </span>
                        )}
                        <span style={{ fontSize: '11px', color: '#64748b', marginLeft: 'auto' }}>
                          {c.timeAgo}
                        </span>
                      </div>

                      <p
                        style={{
                          fontSize: '12.5px',
                          color: '#cbd5e1',
                          lineHeight: 1.45,
                          margin: '0 0 6px 0',
                          wordBreak: 'break-word',
                        }}
                      >
                        {c.content}
                      </p>

                      {/* Actions: Like */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <button
                          onClick={() => handleLike(c.id, c.likes)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: isLiked ? '#f59e0b' : '#94a3b8',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: 0,
                            transition: 'color 0.2s',
                          }}
                        >
                          <ThumbsUp size={12} color={isLiked ? '#f59e0b' : '#94a3b8'} />
                          <span>{typeof likesCount === 'number' ? likesCount : 0}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Button: Xem tất cả bình luận */}
          <Link
            href={`/movie/${movie.slug}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              width: '100%',
              padding: '9px 14px',
              borderRadius: '6px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: 'none',
              color: '#cbd5e1',
              fontSize: '12.5px',
              fontWeight: 700,
              textDecoration: 'none',
              boxSizing: 'border-box',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.09)';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.color = '#cbd5e1';
            }}
          >
            <span>Xem tất cả bình luận</span>
            <ArrowRight size={13} />
          </Link>
        </>
      )}
    </aside>
  );
};
