'use client';

import React, { useState, useEffect } from 'react';
import { Star, Sparkles, Check, RotateCcw } from 'lucide-react';
import { useUser } from '@/context/UserContext';

interface MovieRatingWidgetProps {
  movieSlug: string;
  movieTitle: string;
  initialRating?: number;
  initialRatingCount?: number;
}

export const MovieRatingWidget: React.FC<MovieRatingWidgetProps> = ({
  movieSlug,
  movieTitle,
  initialRating = 0,
  initialRatingCount = 0,
}) => {
  const { requireAuth, addCultivationExp, showToast } = useUser();

  // Chuyển đổi điểm về thang 5 sao nếu lớn hơn 5
  const normalizedInitial = initialRating > 5 ? Number((initialRating / 2).toFixed(1)) : initialRating;

  const [rating, setRating] = useState<number>(normalizedInitial);
  const [ratingCount, setRatingCount] = useState<number>(initialRatingCount);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Đọc đánh giá đã lưu của người dùng từ localStorage
  useEffect(() => {
    try {
      const savedRatings = JSON.parse(localStorage.getItem('filmove_user_ratings') || '{}');
      if (typeof savedRatings[movieSlug] === 'number') {
        setUserRating(savedRatings[movieSlug]);
      }
    } catch (e) {
      console.error(e);
    }
  }, [movieSlug]);

  const handleRate = (score: number) => {
    requireAuth(() => {
      try {
        const savedRatings = JSON.parse(localStorage.getItem('filmove_user_ratings') || '{}');
        const isFirstTime = typeof savedRatings[movieSlug] !== 'number';

        savedRatings[movieSlug] = score;
        localStorage.setItem('filmove_user_ratings', JSON.stringify(savedRatings));

        setUserRating(score);

        if (isFirstTime) {
          const newCount = ratingCount + 1;
          const newAvg = rating > 0 
            ? Number(((rating * ratingCount + score) / newCount).toFixed(1))
            : score;
          setRating(newAvg);
          setRatingCount(newCount);
          addCultivationExp(15, `Đã đánh giá ${score} sao cho "${movieTitle}"!`);
          showToast(`Đã ghi nhận ${score}/5 ⭐ cho phim! (+15 EXP Tu Vi)`);
        } else {
          showToast(`Đã cập nhật đánh giá thành ${score}/5 ⭐!`);
        }
      } catch (e) {
        console.error(e);
      }
    }, 'Vui lòng đăng nhập để đánh giá phim!');
  };

  const getStarLabel = (stars: number) => {
    switch (stars) {
      case 1:
        return '1★: Phim dở';
      case 2:
        return '2★: Tạm được';
      case 3:
        return '3★: Xem ổn';
      case 4:
        return '4★: Phim hay';
      case 5:
        return '5★: Siêu phẩm xuất sắc!';
      default:
        return 'Chọn từ 0 đến 5 sao';
    }
  };

  const activeStarCount = hoverRating !== null ? hoverRating : (userRating !== null ? userRating : Math.round(rating));
  const hasRatings = rating > 0 && ratingCount > 0;

  return (
    <div className="movie-detail-rating-widget" style={{
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      padding: '10px 16px',
      borderRadius: '8px',
      background: 'rgba(18, 18, 18, 0.75)',
      backdropFilter: 'blur(8px)',
      width: 'fit-content',
      maxWidth: '100%',
      flexWrap: 'wrap',
      marginBottom: '14px',
      border: 'none',
    }}>
      {/* 1. Dãy 5 Sao tương tác trực tiếp (0 đến 5 sao) */}
      <div 
        style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
        onMouseLeave={() => setHoverRating(null)}
      >
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#94a3b8', marginRight: '4px' }}>
          Đánh giá:
        </span>

        {[1, 2, 3, 4, 5].map((starIndex) => {
          const isFilled = starIndex <= activeStarCount;

          return (
            <button
              key={starIndex}
              onClick={() => handleRate(starIndex)}
              onMouseEnter={() => setHoverRating(starIndex)}
              style={{
                background: 'none',
                border: 'none',
                padding: '2px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.15s ease',
                transform: hoverRating === starIndex ? 'scale(1.3)' : 'scale(1)',
              }}
              title={`${starIndex}/5 sao`}
            >
              <Star
                size={20}
                color={isFilled ? '#f59e0b' : '#3f3f46'}
                fill={isFilled ? '#f59e0b' : 'none'}
                strokeWidth={isFilled ? 0 : 2}
              />
            </button>
          );
        })}
      </div>

      {/* 2. Điểm số trung bình & Số lượt đánh giá */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
        {hasRatings ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b', fontWeight: 800 }}>
            <span style={{ fontSize: '15px' }}>{rating.toFixed(1)}</span>
            <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>/ 5.0</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, marginLeft: '2px' }}>
              ({ratingCount.toLocaleString('vi-VN')} đánh giá)
            </span>
          </div>
        ) : (
          <span style={{ color: '#94a3b8', fontSize: '12.5px', fontWeight: 600 }}>
            Chưa có đánh giá (0/5 ★)
          </span>
        )}

        {/* 3. Text mô tả khi rê chuột hoặc đã đánh giá */}
        {hoverRating !== null ? (
          <span style={{
            fontSize: '12px',
            color: '#f59e0b',
            fontWeight: 800,
            background: 'rgba(245, 158, 11, 0.15)',
            padding: '2px 8px',
            borderRadius: '4px',
          }}>
            {getStarLabel(hoverRating)}
          </span>
        ) : userRating !== null ? (
          <span style={{
            fontSize: '12px',
            color: '#34d399',
            fontWeight: 800,
            background: 'rgba(52, 211, 153, 0.15)',
            padding: '2px 8px',
            borderRadius: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <Check size={12} />
            Bạn đã cho {userRating}★
          </span>
        ) : (
          <span style={{
            fontSize: '11.5px',
            color: '#64748b',
          }}>
            Nhấn sao để bình chọn
          </span>
        )}
      </div>
    </div>
  );
};
