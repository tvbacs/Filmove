import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UserProfile, CommentItem } from '@/types/cultivation';
import { WatchHistoryItem } from '@/types/movie';

// Lấy biến môi trường Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Kiểm tra xem Supabase đã được cấu hình env hay chưa
export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('placeholder') &&
  !supabaseAnonKey.includes('placeholder')
);

// Tạo Supabase Client singleton
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Lấy Profile người dùng từ Supabase Database
 */
export async function fetchUserProfileFromDb(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) return null;

    return {
      username: data.username || '',
      nickname: data.nickname || data.username || '',
      avatar: data.avatar || '',
      avatarFrameId: data.avatar_frame_id || 'none',
      cultivationExp: data.cultivation_exp || 0,
      selectedSystemId: data.selected_system_id || '',
      dailyCheckinDate: data.daily_checkin_date || null,
      consecutiveCheckinDays: data.consecutive_checkin_days || 0,
      systemSwitchCount: data.system_switch_count || 0,
    };
  } catch (err) {
    console.warn('Lỗi khi tải profile từ Supabase:', err);
    return null;
  }
}

/**
 * Cập nhật Profile / Tu Vi EXP lên Supabase.
 *
 * Không dùng upsert cho update thông thường vì upsert một payload một phần
 * có thể vô tình ghi đè các cột khác của profile.
 */
export async function updateUserProfileInDb(
  userId: string,
  updates: Partial<UserProfile>
): Promise<boolean> {
  if (!supabase || !userId) return false;

  const payload: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.username !== undefined) payload.username = updates.username;
  if (updates.nickname !== undefined) payload.nickname = updates.nickname;
  if (updates.avatar !== undefined) payload.avatar = updates.avatar;
  if (updates.avatarFrameId !== undefined) {
    payload.avatar_frame_id = updates.avatarFrameId;
  }
  if (updates.cultivationExp !== undefined) {
    payload.cultivation_exp = updates.cultivationExp;
  }
  if (updates.selectedSystemId !== undefined) {
    payload.selected_system_id = updates.selectedSystemId;
  }
  if (updates.dailyCheckinDate !== undefined) {
    payload.daily_checkin_date = updates.dailyCheckinDate;
  }
  if (updates.consecutiveCheckinDays !== undefined) {
    payload.consecutive_checkin_days = updates.consecutiveCheckinDays;
  }
  if (updates.systemSwitchCount !== undefined) {
    payload.system_switch_count = updates.systemSwitchCount;
  }

  try {
    // Kiểm tra profile có tồn tại không.
    const { data: existing, error: selectError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (selectError) {
      console.warn('Lỗi kiểm tra profile Supabase:', selectError.message);
      return false;
    }

    let error: any = null;

    if (existing) {
      const result = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', userId);

      error = result.error;
    } else {
      const insertPayload = {
        id: userId,
        username: updates.username || '',
        nickname: updates.nickname || updates.username || '',
        avatar: updates.avatar || '',
        avatar_frame_id: updates.avatarFrameId || 'none',
        cultivation_exp: updates.cultivationExp ?? 100,
        selected_system_id: updates.selectedSystemId || 'dau-pha',
        daily_checkin_date: updates.dailyCheckinDate ?? null,
        consecutive_checkin_days: updates.consecutiveCheckinDays ?? 0,
        system_switch_count: updates.systemSwitchCount ?? 0,
        updated_at: new Date().toISOString(),
      };

      const result = await supabase
        .from('profiles')
        .insert(insertPayload);

      error = result.error;
    }

    if (error) {
      const message = String(error.message || error);

      if (
        (error as any).code === 'PGRST303' ||
        message.toLowerCase().includes('jwt expired')
      ) {
        await supabase.auth.refreshSession();
      }

      console.warn('Lỗi lưu profile Supabase:', message);
      return false;
    }

    return true;
  } catch (error: any) {
    console.warn('Lỗi lưu profile Supabase:', error?.message || error);
    return false;
  }
}

/**
 * Lưu tiến độ xem phim (Watch History) vào Supabase
 */
