import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getMovieBySlug, getMoviesByCategory } from '@/data/movies';
import { fetchRealMovieDetail } from '@/services/movieApi';

export const dynamic = 'force-dynamic';

interface HotCommentDto {
  id: string;
  user: string;
  avatar: string;
  cultivationTier?: string;
  timeAgo: string;
  content: string;
  likes: number;
}

function timeAgo(dateStringOrTimestamp: string | number): string {
  const timestamp = typeof dateStringOrTimestamp === 'number'
    ? dateStringOrTimestamp
    : new Date(dateStringOrTimestamp).getTime();
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'Vừa xong';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
  if (diffSec < 86400 * 30) return `${Math.floor(diffSec / 86400)} ngày trước`;
  if (diffSec < 86400 * 365) return `${Math.floor(diffSec / (86400 * 30))} tháng trước`;
  return `${Math.floor(diffSec / (86400 * 365))} năm trước`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || 'anime';

    // 1. Phân tích bình luận thực tế từ bảng comments trong Supabase
    let dbComments: any[] = [];
    const likesCountMap: Record<string, number> = {};

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('comments')
          .select('id, movie_slug, user_name, user_avatar, content, likes, created_at, cultivation_tier')
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data)) {
          dbComments = data;

          const commentIds = data.map((d: any) => d.id);
          if (commentIds.length > 0) {
            try {
              const { data: likesData } = await supabase
                .from('comment_likes')
                .select('comment_id')
                .in('comment_id', commentIds);
              if (likesData) {
                for (const l of likesData) {
                  const key = String(l.comment_id);
                  likesCountMap[key] = (likesCountMap[key] || 0) + 1;
                }
              }
            } catch {}
          }
        }
      } catch (err) {
        console.warn('Lỗi query comments từ Supabase:', err);
      }
    }

    // 2. Gom nhóm đếm số lượng bình luận thật theo movie_slug
    const commentCountMap: Record<string, number> = {};
    for (const c of dbComments) {
      if (c.movie_slug) {
        commentCountMap[c.movie_slug] = (commentCountMap[c.movie_slug] || 0) + 1;
      }
    }

    // 3. Lọc danh sách phim thuộc thể loại yêu cầu
    const categoryMovies = getMoviesByCategory(category as any);
    
    // Tìm phim có nhiều bình luận thật nhất trong DB
    let targetMovieSlug = '';
    let maxDbComments = 0;

    for (const m of categoryMovies) {
      const count = commentCountMap[m.slug] || 0;
      if (count > maxDbComments) {
        maxDbComments = count;
        targetMovieSlug = m.slug;
      }
    }

    // Nếu chưa có phim nào có bình luận trong DB, chọn phim đầu tiên trong danh mục
    if (!targetMovieSlug && categoryMovies.length > 0) {
      targetMovieSlug = categoryMovies[0].slug;
    }

    // 4. Lấy thông tin chi tiết phim thật Dynamic từ live API
    let movieDetail: any = null;
    if (targetMovieSlug) {
      try {
        movieDetail = await fetchRealMovieDetail(targetMovieSlug);
      } catch (err) {
        console.warn(`Fetch real movie detail for ${targetMovieSlug} failed:`, err);
      }
    }

    if (!movieDetail) {
      movieDetail = getMovieBySlug(targetMovieSlug) || categoryMovies[0];
      targetMovieSlug = movieDetail?.slug || targetMovieSlug;
    }

    // 5. Lấy danh sách bình luận thật của phim từ DB (KHÔNG DÙNG DỮ LIỆU ẢO/MOCK)
    const targetMovieDbComments = dbComments.filter(
      (c) => c.movie_slug === targetMovieSlug
    );

    const formattedComments: HotCommentDto[] = targetMovieDbComments.map((c) => ({
      id: String(c.id),
      user: c.user_name || 'Đạo Hữu',
      avatar: c.user_avatar || '',
      cultivationTier: (c.cultivation_tier && c.cultivation_tier !== 'VIP') ? c.cultivation_tier : 'Đạo Hữu',
      timeAgo: timeAgo(c.created_at || Date.now()),
      content: c.content || '',
      likes: likesCountMap[String(c.id)] !== undefined
        ? likesCountMap[String(c.id)]
        : (typeof c.likes === 'number' ? c.likes : 0),
    }));

    const backdropImage =
      movieDetail?.backdropUrl ||
      movieDetail?.posterUrl ||
      'https://phimimg.com/upload/vod/20250530-1/9c37d265d1409b9652a7a7afeb35fd6f.jpg';

    return NextResponse.json({
      success: true,
      movie: {
        title: movieDetail?.title || 'Phim Sôi Nổi',
        subTitle: movieDetail?.originalTitle || movieDetail?.overview?.slice(0, 60) || '',
        slug: targetMovieSlug,
        rating: movieDetail?.rating || 9.8,
        episodeText: movieDetail?.currentEpisode ? `Tập ${movieDetail.currentEpisode}` : 'Tập Mới',
        year: movieDetail?.releaseYear || 2024,
        backdropUrl: backdropImage,
        todayCommentsCount: formattedComments.length.toString(),
      },
      comments: formattedComments,
    });
  } catch (error) {
    console.error('Lỗi API trending-comments:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
