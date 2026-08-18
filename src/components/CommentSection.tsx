'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { getUserRankInfo, getAvatarFrame } from '@/data/cultivation';
import { UserAvatar } from '@/components/UserAvatar';
import { 
  MessageSquare, 
  Heart, 
  Send, 
  User, 
  LogIn, 
  ChevronLeft, 
  ChevronRight, 
  Flame, 
  Clock 
} from 'lucide-react';

interface CommentSectionProps {
  movieSlug: string;
  episodeNumber?: number;
  isWholeMovie?: boolean;
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  movieSlug,
  episodeNumber = 0,
  isWholeMovie = false,
}) => {
  const { isLoggedIn, setIsAuthModalOpen, userProfile, comments, addComment, likeComment, loadCommentsForEpisode } = useUser();
  const [content, setContent] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'top'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const commentSectionRef = useRef<HTMLDivElement>(null);

  const isWhole = isWholeMovie || episodeNumber === 0;
  const effectiveEpisodeNumber = isWhole ? 0 : episodeNumber;
  const key = `${movieSlug}-${effectiveEpisodeNumber}`;
  const commentList = comments?.[key] || [];

  // Tải bình luận thật từ Supabase Database cho tập phim hoặc toàn bộ phim
  useEffect(() => {
    loadCommentsForEpisode(movieSlug, effectiveEpisodeNumber);
  }, [movieSlug, effectiveEpisodeNumber, loadCommentsForEpisode]);

  const rankInfo = getUserRankInfo(userProfile.cultivationExp, userProfile.selectedSystemId);
  const currentFrame = getAvatarFrame(userProfile.avatarFrameId);

  // Sắp xếp bình luận theo Mới Nhất hoặc Nhiều Like Nhất
  const sortedComments = [...commentList].sort((a, b) => {
    if (sortOrder === 'top') {
      return (b.likes || 0) - (a.likes || 0);
    }
    return b.timestamp - a.timestamp;
  });

  // Cấu hình phân trang cố định: 6 bình luận / trang
  const COMMENTS_PER_PAGE = 6;
  const totalPages = Math.ceil(sortedComments.length / COMMENTS_PER_PAGE) || 1;
  
  // Đảm bảo currentPage không vượt quá totalPages khi xoá bớt
  const safePage = Math.min(currentPage, totalPages);
  const displayedComments = sortedComments.slice(
    (safePage - 1) * COMMENTS_PER_PAGE,
    safePage * COMMENTS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (commentSectionRef.current) {
      commentSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const success = addComment(movieSlug, effectiveEpisodeNumber, content);
    if (success) {
      setContent('');
      setCurrentPage(1); // Tự động về trang 1 để xem bình luận mới nhất
    }
  };

  const formatCommentTime = (timestamp: number) => {
    const diff = Math.floor((Date.now() - timestamp) / 1000);
    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return `${Math.floor(diff / 86400)} ngày trước`;
  };

  return (
    <div 
      ref={commentSectionRef}
      className="comment-section-card"
      style={{
        background: 'var(--bg-card)',
        border: 'none',
        borderRadius: 'var(--radius-lg)',
        padding: '22px 24px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header với Bộ Lọc & EXP Badge */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={20} color="#f59e0b" />
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>
            {isWhole ? 'Đánh Giá Phim' : `Bình Luận Tập ${episodeNumber}`} ({commentList.length})
          </h3>
        </div>

        {/* Bộ Lọc Sắp Xếp (Mới Nhất / Nổi Bật) */}
        {commentList.length > 0 && (
          <div style={{
            display: 'inline-flex',
            background: 'rgba(255, 255, 255, 0.05)',
            padding: '3px',
            borderRadius: '8px',
            gap: '2px',
          }}>
            <button
              onClick={() => { setSortOrder('newest'); setCurrentPage(1); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '5px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                background: sortOrder === 'newest' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
                color: sortOrder === 'newest' ? '#000' : 'var(--text-secondary)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <Clock size={12} />
              <span>Mới Nhất</span>
            </button>

            <button
              onClick={() => { setSortOrder('top'); setCurrentPage(1); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '5px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                background: sortOrder === 'top' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
                color: sortOrder === 'top' ? '#000' : 'var(--text-secondary)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <Flame size={12} />
              <span>Nổi Bật</span>
            </button>
          </div>
        )}

        <div style={{
          fontSize: '12.5px',
          color: '#34d399',
          fontWeight: 700,
          background: 'transparent',
          padding: '0',
          border: 'none',
        }}>
          <span>+15 EXP / Bình luận</span>
        </div>
      </div>

      {/* Gated Comment Input Box: Phân quyền Đăng Nhập */}
      {!isLoggedIn ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 22px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(255, 255, 255, 0.03)',
          border: 'none',
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
          marginBottom: '28px',
          flexWrap: 'wrap',
          gap: '14px',
        }}>
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#fff', marginBottom: '2px' }}>
              Đăng nhập để tham gia bình luận
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {isWhole 
                ? 'Đăng nhập để đánh giá bộ phim và nhận ngay +15 EXP!' 
                : `Bình luận chia sẻ cảm nghĩ về tập ${episodeNumber} và nhận ngay +15 EXP!`}
            </p>
          </div>

          <button
            onClick={() => setIsAuthModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 20px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: '#000000',
              fontSize: '13px',
              fontWeight: 800,
              border: 'none',
              boxShadow: '0 0 16px rgba(245, 158, 11, 0.4)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #fbbf24, #f59e0b)';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 0 22px rgba(245, 158, 11, 0.65)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 0 16px rgba(245, 158, 11, 0.4)';
            }}
          >
            <LogIn size={15} color="#000000" />
            <span>Đăng Nhập Ngay</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ marginBottom: '28px' }}>
          <div style={{
            display: 'flex',
            gap: '14px',
            background: 'rgba(255, 255, 255, 0.035)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            padding: '14px',
          }}>
            {/* User Avatar with Cultivation Frame */}
            <UserAvatar
              avatarUrl={userProfile.avatar}
              username={userProfile.username}
              frameId={userProfile.avatarFrameId}
              size={38}
              showGlow={true}
            />

            {/* Input & Action */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>
                  {userProfile.username}
                </span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: rankInfo.currentTier.badgeColor,
                  background: 'rgba(0,0,0,0.4)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  border: 'none',
                }}>
                  {rankInfo.currentTier.name}
                </span>
              </div>

              <textarea
                placeholder={isWhole ? "Viết bình luận, chia sẻ cảm nghĩ & đánh giá về bộ phim (+15 EXP)..." : `Viết bình luận, chia sẻ cảm nhận về tập ${episodeNumber} (+15 EXP)...`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={2}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: '13px',
                  resize: 'none',
                  fontFamily: 'inherit',
                  lineHeight: 1.5,
                }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                <button
                  type="submit"
                  disabled={!content.trim()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 18px',
                    borderRadius: '8px',
                    background: content.trim() ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255,255,255,0.1)',
                    color: content.trim() ? '#000' : 'var(--text-muted)',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: content.trim() ? 'pointer' : 'not-allowed',
                    border: 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  <Send size={13} />
                  <span>Gửi Bình Luận</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Comments List (6 bình luận / trang) */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        flex: 1,
        justifyContent: commentList.length === 0 ? 'center' : 'flex-start',
      }}>
        {commentList.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '28px 20px',
            color: 'var(--text-muted)',
            fontSize: '13px',
          }}>
            Chưa có bình luận nào cho tập này. Hãy là người đầu tiên chia sẻ cảm nghĩ nhé!
          </div>
        ) : (
          displayedComments.map((c) => {
            const frame = getAvatarFrame(c.avatarFrameId || 'default');

            return (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  gap: '14px',
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: 'none',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                }}
              >
                {/* Cultivator Avatar */}
                <UserAvatar
                  avatarUrl={c.avatar}
                  username={c.username}
                  frameId={c.avatarFrameId}
                  size={38}
                  showGlow={true}
                />

                {/* Comment Body */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>
                        {c.username}
                      </span>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        color: c.badgeColor || '#f59e0b',
                        background: 'rgba(0,0,0,0.5)',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        border: 'none',
                      }}>
                        {c.realmName}
                      </span>
                    </div>

                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {formatCommentTime(c.timestamp)}
                    </span>
                  </div>

                  <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '10px' }}>
                    {c.content}
                  </p>

                  {/* Likes Button */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <button
                      onClick={() => likeComment(movieSlug, effectiveEpisodeNumber, c.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: c.isLiked ? '#ef4444' : 'var(--text-muted)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'color 0.2s',
                      }}
                    >
                      <Heart size={13} fill={c.isLiked ? '#ef4444' : 'none'} />
                      <span>{c.likes} Thích</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Thanh Phân Trang Bình Luận Chuẩn (Khi > 6 bình luận) */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          marginTop: '28px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        }}>
          {/* Nút Trước */}
          <button
            onClick={() => handlePageChange(safePage - 1)}
            disabled={safePage === 1}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 700,
              background: safePage === 1 ? 'rgba(255, 255, 255, 0.03)' : '#181818',
              border: 'none',
              color: safePage === 1 ? 'var(--text-muted)' : '#fff',
              cursor: safePage === 1 ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              transition: 'all 0.2s',
            }}
          >
            <ChevronLeft size={14} /> Trước
          </button>

          {/* Các nút số trang */}
          {Array.from({ length: totalPages }, (_, i) => {
            const pageNum = i + 1;
            const isActive = safePage === pageNum;

            return (
              <button
                key={pageNum}
                onClick={() => handlePageChange(pageNum)}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 800,
                  background: isActive ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#181818',
                  border: 'none',
                  color: isActive ? '#000' : 'var(--text-secondary)',
                  boxShadow: isActive ? '0 0 14px rgba(245, 158, 11, 0.45)' : '0 2px 8px rgba(0,0,0,0.4)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {pageNum}
              </button>
            );
          })}

          {/* Nút Sau */}
          <button
            onClick={() => handlePageChange(safePage + 1)}
            disabled={safePage === totalPages}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 700,
              background: safePage === totalPages ? 'rgba(255, 255, 255, 0.03)' : '#181818',
              border: 'none',
              color: safePage === totalPages ? 'var(--text-muted)' : '#fff',
              cursor: safePage === totalPages ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              transition: 'all 0.2s',
            }}
          >
            Sau <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