export async function saveWatchHistoryToDb(userId: string, item: WatchHistoryItem): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('watch_history')
      .upsert(
        {
          user_id: userId,
          movie_id: item.movieId,
          movie_slug: item.movieSlug,
          movie_title: item.movieTitle,
          poster_url: item.posterUrl,
          episode_number: item.episodeNumber,
          current_time_seconds: item.currentTimeSeconds,
          duration_seconds: item.durationSeconds,
          last_watched_at: item.lastWatchedAt || new Date().toISOString(),
        },
        { onConflict: 'user_id,movie_slug,episode_number' }
      );

    if (error && ((error as any).code === 'PGRST303' || (error as any).message?.includes('JWT expired'))) {
      supabase.auth.refreshSession().catch(() => {});
    }

    return !error;
  } catch (err) {
    return false;
  }
}

/**
 * Lấy danh sách lịch sử xem phim từ Supabase
 */
export async function fetchWatchHistoryFromDb(userId: string): Promise<WatchHistoryItem[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('watch_history')
      .select('*')
      .eq('user_id', userId)
      .order('last_watched_at', { ascending: false });

    if (error || !data) return [];

    return data.map((d: any) => ({
      movieId: d.movie_id,
      movieSlug: d.movie_slug,
      movieTitle: d.movie_title,
      posterUrl: d.poster_url,
      episodeNumber: d.episode_number,
      currentTimeSeconds: d.current_time_seconds,
      durationSeconds: d.duration_seconds,
      lastWatchedAt: d.last_watched_at,
    }));
  } catch (err) {
    return [];
  }
}

/**
 * Xóa một hoặc nhiều mục lịch sử xem khỏi Supabase
 */
export async function deleteWatchHistoryFromDb(userId: string, movieSlug: string, episodeNumber?: number): Promise<boolean> {
  if (!supabase) return false;
  try {
    let query = supabase.from('watch_history').delete().eq('user_id', userId).eq('movie_slug', movieSlug);
    if (episodeNumber !== undefined) {
      query = query.eq('episode_number', episodeNumber);
    }
    const { error } = await query;
    return !error;
  } catch {
    return false;
  }
}

/**
 * Xóa toàn bộ lịch sử xem khỏi Supabase
 */
export async function clearAllWatchHistoryFromDb(userId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('watch_history').delete().eq('user_id', userId);
    return !error;
  } catch {
    return false;
  }
}

/**
 * Lưu / Xóa Watchlist trên Supabase
 */
export async function toggleWatchlistInDb(userId: string, movieId: string, isAdd: boolean): Promise<boolean> {
  if (!supabase) return false;
  try {
    if (isAdd) {
      const { error } = await supabase
        .from('watchlist')
        .upsert({ user_id: userId, movie_id: movieId }, { onConflict: 'user_id,movie_id' });
      return !error;
    } else {
      const { error } = await supabase
        .from('watchlist')
        .delete()
        .eq('user_id', userId)
        .eq('movie_id', movieId);
      return !error;
    }
  } catch (err) {
    console.warn('Lỗi cập nhật watchlist Supabase:', err);
    return false;
  }
}

/**
 * Lấy danh sách Watchlist (Phim đã lưu) của User từ Supabase
 */
export async function fetchWatchlistFromDb(userId: string): Promise<string[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('watchlist')
      .select('movie_id')
      .eq('user_id', userId);

    if (error || !data) return [];
    return data.map((d: any) => String(d.movie_id)).filter(Boolean);
  } catch (err) {
    console.warn('Lỗi tải watchlist từ Supabase:', err);
    return [];
  }
}

/**
 * Thêm bình luận vào Supabase
 */
export async function addCommentToDb(
  userId: string,
  movieSlug: string,
  episodeNumber: number,
  userName: string,
  userAvatar: string,
  avatarFrameId: string,
  cultivationTier: string,
  content: string
): Promise<CommentItem | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        user_id: userId,
        movie_slug: movieSlug,
        episode_number: episodeNumber,
        user_name: userName,
        user_avatar: userAvatar,
        avatar_frame_id: avatarFrameId,
        cultivation_tier: cultivationTier,
        content: content,
      })
      .select()
      .single();

    if (error || !data) return null;

    return {
      id: String(data.id),
      username: data.user_name || userName,
      avatar: data.user_avatar || userAvatar,
      avatarFrameId: data.avatar_frame_id || avatarFrameId,
      cultivationExp: 100,
      systemId: 'dau-pha',
      realmName: data.cultivation_tier || cultivationTier,
      badgeColor: '#f59e0b',
      content: data.content || content,
      timestamp: new Date(data.created_at).getTime() || Date.now(),
      likes: data.likes || 0,
      isLiked: false,
    };
  } catch (err) {
    console.warn('Lỗi thêm bình luận Supabase:', err);
    return null;
  }
}

