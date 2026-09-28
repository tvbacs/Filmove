import { UserProfile, UserActivityLog } from '@/types/cultivation';
import { supabase } from '@/lib/supabase';

export const ADMIN_EMAIL = 'bactrv.52@gmail.com';
export const ADMIN_USERNAME = 'bactrv.52';

/**
 * Kiểm tra người dùng có phải là Quản trị viên (bactrv.52@gmail.com) hay không
 */
export function isUserAdmin(profile?: UserProfile | null): boolean {
  if (!profile) return false;
  const email = (profile.email || '').toLowerCase().trim();
  const username = (profile.username || '').toLowerCase().trim();

  if (email === ADMIN_EMAIL.toLowerCase()) return true;
  if (username === ADMIN_USERNAME.toLowerCase() || username === 'admin') return true;
  if (profile.role === 'admin') return true;

  return false;
}

/**
 * Ghi nhận hành động người dùng — lưu localStorage VÀ sync lên Supabase
 */
export function logActivity(
  entry: Omit<UserActivityLog, 'id' | 'timestamp' | 'device'> & { device?: string }
): UserActivityLog | null {
  if (typeof window === 'undefined') return null;

  try {
    const isMobile = window.innerWidth < 768;
    const device = entry.device || (isMobile ? 'Mobile' : 'Desktop');
    const newLog: UserActivityLog = {
      id: 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: Date.now(),
      device,
      ...entry,
    };

    // Đọc danh sách cũ từ localStorage
    const raw = localStorage.getItem('filmove_activity_logs');
    const list: UserActivityLog[] = raw ? JSON.parse(raw) : [];

    // Tránh spam WATCH_MOVIE cùng tập trong vòng 20 giây
    if (newLog.type === 'WATCH_MOVIE' && list.length > 0) {
      const last = list[0];
      if (
        last.type === 'WATCH_MOVIE' &&
        last.username === newLog.username &&
        last.movieSlug === newLog.movieSlug &&
        last.episodeNumber === newLog.episodeNumber &&
        Date.now() - last.timestamp < 20000
      ) {
        return last;
      }
    }

    // Tránh spam LOGIN liên tiếp cùng user trong vòng 15 phút
    if (newLog.type === 'LOGIN' && list.length > 0) {
      const recentLogin = list.find(
        (l) =>
          l.type === 'LOGIN' &&
          ((l.email && l.email === newLog.email) || l.username === newLog.username) &&
          Date.now() - l.timestamp < 15 * 60 * 1000
      );
      if (recentLogin) {
        return recentLogin;
      }
    }

    // Tránh spam PAGE_VIEW trong vòng 5 phút
    if (newLog.type === 'PAGE_VIEW' && list.length > 0) {
      const recentPageView = list.find(
        (l) =>
          l.type === 'PAGE_VIEW' &&
          l.username === newLog.username &&
          Date.now() - l.timestamp < 5 * 60 * 1000
      );
      if (recentPageView) {
        return recentPageView;
      }
    }

    // Lưu vào localStorage (cache local)
    const updated = [newLog, ...list].slice(0, 300);
    localStorage.setItem('filmove_activity_logs', JSON.stringify(updated));

    // Phát custom event để Admin Dashboard nhận realtime nếu đang mở
    window.dispatchEvent(new CustomEvent('filmove_new_activity', { detail: newLog }));

    // Sync lên Supabase (async, không block UI)
    _pushLogToSupabase(newLog).catch(() => {});

    return newLog;
  } catch (err) {
    console.warn('Lỗi ghi nhật ký hoạt động:', err);
    return null;
  }
}

/**
 * Ghi 1 log lên bảng activity_logs của Supabase
 */
async function _pushLogToSupabase(log: UserActivityLog): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('activity_logs').insert({
      id: log.id,
      type: log.type,
      username: log.username || 'guest',
      email: log.email || null,
      avatar: log.userAvatar || null,
      movie_slug: log.movieSlug || null,
      movie_title: log.movieTitle || null,
      episode_number: log.episodeNumber || null,
      details: log.details || null,
      device: log.device || 'Desktop',
      logged_at: new Date(log.timestamp).toISOString(),
    });
  } catch {
    // Silently fail — localStorage vẫn giữ bản local
  }
}