/**
 * Lấy danh sách bình luận từ Supabase cho một phim / tập
 * Đếm likes từ bảng comment_likes (không phụ thuộc vào cột likes trực tiếp trong comments)
 */
export async function fetchCommentsFromDb(movieSlug: string, episodeNumber: number): Promise<CommentItem[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('movie_slug', movieSlug)
      .eq('episode_number', episodeNumber)
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    // Đếm số likes thực từ bảng comment_likes (đã có RLS policy đúng)
    const commentIds = data.map((d: any) => d.id);
    let likesCountMap: Record<string, number> = {};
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

    return data.map((d: any) => ({
      id: String(d.id),
      username: d.user_name || 'Đạo Hữu Ẩn Danh',
      avatar: d.user_avatar || '',
      avatarFrameId: d.avatar_frame_id || 'default',
      cultivationExp: 100,
      systemId: 'dau-pha',
      realmName: d.cultivation_tier || 'Đấu Giả',
      badgeColor: '#f59e0b',
      content: d.content || '',
      timestamp: new Date(d.created_at).getTime() || Date.now(),
      // Ưu tiên count từ comment_likes, fallback về cột likes cũ trong comments
      likes: likesCountMap[String(d.id)] !== undefined
        ? likesCountMap[String(d.id)]
        : (typeof d.likes === 'number' ? d.likes : 0),
      isLiked: false,
    }));
  } catch (err) {
    console.warn('Lỗi tải bình luận từ Supabase:', err);
    return [];
  }
}

/**
 * Lấy danh sách comment_id đã like của 1 user từ Supabase
 */
export async function fetchUserLikedCommentIds(userId: string): Promise<Set<string>> {
  if (!supabase || !userId) return new Set();
  try {
    const { data, error } = await supabase
      .from('comment_likes')
      .select('comment_id')
      .eq('user_id', userId);
    if (error || !data) return new Set();
    return new Set(data.map((d: any) => String(d.comment_id)));
  } catch {
    return new Set();
  }
}

/**
 * Like hoặc Unlike bình luận — sử dụng bảng comment_likes (đã có RLS policy đúng)
 * @param commentId - ID bình luận
 * @param userId - UUID người dùng đã đăng nhập
 * @param isLiking - true = thêm like, false = bỏ like
 */
export async function likeCommentInDb(commentId: string, userId: string, isLiking: boolean): Promise<boolean> {
  if (!supabase || !userId) return false;
  try {
    if (isLiking) {
      const { error } = await supabase
        .from('comment_likes')
        .insert({ user_id: userId, comment_id: Number(commentId) });
      if (error) {
        // Bỏ qua lỗi duplicate (user đã like rồi)
        if (error.code !== '23505') {
          console.warn('Lỗi thêm like comment:', error.message, error.code);
        }
        return false;
      }
    } else {
      const { error } = await supabase
        .from('comment_likes')
        .delete()
        .eq('user_id', userId)
        .eq('comment_id', Number(commentId));
      if (error) {
        console.warn('Lỗi xóa like comment:', error.message, error.code);
        return false;
      }
    }
    return true;
  } catch (err) {
    console.warn('Lỗi cập nhật like comment Supabase (exception):', err);
    return false;
  }
}

/**
 * Lấy danh sách Bảng Xếp Hạng Tu Tiên từ Supabase Database
 */
export async function fetchLeaderboardFromDb(limit: number = 30): Promise<Array<{
  id: string;
  username: string;
  avatar: string;
  avatarFrameId: string;
  cultivationExp: number;
  selectedSystemId: string;
}>> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, nickname, avatar, avatar_frame_id, cultivation_exp, selected_system_id')
      .order('cultivation_exp', { ascending: false })
      .limit(limit);

    if (error || !data) return [];

    return data.map((d: any) => ({
      id: d.id,
      username: d.nickname || d.username || 'Đạo_Hữu',
      avatar: d.avatar || '',
      avatarFrameId: d.avatar_frame_id || 'default',
      cultivationExp: d.cultivation_exp || 0,
      selectedSystemId: d.selected_system_id || 'dau-pha',
    }));
  } catch (err) {
    console.warn('Lỗi tải bảng xếp hạng từ Supabase:', err);
    return [];
  }
}