/**
 * Lấy nhật ký hoạt động từ Supabase (admin) — tối đa 300 log gần nhất
 */
export async function getActivityLogsFromSupabase(): Promise<UserActivityLog[]> {
  if (!supabase) return getActivityLogs(); // fallback local
  try {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('logged_at', { ascending: false })
      .limit(300);

    if (error || !Array.isArray(data)) return getActivityLogs();

    return data.map((row: any) => ({
      id: row.id,
      type: row.type as UserActivityLog['type'],
      username: row.username || 'guest',
      email: row.email || undefined,
      userAvatar: row.avatar || undefined,
      movieSlug: row.movie_slug || undefined,
      movieTitle: row.movie_title || undefined,
      episodeNumber: row.episode_number || undefined,
      details: row.details || undefined,
      device: row.device || 'Desktop',
      timestamp: new Date(row.logged_at).getTime(),
    }));
  } catch {
    return getActivityLogs();
  }
}

/**
 * Lấy danh sách nhật ký hoạt động từ localStorage (cache local, tự khử duplicate)
 */
export function getActivityLogs(): UserActivityLog[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('filmove_activity_logs');
    if (!raw) return [];
    const list: UserActivityLog[] = JSON.parse(raw);
    if (!Array.isArray(list)) return [];

    // Tự động lọc bỏ các log duplicate liên tiếp cùng user và cùng action
    const deduped: UserActivityLog[] = [];
    for (let i = 0; i < list.length; i++) {
      const current = list[i];
      const prev = deduped[deduped.length - 1];
      if (
        prev &&
        prev.type === current.type &&
        prev.username === current.username &&
        prev.email === current.email &&
        prev.movieSlug === current.movieSlug &&
        Math.abs(prev.timestamp - current.timestamp) < 15 * 60 * 1000
      ) {
        continue;
      }
      deduped.push(current);
    }

    if (deduped.length !== list.length) {
      try {
        localStorage.setItem('filmove_activity_logs', JSON.stringify(deduped));
      } catch {}
    }

    return deduped;
  } catch {
    return [];
  }
}

/**
 * Xóa sạch nhật ký hoạt động (localStorage + Supabase)
 */
export function clearActivityLogs(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.removeItem('filmove_activity_logs');
    window.dispatchEvent(new CustomEvent('filmove_new_activity', { detail: null }));

    // Xóa trên Supabase (async)
    if (supabase) {
      supabase.from('activity_logs').delete().neq('id', '').then(() => {});
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Cập nhật người dùng vào Danh bạ Thành viên (Directory)
 */
export function registerUserInDirectory(profile: UserProfile): void {
  if (typeof window === 'undefined' || !profile?.username) return;

  try {
    const raw = localStorage.getItem('filmove_users_directory');
    const directory: Record<string, UserProfile> = raw ? JSON.parse(raw) : {};

    const key = profile.username.toLowerCase().trim();
    const isAdmin = isUserAdmin(profile);

    directory[key] = {
      ...profile,
      role: isAdmin ? 'admin' : (profile.role || 'user'),
      lastActive: new Date().toISOString(),
      createdAt: directory[key]?.createdAt || new Date().toISOString(),
    };

    localStorage.setItem('filmove_users_directory', JSON.stringify(directory));
  } catch (err) {
    console.warn('Lỗi lưu danh bạ người dùng:', err);
  }
}

/**
 * Lấy danh sách tất cả người dùng (kết hợp Supabase profiles + Local Directory)
 */
export async function getAllRegisteredUsers(): Promise<UserProfile[]> {
  const usersMap = new Map<string, UserProfile>();

  // 1. Đọc từ local directory
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('filmove_users_directory');
      if (raw) {
        const directory: Record<string, UserProfile> = JSON.parse(raw);
        Object.values(directory).forEach((user) => {
          if (user?.username) {
            usersMap.set(user.username.toLowerCase(), user);
          }
        });
      }

      // Quét thêm các key filmove_local_account_*
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('filmove_local_account_')) {
          try {
            const accRaw = localStorage.getItem(key);
            if (accRaw) {
              const acc = JSON.parse(accRaw);
              if (acc.profile?.username) {
                const u = acc.profile;
                const uname = u.username.toLowerCase();
                if (!usersMap.has(uname)) {
                  usersMap.set(uname, {
                    ...u,
                    role: isUserAdmin(u) ? 'admin' : (u.role || 'user'),
                    lastActive: new Date().toISOString(),
                  });
                }
              }
            }
          } catch {}
        }
      }
    } catch {}
  }

  // 2. Nếu có Supabase, tải từ bảng profiles
  if (supabase) {
    try {
      const { data, error } = await supabase.from('profiles').select('*').limit(500);
      if (!error && Array.isArray(data)) {
        data.forEach((row: any) => {
          const uname = (row.username || row.nickname || 'user').toLowerCase();
          const email = (row.email || '').toLowerCase();
          const isAdmin = email === ADMIN_EMAIL.toLowerCase() || uname === ADMIN_USERNAME.toLowerCase();

          usersMap.set(uname, {
            id: row.id,
            userId: row.id,
            username: row.username || uname,
            nickname: row.nickname || row.username || uname,
            avatar: row.avatar || '',
            avatarFrameId: row.avatar_frame_id || 'none',
            cultivationExp: row.cultivation_exp || 0,
            selectedSystemId: row.selected_system_id || 'dau-pha',
            dailyCheckinDate: row.daily_checkin_date || null,
            consecutiveCheckinDays: row.consecutive_checkin_days || 0,
            role: isAdmin ? 'admin' : (row.role || 'user'),
            email: row.email || '',
            lastActive: row.updated_at || new Date().toISOString(),
            createdAt: row.created_at || new Date().toISOString(),
          });
        });
      }
    } catch (err) {
      console.warn('Lỗi tải profiles từ Supabase:', err);
    }
  }

  // Đảm bảo luôn có tài khoản admin trong danh sách
  if (!usersMap.has('bactrv.52')) {
    usersMap.set('bactrv.52', {
      username: 'bactrv.52',
      nickname: 'Bác Trọng (Admin)',
      email: ADMIN_EMAIL,
      avatar: '',
      avatarFrameId: 'none',
      cultivationExp: 999999,
      selectedSystemId: 'dau-pha',
      dailyCheckinDate: null,
      consecutiveCheckinDays: 1,
      role: 'admin',
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });
  }

  return Array.from(usersMap.values()).sort((a, b) => {
    if (isUserAdmin(a)) return -1;
    if (isUserAdmin(b)) return 1;
    return (b.cultivationExp || 0) - (a.cultivationExp || 0);
  });
}

/**
 * Cập nhật Tu Vi EXP cho người dùng từ Admin Dashboard
 */
export function updateUserExpInDirectory(username: string, newExp: number): boolean {
  if (typeof window === 'undefined' || !username) return false;

  try {
    const raw = localStorage.getItem('filmove_users_directory');
    const directory: Record<string, UserProfile> = raw ? JSON.parse(raw) : {};
    const key = username.toLowerCase().trim();

    if (directory[key]) {
      directory[key].cultivationExp = newExp;
      localStorage.setItem('filmove_users_directory', JSON.stringify(directory));
    }

    // Cập nhật cả fallback account nếu có
    const accKey = `filmove_local_account_${key}`;
    const accRaw = localStorage.getItem(accKey);
    if (accRaw) {
      const acc = JSON.parse(accRaw);
      if (acc.profile) {
        acc.profile.cultivationExp = newExp;
        localStorage.setItem(accKey, JSON.stringify(acc));
      }
    }

    logActivity({
      type: 'CHECK_IN',
      username: 'Admin (bactrv.52)',
      details: `Đã cập nhật Tu Vi của ${username} thành ${newExp.toLocaleString()} EXP`,
    });

    return true;
  } catch (err) {
    console.error('Lỗi khi chỉnh sửa EXP:', err);
    return false;
  }
}
