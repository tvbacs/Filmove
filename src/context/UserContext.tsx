'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, CommentItem } from '@/types/cultivation';
import { WatchHistoryItem } from '@/types/movie';
import { getUserRankInfo, getAvatarFrame, isUserEligibleForFrame } from '@/data/cultivation';
import { 
  supabase, 
  fetchUserProfileFromDb, 
  updateUserProfileInDb, 
  saveWatchHistoryToDb, 
  fetchWatchHistoryFromDb, 
  deleteWatchHistoryFromDb,
  clearAllWatchHistoryFromDb,
  toggleWatchlistInDb, 
  fetchWatchlistFromDb,
  addCommentToDb,
  fetchCommentsFromDb,
  fetchUserLikedCommentIds,
  likeCommentInDb
} from '@/lib/supabase';
import { 
  isUserAdmin, 
  logActivity, 
  registerUserInDirectory, 
  ADMIN_EMAIL, 
  ADMIN_USERNAME 
} from '@/services/activityTracker';

interface UserContextType {
  isAdmin: boolean;
  isLoggedIn: boolean;
  userProfile: UserProfile;
  activeCategory: 'all' | 'hh3d' | 'anime';
  setActiveCategory: (cat: 'all' | 'hh3d' | 'anime') => void;
  addCultivationExp: (amount: number, reason?: string) => void;
  setCultivationSystem: (systemId: string) => boolean;
  setAvatar: (avatarUrl: string) => void;
  setAvatarFrame: (frameId: string) => void;
  checkInToday: () => void;
  watchlist: string[];
  toggleWatchlist: (movieId: string) => void;
  purgeStaleWatchlistIds: (validIds: string[]) => void;
  watchHistory: WatchHistoryItem[];
  saveWatchProgress: (item: WatchHistoryItem) => void;
  watchedEpisodes: Record<string, number[]>;
  markEpisodeWatched: (movieSlug: string, episodeNumber: number) => void;
  comments: Record<string, CommentItem[]>;
  loadCommentsForEpisode: (movieSlug: string, episodeNumber: number) => Promise<void>;
  addComment: (movieSlug: string, episodeNumber: number, content: string) => boolean;
  likeComment: (movieSlug: string, episodeNumber: number, commentId: string) => void;
  isCultivationModalOpen: boolean;
  setIsCultivationModalOpen: (open: boolean) => void;
  isAvatarModalOpen: boolean;
  setIsAvatarModalOpen: (open: boolean) => void;
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  requireAuth: (callback: () => void, promptMsg?: string) => boolean;
  loginUser: (username: string) => void;
  registerUser: (username: string) => void;
  loginWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  registerWithEmail: (email: string, pass: string, username: string) => Promise<{ success: boolean; error?: string; requiresConfirmation?: boolean }>;
  loginWithGoogle: () => Promise<void>;
  updateUsername: (newUsername: string) => void;
  logoutUser: () => void;
  removeHistoryItem: (movieSlug: string, episodeNumber?: number) => void;
  removeMultipleHistoryItems: (itemsToDelete: { movieSlug: string; episodeNumber: number }[]) => void;
  clearAllHistory: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  resumeToastItem: WatchHistoryItem | null;
  setResumeToastItem: (item: WatchHistoryItem | null) => void;
  triggerResumeToast: (item: WatchHistoryItem) => void;
}

const DEFAULT_USER: UserProfile = {
  username: '',
  nickname: '',
  avatar: '',
  avatarFrameId: 'none',
  cultivationExp: 0,
  selectedSystemId: 'dau-pha',
  dailyCheckinDate: null,
  consecutiveCheckinDays: 0,
};

interface SavedAccountData {
  profile: UserProfile;
  watchHistory: WatchHistoryItem[];
  watchlist: string[];
}

const INITIAL_COMMENTS: Record<string, CommentItem[]> = {};

function sanitizeAndLimitWatchHistory(items: WatchHistoryItem[]): WatchHistoryItem[] {
  if (!Array.isArray(items)) return [];
  const sorted = [...items].sort(
    (a, b) => new Date(b.lastWatchedAt || 0).getTime() - new Date(a.lastWatchedAt || 0).getTime()
  );
  const seen = new Set<string>();
  const unique: WatchHistoryItem[] = [];
  for (const item of sorted) {
    if (item.movieSlug && !seen.has(item.movieSlug)) {
      seen.add(item.movieSlug);
      unique.push(item);
    }
  }
  return unique.slice(0, 15);
}

/**
 * LocalStorage chỉ là cache theo user.
 * Dữ liệu chính của tài khoản Supabase luôn nằm ở DB.
 */
function userStorageKey(userId: string, key: string): string {
  return `filmove_user_${userId}_${key}`;
}

function saveUserCache(
  userId: string,
  profile: UserProfile,
  history: WatchHistoryItem[],
  watchlist: string[],
  watchedMap?: Record<string, number[]>
) {
  if (typeof window === 'undefined' || !userId) return;
  try {
    localStorage.setItem(userStorageKey(userId, 'profile'), JSON.stringify(profile));
    localStorage.setItem(userStorageKey(userId, 'watch_history'), JSON.stringify(history));
    localStorage.setItem(userStorageKey(userId, 'watchlist'), JSON.stringify(watchlist));
    if (watchedMap) {
      localStorage.setItem(userStorageKey(userId, 'watched_episodes'), JSON.stringify(watchedMap));
    }
  } catch (error) {
    console.warn('Không thể lưu cache local:', error);
  }
}

function clearActiveUserCache(userId: string | null) {
  if (typeof window === 'undefined' || !userId) return;
  try {
    [
      'profile',
      'watch_history',
      'watchlist',
      'watched_episodes',
      'liked_comment_ids',
    ].forEach((key) => localStorage.removeItem(userStorageKey(userId, key)));
  } catch {}
}

function getLocalFallbackAccount(username: string): SavedAccountData | null {
  if (typeof window === 'undefined' || !username) return null;
  try {
    const raw = localStorage.getItem(`filmove_local_account_${username.toLowerCase().trim()}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLocalFallbackAccount(
  username: string,
  profile: UserProfile,
  history: WatchHistoryItem[] = [],
  watchlist: string[] = []
) {
  if (typeof window === 'undefined' || !username) return;
  try {
    localStorage.setItem(
      `filmove_local_account_${username.toLowerCase().trim()}`,
      JSON.stringify({ profile, history, watchlist })
    );
  } catch {}
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER);
  const [activeCategory, setActiveCategoryState] = useState<'all' | 'hh3d' | 'anime'>('anime');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('filmove_category');
        if (saved === 'anime' || saved === 'hh3d' || saved === 'all') {
          setActiveCategoryState(saved);
        }
      } catch {}
    }
  }, []);

  const setActiveCategory = useCallback((cat: 'all' | 'hh3d' | 'anime') => {
    setActiveCategoryState(cat);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('filmove_category', cat);
      } catch {}
    }
  }, []);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>([]);
  const [watchedEpisodes, setWatchedEpisodes] = useState<Record<string, number[]>>({});
  const [comments, setComments] = useState<Record<string, CommentItem[]>>(INITIAL_COMMENTS);
  const [isCultivationModalOpen, setIsCultivationModalOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [resumeToastItem, setResumeToastItem] = useState<WatchHistoryItem | null>(null);

  // Auth + dữ liệu user:
  // - Supabase/DB là nguồn dữ liệu chính.
  // - localStorage chỉ là cache riêng theo user.id.
  // - Không bao giờ merge profile của user khác.
  useEffect(() => {
    let mounted = true;
    let profileChannel: any = null;
    let authSubscription: any = null;

    const syncSessionUser = async (user: any) => {
      if (!mounted) return;

      if (!user) {
        setIsLoggedIn(false);
        setCurrentUserId(null);
        setUserProfile(DEFAULT_USER);
        let guestHist: WatchHistoryItem[] = [];
        let guestWl: string[] = [];
        let guestEps: Record<string, number[]> = {};
        try {
          const rawH = localStorage.getItem('filmove_watch_history');
          if (rawH) guestHist = JSON.parse(rawH);
          const rawW = localStorage.getItem('filmove_watchlist');
          if (rawW) guestWl = JSON.parse(rawW);
          const rawE = localStorage.getItem('filmove_watched_episodes');
          if (rawE) guestEps = JSON.parse(rawE);
        } catch {}
        setWatchlist(Array.isArray(guestWl) ? guestWl : []);
        setWatchHistory(Array.isArray(guestHist) ? guestHist : []);
        setWatchedEpisodes(guestEps || {});
        setComments(INITIAL_COMMENTS);
        return;
      }

      const userId = String(user.id);
      setCurrentUserId(userId);
      setIsLoggedIn(true);

      const emailName = user.email?.split('@')[0] || '';
      const metadataName =
        user.user_metadata?.username ||
        user.user_metadata?.user_name ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        emailName ||
        'Người Dùng';

      const [dbProfile, dbWl, dbHist] = await Promise.all([
        fetchUserProfileFromDb(userId),
        fetchWatchlistFromDb(userId),
        fetchWatchHistoryFromDb(userId),
      ]);

      if (!mounted) return;

      let cachedProfile: UserProfile | null = null;
      try {
        const raw = localStorage.getItem(userStorageKey(userId, 'profile'));
        if (raw) cachedProfile = JSON.parse(raw);
      } catch {}

      const fallbackExp = Math.max(100, cachedProfile?.cultivationExp || 0);
      const fallbackSystem = cachedProfile?.selectedSystemId || 'dau-pha';

      const rawEmail = (user.email || '').toLowerCase().trim();
      const rawUsername = (cachedProfile?.username || metadataName || '').toLowerCase().trim();
      const userIsAdmin = rawEmail === ADMIN_EMAIL.toLowerCase() || rawUsername === ADMIN_USERNAME.toLowerCase() || isUserAdmin(dbProfile);

      // Nếu profile chưa tồn tại trên DB, tạo profile và bảo lưu EXP nếu có trong cache
      const profile: UserProfile = {
        ...(dbProfile || {
          username: cachedProfile?.username || metadataName,
          nickname: cachedProfile?.nickname || metadataName,
          avatar: user.user_metadata?.avatar_url || user.user_metadata?.picture || cachedProfile?.avatar || '',
          avatarFrameId: cachedProfile?.avatarFrameId || 'none',
          cultivationExp: fallbackExp,
          selectedSystemId: fallbackSystem,
          dailyCheckinDate: cachedProfile?.dailyCheckinDate || null,
          consecutiveCheckinDays: cachedProfile?.consecutiveCheckinDays || 0,
          systemSwitchCount: cachedProfile?.systemSwitchCount || 0,
        }),
        id: userId,
        userId: userId,
        email: user.email || '',
        role: userIsAdmin ? 'admin' : (dbProfile?.role || 'user'),
      };

      if (!dbProfile) {
        const created = await updateUserProfileInDb(userId, profile);
        if (!created) {
          console.warn('Không thể tạo profile trên Supabase cho user:', userId);
        }
      }

      registerUserInDirectory(profile);

      // Chỉ log sự kiện LOGIN 1 lần duy nhất trong mỗi phiên đăng nhập
      const sessionLoggedKey = `filmove_logged_in_session_${userId}`;
      if (typeof window !== 'undefined' && !sessionStorage.getItem(sessionLoggedKey)) {
        sessionStorage.setItem(sessionLoggedKey, String(Date.now()));
        logActivity({
          type: 'LOGIN',
          username: profile.nickname || profile.username || metadataName,
          email: user.email,
          userAvatar: profile.avatar,
          details: userIsAdmin ? 'Quản trị viên đăng nhập vào hệ thống' : 'Đăng nhập vào hệ thống',
        });
      }

      const sanitizedHistory = sanitizeAndLimitWatchHistory(dbHist || []);
      const finalWatchlist = Array.isArray(dbWl) ? dbWl : [];

      const episodesMap: Record<string, number[]> = {};
      sanitizedHistory.forEach((item) => {
        if (!item.movieSlug || !item.episodeNumber) return;
        if (!episodesMap[item.movieSlug]) episodesMap[item.movieSlug] = [];
        if (!episodesMap[item.movieSlug].includes(item.episodeNumber)) {
          episodesMap[item.movieSlug].push(item.episodeNumber);
        }
      });

      setUserProfile(profile);
      setWatchlist(finalWatchlist);
      setWatchHistory(sanitizedHistory);
      setWatchedEpisodes(episodesMap);
      setComments(INITIAL_COMMENTS);

      saveUserCache(
        userId,
        profile,
        sanitizedHistory,
        finalWatchlist,
        episodesMap
      );

      // Realtime chỉ nghe đúng profile của user hiện tại.
      if (supabase) {
        try {
          if (profileChannel) {
            supabase?.removeChannel(profileChannel);
          }

          profileChannel = supabase
            .channel(`profile_realtime_${userId}`)
            .on(
              'postgres_changes',
              {
                event: '*',
                schema: 'public',
                table: 'profiles',
                filter: `id=eq.${userId}`,
              },
              (payload: any) => {
                if (!mounted || String(currentUserId || userId) !== userId) return;

                const row = payload.new;
                if (!row) return;

                setUserProfile((prev) => {
                  const updated: UserProfile = {
                    ...prev,
                    username: row.username ?? prev.username,
                    nickname: row.nickname ?? prev.nickname,
                    avatar: row.avatar ?? prev.avatar,
                    avatarFrameId: row.avatar_frame_id ?? prev.avatarFrameId,
                    cultivationExp:
                      row.cultivation_exp ?? prev.cultivationExp,
                    selectedSystemId:
                      row.selected_system_id ?? prev.selectedSystemId,
                    dailyCheckinDate:
                      row.daily_checkin_date ?? prev.dailyCheckinDate,
                    consecutiveCheckinDays:
                      row.consecutive_checkin_days ?? prev.consecutiveCheckinDays,
                    systemSwitchCount:
                      row.system_switch_count ?? prev.systemSwitchCount ?? 0,
                  };

                  saveUserCache(
                    userId,
                    updated,
                    watchHistory,
                    watchlist,
                    watchedEpisodes
                  );

                  return updated;
                });
              }
            )
            .on(
              'postgres_changes',
              {
                event: '*',
                schema: 'public',
                table: 'watchlist',
                filter: `user_id=eq.${userId}`,
              },
              async () => {
                const latest = await fetchWatchlistFromDb(userId);
                if (!mounted) return;
                setWatchlist(latest || []);
                saveUserCache(
                  userId,
                  userProfile,
                  watchHistory,
                  latest || [],
                  watchedEpisodes
                );
              }
            )
            .on(
              'postgres_changes',
              {
                event: '*',
                schema: 'public',
                table: 'watch_history',
                filter: `user_id=eq.${userId}`,
              },
              async () => {
                const latest = await fetchWatchHistoryFromDb(userId);
                if (!mounted) return;
                const sanitized = sanitizeAndLimitWatchHistory(latest || []);
                const map: Record<string, number[]> = {};
                sanitized.forEach((item) => {
                  if (!item.movieSlug || !item.episodeNumber) return;
                  if (!map[item.movieSlug]) map[item.movieSlug] = [];
                  if (!map[item.movieSlug].includes(item.episodeNumber)) {
                    map[item.movieSlug].push(item.episodeNumber);
                  }
                });
                setWatchHistory(sanitized);
                setWatchedEpisodes(map);
                saveUserCache(
                  userId,
                  userProfile,
                  sanitized,
                  watchlist,
                  map
                );
              }
            )
            .subscribe();
        } catch (error) {
          console.warn('Realtime channel error:', error);
        }
      }
    };

    const syncFromSession = async () => {
      if (!supabase) return;

      // Xử lý và dọn dẹp URL khi Supabase redirect về sau khi đăng nhập Google (OAuth)
      if (typeof window !== 'undefined' && window.location.hash) {
        const rawHash = window.location.hash;
        if (rawHash.includes('access_token=')) {
          try {
            // Chuẩn hóa chuỗi hash, loại bỏ tất cả dấu # ở đầu (bao gồm lỗi double hash ##)
            const cleanHash = rawHash.replace(/^#+/, '');
            const params = new URLSearchParams(cleanHash);
            const accessToken = params.get('access_token');
            const refreshToken = params.get('refresh_token');

            if (accessToken) {
              const { data: sData, error: sErr } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken || '',
              });

              if (!sErr && sData?.session?.user) {
                await syncSessionUser(sData.session.user);
              }
            }
          } catch (e) {
            console.warn('Lỗi phân giải session OAuth từ URL:', e);
          } finally {
            // Xóa sạch đoạn access_token dài dòng trên thanh địa chỉ URL để URL sạch sẽ
            try {
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
            } catch {}
          }
        }
      }

      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.warn('Không thể lấy session:', error.message);
        return;
      }

      await syncSessionUser(data.session?.user || null);

      if (typeof window !== 'undefined' && window.location.hash && window.location.hash.includes('access_token')) {
        try {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch {}
      }
    };

    if (typeof window !== 'undefined') {
      const savedCategory = localStorage.getItem('filmove_category') as
        | 'all'
        | 'hh3d'
        | 'anime'
        | null;

      if (savedCategory) {
        setActiveCategory(savedCategory);
      }
    }

    if (supabase) {
      syncFromSession();

      const auth = supabase.auth.onAuthStateChange((_event, session) => {
        // Không đọc localStorage profile ở đây.
        // Session Supabase quyết định user hiện tại.
        void syncSessionUser(session?.user || null);
        if (typeof window !== 'undefined' && window.location.hash && window.location.hash.includes('access_token')) {
          try {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch {}
        }
      });

      authSubscription = auth.data.subscription;

      const onFocus = () => {
        if (document.visibilityState === 'visible') {
          void syncFromSession();
        }
      };

      window.addEventListener('focus', onFocus);
      document.addEventListener('visibilitychange', onFocus);

      return () => {
        mounted = false;
        authSubscription?.unsubscribe();
        if (profileChannel) {
          try {
            supabase?.removeChannel(profileChannel);
          } catch {}
        }
        window.removeEventListener('focus', onFocus);
        document.removeEventListener('visibilitychange', onFocus);
      };
    }

    // Fallback local chỉ dùng khi Supabase chưa cấu hình.
    try {
      const localUsername = localStorage.getItem('filmove_local_session_user');
      if (localUsername) {
        const account = getLocalFallbackAccount(localUsername);
        if (account) {
          const userIsAdmin = isUserAdmin(account.profile) || localUsername.toLowerCase() === ADMIN_USERNAME.toLowerCase() || (account.profile.email && account.profile.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
          if (userIsAdmin) {
            account.profile.role = 'admin';
          }
          registerUserInDirectory(account.profile);
          setIsLoggedIn(true);
          setUserProfile(account.profile);
          setWatchHistory(account.watchHistory || []);
          setWatchlist(account.watchlist || []);
          setCurrentUserId(null);
        }
      }
    } catch {}

    return () => {
      mounted = false;
    };
  }, []);

  // Ghi nhận lượt truy cập của phiên làm việc (Session Visit)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const hasLogged = sessionStorage.getItem('filmove_session_logged');
      if (!hasLogged) {
        sessionStorage.setItem('filmove_session_logged', '1');
        logActivity({
          type: 'PAGE_VIEW',
          username: userProfile.username || 'Khách truy cập',
          email: userProfile.email,
          details: 'Truy cập trang web Filmove',
        });
      }
    } catch {}
  }, [userProfile.username, userProfile.email]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const requireAuth = (callback: () => void, promptMsg?: string): boolean => {
    if (!isLoggedIn) {
      showToast(promptMsg || 'Vui lòng đăng nhập để sử dụng tính năng này!');
      setIsAuthModalOpen(true);
      return false;
    }
    callback();
    return true;
  };

  const isValidEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value.trim());

  // Đăng nhập bằng Email & Password qua Supabase
  const loginWithEmail = async (
    email: string,
    pass: string
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      return { success: false, error: 'Vui lòng nhập Email' };
    }

    if (!isValidEmail(cleanEmail)) {
      return { success: false, error: 'Email không đúng định dạng' };
    }

    if (!pass) {
      return { success: false, error: 'Vui lòng nhập mật khẩu' };
    }

    if (pass.length < 6) {
      return { success: false, error: 'Mật khẩu phải có ít nhất 6 ký tự' };
    }

    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: pass,
        });

        if (error) {
          const message = error.message.toLowerCase();

          if (
            message.includes('email not confirmed') ||
            message.includes('email_not_confirmed')
          ) {
            return {
              success: false,
              error:
                'Email chưa được xác nhận. Vui lòng kiểm tra Gmail và xác nhận tài khoản trước.',
            };
          }

          return {
            success: false,
            error: 'Email hoặc mật khẩu không chính xác',
          };
        }

        if (data.user) {
          setCurrentUserId(data.user.id);
          setIsLoggedIn(true);
          showToast('Đăng nhập thành công!');
          return { success: true };
        }

        return {
          success: false,
          error: 'Không thể đăng nhập. Vui lòng thử lại.',
        };
      } catch (err) {
        console.error('Login error:', err);
        return {
          success: false,
          error: 'Không thể đăng nhập. Vui lòng thử lại.',
        };
      }
    }

    // Fallback local khi Supabase chưa cấu hình.
    const username = cleanEmail.split('@')[0];
    const account = getLocalFallbackAccount(username);

    if (!account) {
      return {
        success: false,
        error: 'Email hoặc mật khẩu không chính xác',
      };
    }

    const userIsAdmin = isUserAdmin(account.profile) || cleanEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase() || username.toLowerCase() === ADMIN_USERNAME.toLowerCase();
    if (userIsAdmin) {
      account.profile.role = 'admin';
    }
    if (cleanEmail) {
      account.profile.email = cleanEmail;
    }

    registerUserInDirectory(account.profile);
    logActivity({
      type: 'LOGIN',
      username: account.profile.nickname || account.profile.username || username,
      email: cleanEmail,
      userAvatar: account.profile.avatar,
      details: userIsAdmin ? 'Quản trị viên đăng nhập bằng Email' : 'Đăng nhập thành công',
    });

    setUserProfile(account.profile);
    setWatchHistory(account.watchHistory || []);
    setWatchlist(account.watchlist || []);
    setIsLoggedIn(true);
    localStorage.setItem('filmove_local_session_user', username);
    showToast(`Đăng nhập thành công!`);
    return { success: true };
  };

  // Đăng ký bằng Email & Password qua Supabase
  const registerWithEmail = async (
    email: string,
    pass: string,
    username: string
  ): Promise<{
    success: boolean;
    error?: string;
    requiresConfirmation?: boolean;
  }> => {
    const cleanEmail = email.trim();
    const cleanUsername = username.trim();

    if (!cleanUsername) {
      return { success: false, error: 'Vui lòng nhập Tên tài khoản' };
    }

    if (cleanUsername.length < 3) {
      return {
        success: false,
        error: 'Tên tài khoản phải có ít nhất 3 ký tự',
      };
    }

    if (!isValidEmail(cleanEmail)) {
      return { success: false, error: 'Email không đúng định dạng' };
    }

    if (pass.length < 6) {
      return {
        success: false,
        error: 'Mật khẩu phải có ít nhất 6 ký tự',
      };
    }

    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: pass,
          options: {
            data: {
              username: cleanUsername,
              nickname: cleanUsername,
            },
          },
        });

        if (error) {
          const message = error.message.toLowerCase();

          if (
            message.includes('already registered') ||
            message.includes('user already registered') ||
            message.includes('already exists')
          ) {
            return {
              success: false,
              error: 'Email này đã được đăng ký',
            };
          }

          if (message.includes('invalid email')) {
            return {
              success: false,
              error: 'Email không đúng định dạng',
            };
          }

          return {
            success: false,
            error: 'Không thể tạo tài khoản. Vui lòng thử lại.',
          };
        }

        if (!data.user) {
          return {
            success: false,
            error: 'Không thể tạo tài khoản. Vui lòng thử lại.',
          };
        }

        // Không tự set logged-in nếu Supabase đang yêu cầu xác nhận email.
        if (!data.session) {
          return {
            success: true,
            requiresConfirmation: true,
          };
        }

        // Trường hợp project không yêu cầu confirm email.
        setCurrentUserId(data.user.id);
        setIsLoggedIn(true);

        const isAdminAccount = cleanEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase() || cleanUsername.toLowerCase() === ADMIN_USERNAME.toLowerCase();
        const profile: UserProfile = {
          username: cleanUsername,
          nickname: cleanUsername,
          avatar: '',
          avatarFrameId: 'none',
          cultivationExp: 100,
          selectedSystemId: 'dau-pha',
          dailyCheckinDate: null,
          consecutiveCheckinDays: 0,
          systemSwitchCount: 0,
          role: isAdminAccount ? 'admin' : 'user',
          email: cleanEmail,
        };

        await updateUserProfileInDb(data.user.id, profile);
        registerUserInDirectory(profile);
        logActivity({
          type: 'REGISTER',
          username: cleanUsername,
          email: cleanEmail,
          details: 'Đăng ký tài khoản mới qua Email',
        });
        setUserProfile(profile);
        saveUserCache(data.user.id, profile, [], []);

        showToast('Đăng ký thành công! Nhận +100 EXP!');
        return {
          success: true,
          requiresConfirmation: false,
        };
      } catch (err) {
        console.error('Register error:', err);
        return {
          success: false,
          error: 'Không thể tạo tài khoản. Vui lòng thử lại.',
        };
      }
    }

    // Fallback local.
    const accountKey = cleanEmail.split('@')[0].toLowerCase();
    const existing = getLocalFallbackAccount(accountKey);

    if (existing) {
      return {
        success: false,
        error: 'Email này đã được đăng ký',
      };
    }

    const isAdminAccount = cleanEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase() || cleanUsername.toLowerCase() === ADMIN_USERNAME.toLowerCase();
    const profile: UserProfile = {
      username: cleanUsername,
      nickname: cleanUsername,
      avatar: '',
      avatarFrameId: 'none',
      cultivationExp: 100,
      selectedSystemId: 'dau-pha',
      dailyCheckinDate: null,
      consecutiveCheckinDays: 0,
      systemSwitchCount: 0,
      role: isAdminAccount ? 'admin' : 'user',
      email: cleanEmail,
    };

    saveLocalFallbackAccount(accountKey, profile, [], []);
    localStorage.setItem('filmove_local_session_user', accountKey);
    registerUserInDirectory(profile);
    logActivity({
      type: 'REGISTER',
      username: cleanUsername,
      email: cleanEmail,
      details: 'Đăng ký tài khoản mới qua Email',
    });
    setUserProfile(profile);
    setWatchHistory([]);
    setWatchlist([]);
    setIsLoggedIn(true);

    return {
      success: true,
      requiresConfirmation: false,
    };
  };

  const loginWithGoogle = async (): Promise<void> => {
    if (supabase) {
      // Chỉ lấy origin + pathname, loại bỏ toàn bộ hash (#) để tránh lỗi double hash ##access_token
      const redirectUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}${window.location.pathname}`
          : undefined;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        showToast(`Lỗi đăng nhập Google: ${error.message}`);
      }
    } else {
      showToast('Vui lòng kết nối Supabase và bật Google Provider trong dashboard!');
    }
  };

  const loginUser = (username: string) => {
    const cleanName = username.trim();
    const account = getLocalFallbackAccount(cleanName);

    if (!account) {
      showToast('Tài khoản không tồn tại!');
      return;
    }

    const userIsAdmin = isUserAdmin(account.profile) || cleanName.toLowerCase() === ADMIN_USERNAME.toLowerCase();
    if (userIsAdmin) {
      account.profile.role = 'admin';
    }
    registerUserInDirectory(account.profile);
    logActivity({
      type: 'LOGIN',
      username: account.profile.nickname || account.profile.username,
      email: account.profile.email,
      userAvatar: account.profile.avatar,
      details: userIsAdmin ? 'Quản trị viên đăng nhập nhanh' : 'Đăng nhập nhanh',
    });

    setUserProfile(account.profile);
    setWatchHistory(account.watchHistory || []);
    setWatchlist(account.watchlist || []);
    setWatchedEpisodes({});
    setIsLoggedIn(true);

    if (typeof window !== 'undefined') {
      localStorage.setItem('filmove_local_session_user', cleanName.toLowerCase());
    }

    showToast(`Chào mừng "${account.profile.nickname || account.profile.username}" đã trở lại!`);
  };

  const registerUser = (username: string) => {
    const cleanName = username.trim();

    if (!cleanName) {
      showToast('Vui lòng nhập tên tài khoản!');
      return;
    }

    const existing = getLocalFallbackAccount(cleanName);
    if (existing) {
      showToast('Tài khoản này đã tồn tại!');
      return;
    }

    const isAdminAccount = cleanName.toLowerCase() === ADMIN_USERNAME.toLowerCase();
    const newUser: UserProfile = {
      username: cleanName,
      nickname: cleanName,
      avatar: '',
      avatarFrameId: 'none',
      cultivationExp: 100,
      selectedSystemId: 'dau-pha',
      dailyCheckinDate: null,
      consecutiveCheckinDays: 0,
      systemSwitchCount: 0,
      role: isAdminAccount ? 'admin' : 'user',
    };

    saveLocalFallbackAccount(cleanName, newUser, [], []);
    localStorage.setItem('filmove_local_session_user', cleanName.toLowerCase());
    registerUserInDirectory(newUser);
    logActivity({
      type: 'REGISTER',
      username: cleanName,
      details: 'Đăng ký nhanh',
    });

    setUserProfile(newUser);
    setWatchHistory([]);
    setWatchlist([]);
    setWatchedEpisodes({});
    setIsLoggedIn(true);

    showToast('Gia nhập thành công! Nhận quà nhập môn +100 EXP!');
  };

  const logoutUser = () => {
    const userId = currentUserId;

    if (userId && typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(`filmove_logged_in_session_${userId}`);
      } catch {}
    }

    if (userProfile.username) {
      logActivity({
        type: 'LOGOUT',
        username: userProfile.nickname || userProfile.username,
        email: userProfile.email,
        details: 'Đăng xuất khỏi hệ thống',
      });
    }

    if (supabase) {
      supabase.auth.signOut().catch((error) => {
        console.warn('Lỗi đăng xuất Supabase:', error);
      });
    } else if (typeof window !== 'undefined') {
      localStorage.removeItem('filmove_local_session_user');
    }

    setIsLoggedIn(false);
    setCurrentUserId(null);
    setUserProfile(DEFAULT_USER);
    setWatchHistory([]);
    setWatchlist([]);
    setWatchedEpisodes({});
    setComments(INITIAL_COMMENTS);

    // Xóa chỉ cache của tài khoản vừa đăng xuất.
    // Không đụng cache của tài khoản khác.
    clearActiveUserCache(userId);

    showToast('Đã đăng xuất tài khoản thành công.');
  };

  // Luôn lấy user.id hiện tại từ Supabase khi cần ghi dữ liệu.
  const syncUpdatesToDb = useCallback(async (updates: Partial<UserProfile>) => {
    if (!supabase) return false;

    let userId = currentUserId;

    if (!userId) {
      const { data } = await supabase.auth.getUser();
      userId = data.user?.id || null;
    }

    if (!userId) {
      console.warn('Không tìm thấy user.id để lưu dữ liệu.');
      return false;
    }

    const success = await updateUserProfileInDb(userId, updates);

    if (!success) {
      console.warn('Không thể lưu profile lên Supabase:', updates);
    }

    return success;
  }, [currentUserId]);

  const updateUsername = (newUsername: string) => {
    const trimmed = newUsername.trim();

    if (!trimmed) {
      showToast('Tên không được để trống!');
      return;
    }

    if (trimmed.length > 25) {
      showToast('Tên tối đa 25 ký tự!');
      return;
    }

    setUserProfile((prev) => {
      const updated = {
        ...prev,
        username: trimmed,
        nickname: trimmed,
      };

      if (currentUserId) {
        saveUserCache(currentUserId, updated, watchHistory, watchlist, watchedEpisodes);
      }

      void syncUpdatesToDb({
        username: trimmed,
        nickname: trimmed,
      });

      return updated;
    });

    showToast(`Đã đổi tên thành "${trimmed}" thành công!`);
  };

  const handleSetCategory = (cat: 'all' | 'hh3d' | 'anime') => {
    setActiveCategory(cat);
    try {
      localStorage.setItem('filmove_category', cat);
    } catch (e) {
      console.error(e);
    }
  };

  const addCultivationExp = (amount: number, reason?: string) => {
    if (!isLoggedIn || !Number.isFinite(amount) || amount === 0) return;

    setUserProfile((prev) => {
      const newExp = Math.max(0, (prev.cultivationExp || 0) + amount);
      const updated = {
        ...prev,
        cultivationExp: newExp,
      };

      if (currentUserId) {
        saveUserCache(currentUserId, updated, watchHistory, watchlist, watchedEpisodes);
      }

      // DB là nguồn dữ liệu chính. Không lưu EXP vào key localStorage global.
      void syncUpdatesToDb({ cultivationExp: newExp });

      return updated;
    });

    showToast(`+${amount} EXP${reason ? ` (${reason})` : ''}`);
  };

  const setCultivationSystem = (systemId: string): boolean => {
    let success = false;

    requireAuth(() => {
      if (userProfile.selectedSystemId === systemId) {
        showToast('Bạn đang tu luyện hệ thống này rồi!');
        success = true;
        return;
      }

      const switchCount = userProfile.systemSwitchCount || 0;
      const isFirstTime = switchCount === 0;

      if (!isFirstTime) {
        const EXP_COST = 1000;

        if (userProfile.cultivationExp < EXP_COST) {
          showToast(
            `Cần tối thiểu ${EXP_COST.toLocaleString()} EXP để chuyển đổi Hệ Thống! (Hiện có: ${userProfile.cultivationExp.toLocaleString()} EXP)`
          );
          return;
        }

        setUserProfile((prev) => {
          const newExp = Math.max(0, prev.cultivationExp - EXP_COST);
          const newSwitchCount = (prev.systemSwitchCount || 0) + 1;

          const updated = {
            ...prev,
            selectedSystemId: systemId,
            cultivationExp: newExp,
            systemSwitchCount: newSwitchCount,
          };

          if (currentUserId) {
            saveUserCache(currentUserId, updated, watchHistory, watchlist, watchedEpisodes);
          }

          void syncUpdatesToDb({
            selectedSystemId: systemId,
            cultivationExp: newExp,
            systemSwitchCount: newSwitchCount,
          });

          return updated;
        });

        showToast('Đã chuyển đổi sang hệ thống mới (-1.000 EXP)!');
        success = true;
        return;
      }

      // Lần đầu miễn phí.
      setUserProfile((prev) => {
        const updated = {
          ...prev,
          selectedSystemId: systemId,
          systemSwitchCount: 1,
        };

        if (currentUserId) {
          saveUserCache(currentUserId, updated, watchHistory, watchlist, watchedEpisodes);
        }

        void syncUpdatesToDb({
          selectedSystemId: systemId,
          systemSwitchCount: 1,
        });

        return updated;
      });

      showToast('Gia nhập hệ thống tu luyện thành công (Miễn phí lần đầu)!');
      success = true;
    }, 'Vui lòng đăng nhập để đổi hệ thống tu luyện!');

    return success;
  };

  const setAvatar = (avatarUrl: string) => {
    requireAuth(() => {
      setUserProfile((prev) => {
        const updated = { ...prev, avatar: avatarUrl };

        if (currentUserId) {
          saveUserCache(currentUserId, updated, watchHistory, watchlist, watchedEpisodes);
        }

        void syncUpdatesToDb({ avatar: avatarUrl });
        return updated;
      });

      showToast('Đã cập nhật ảnh đại diện mới thành công!');
    }, 'Vui lòng đăng nhập để đổi ảnh đại diện!');
  };

  const setAvatarFrame = (frameId: string) => {
    requireAuth(() => {
      const frame = getAvatarFrame(frameId);
      const isEligible = isUserEligibleForFrame(userProfile, frame);

      if (!isEligible) {
        showToast(
          `Cần đạt tối thiểu ${frame.requiredExp.toLocaleString()} EXP để mở khóa "${frame.name}"!`
        );
        return;
      }

      setUserProfile((prev) => {
        const updated = {
          ...prev,
          avatarFrameId: frameId,
        };

        if (currentUserId) {
          saveUserCache(currentUserId, updated, watchHistory, watchlist, watchedEpisodes);
        }

        void syncUpdatesToDb({ avatarFrameId: frameId });
        return updated;
      });

      showToast(`Đã trang bị "${frame.name}" thành công!`);
    }, 'Vui lòng đăng nhập để đổi khung avatar!');
  };

  const checkInToday = () => {
    requireAuth(() => {
      const today = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Ho_Chi_Minh',
      }).format(new Date());

      // Kiểm tra theo state hiện tại đã được tải từ DB.
      if (userProfile.dailyCheckinDate === today) {
        showToast('Hôm nay bạn đã điểm danh rồi! Hãy quay lại vào ngày mai nhé.');
        return;
      }

      const updatedExp = (userProfile.cultivationExp || 0) + 50;
      const updatedConsecutive =
        (userProfile.consecutiveCheckinDays || 0) + 1;

      setUserProfile((prev) => {
        const updated = {
          ...prev,
          dailyCheckinDate: today,
          consecutiveCheckinDays: updatedConsecutive,
          cultivationExp: updatedExp,
        };

        if (currentUserId) {
          saveUserCache(currentUserId, updated, watchHistory, watchlist, watchedEpisodes);
        }

        void syncUpdatesToDb({
          dailyCheckinDate: today,
          consecutiveCheckinDays: updatedConsecutive,
          cultivationExp: updatedExp,
        });

        logActivity({
          type: 'CHECK_IN',
          username: userProfile.nickname || userProfile.username || 'Thành viên',
          email: userProfile.email,
          userAvatar: userProfile.avatar,
          details: `Điểm danh nhận +50 EXP (Chuỗi: ${updatedConsecutive} ngày)`,
        });

        return updated;
      });

      showToast('Điểm danh thành công! Nhận +50 EXP');
    }, 'Vui lòng đăng nhập để điểm danh nhận +50 EXP!');
  };

  const toggleWatchlist = (movieId: string) => {
    setWatchlist((prev) => {
      const exists = prev.includes(movieId);
      const updated = exists ? prev.filter((id) => id !== movieId) : [...prev, movieId];
      if (currentUserId) localStorage.setItem(userStorageKey(currentUserId, 'watchlist'), JSON.stringify(updated));
      if (currentUserId) {
        toggleWatchlistInDb(currentUserId, movieId, !exists);
      } else if (supabase) {
        supabase.auth.getUser().then(({ data }) => {
          if (data?.user?.id) {
            toggleWatchlistInDb(data.user.id, movieId, !exists);
          }
        }).catch(console.warn);
      }
      showToast(exists ? 'Đã xóa khỏi thư viện phim' : 'Đã lưu vào thư viện phim');
      return updated;
    });
  };

  // Xóa các ID cũ/không hợp lệ khỏi watchlist (không tìm thấy phim tương ứng)
  const purgeStaleWatchlistIds = useCallback((validIds: string[]) => {
    setWatchlist((prev) => {
      const staleIds = prev.filter((id) => !validIds.includes(id));
      if (staleIds.length === 0) return prev;

      const updated = prev.filter((id) => validIds.includes(id));

      // Xóa khỏi localStorage
      if (currentUserId) {
        localStorage.setItem(userStorageKey(currentUserId, 'watchlist'), JSON.stringify(updated));
      }

      // Xóa từng entry cũ khỏi Supabase
      if (supabase) {
        const doDelete = async () => {
          let userId = currentUserId;
          if (!userId) {
            const { data } = await supabase!.auth.getUser();
            userId = data?.user?.id || null;
          }
          if (!userId) return;
          for (const staleId of staleIds) {
            toggleWatchlistInDb(userId, staleId, false).catch(() => {});
          }
        };
        doDelete().catch(console.warn);
      }

      return updated;
    });
  }, [currentUserId]);

  const markEpisodeWatched = useCallback((movieSlug: string, episodeNumber: number) => {
    if (!movieSlug || !episodeNumber) return;
    setWatchedEpisodes((prev) => {
      const currentList = prev[movieSlug] || [];
      if (currentList.includes(episodeNumber)) return prev;
      const nextList = [...currentList, episodeNumber];
      const updated = { ...prev, [movieSlug]: nextList };
      try {
        localStorage.setItem('filmove_watched_episodes', JSON.stringify(updated));
        if (currentUserId) localStorage.setItem(userStorageKey(currentUserId, 'watched_episodes'), JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, [currentUserId]);

  const saveWatchProgress = useCallback((item: WatchHistoryItem) => {
    if (!item.movieSlug || !item.episodeNumber) return;
    markEpisodeWatched(item.movieSlug, item.episodeNumber);

    try {
      localStorage.setItem(`filmove_progress_${item.movieSlug}_${item.episodeNumber}`, String(item.currentTimeSeconds));
    } catch {}

    logActivity({
      type: 'WATCH_MOVIE',
      username: userProfile.nickname || userProfile.username || 'Khách (Chưa đăng nhập)',
      email: userProfile.email,
      userAvatar: userProfile.avatar,
      movieTitle: item.movieTitle || item.movieSlug,
      movieSlug: item.movieSlug,
      episodeNumber: item.episodeNumber,
      details: `Đang xem tập ${item.episodeNumber} - ${item.movieTitle || item.movieSlug}`,
    });

    setWatchHistory((prev) => {
      const now = new Date().toISOString();
      const updatedItem = { ...item, lastWatchedAt: now };
      // 1 phim chỉ giữ 1 card duy nhất (tập mới nhất vừa xem)
      const filtered = prev.filter((h) => h.movieSlug !== updatedItem.movieSlug);
      // TỐI ĐA 15 PHIM GẦN NHẤT, CÁC PHIM CŨ HƠN TỰ ĐỘNG BỊ XÓA
      const updated = [updatedItem, ...filtered].slice(0, 15);
      try {
        localStorage.setItem('filmove_watch_history', JSON.stringify(updated));
        if (currentUserId) localStorage.setItem(userStorageKey(currentUserId, 'watch_history'), JSON.stringify(updated));
      } catch {}

      if (currentUserId) {
        saveWatchHistoryToDb(currentUserId, updatedItem);
      } else if (supabase) {
        supabase.auth.getUser().then(({ data }) => {
          if (data?.user?.id) {
            saveWatchHistoryToDb(data.user.id, updatedItem);
          }
        }).catch(console.warn);
      }
      return updated;
    });
  }, [currentUserId, markEpisodeWatched, userProfile]);

  const triggerResumeToast = useCallback((item: WatchHistoryItem) => {
    setResumeToastItem(item);
  }, []);

  const removeHistoryItem = (movieSlug: string, episodeNumber?: number) => {
    setWatchHistory((prev) => {
      const updated = prev.filter((h) => {
        if (episodeNumber !== undefined) {
          return !(h.movieSlug === movieSlug && h.episodeNumber === episodeNumber);
        }
        return h.movieSlug !== movieSlug;
      });
      if (currentUserId) localStorage.setItem(userStorageKey(currentUserId, 'watch_history'), JSON.stringify(updated));
      if (currentUserId) {
        deleteWatchHistoryFromDb(currentUserId, movieSlug, episodeNumber);
      }
      return updated;
    });
    showToast('Đã xóa phim khỏi lịch sử xem');
  };

  const removeMultipleHistoryItems = (itemsToDelete: { movieSlug: string; episodeNumber: number }[]) => {
    setWatchHistory((prev) => {
      const updated = prev.filter((h) => 
        !itemsToDelete.some((del) => del.movieSlug === h.movieSlug && del.episodeNumber === h.episodeNumber)
      );
      if (currentUserId) localStorage.setItem(userStorageKey(currentUserId, 'watch_history'), JSON.stringify(updated));
      if (currentUserId) {
        itemsToDelete.forEach((del) => {
          deleteWatchHistoryFromDb(currentUserId, del.movieSlug, del.episodeNumber);
        });
      }
      return updated;
    });
    showToast(`Đã xóa ${itemsToDelete.length} phim được chọn khỏi lịch sử`);
  };

  const clearAllHistory = () => {
    setWatchHistory([]);
    if (currentUserId) localStorage.removeItem(userStorageKey(currentUserId, 'watch_history'));
    if (currentUserId) {
      clearAllWatchHistoryFromDb(currentUserId);
    }
    showToast('Đã xóa toàn bộ lịch sử xem phim');
  };

  const addComment = (movieSlug: string, episodeNumber: number, content: string): boolean => {
    if (!isLoggedIn) {
      showToast('Vui lòng đăng nhập để đàm đạo tu tiên và gửi bình luận!');
      setIsAuthModalOpen(true);
      return false;
    }

    if (!content.trim()) return false;
    const key = `${movieSlug}-${episodeNumber}`;
    const rankInfo = getUserRankInfo(userProfile.cultivationExp, userProfile.selectedSystemId);

    const tempId = `local-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    const newComment: CommentItem = {
      id: tempId,
      username: userProfile.username,
      avatar: userProfile.avatar,
      avatarFrameId: userProfile.avatarFrameId,
      cultivationExp: userProfile.cultivationExp,
      systemId: userProfile.selectedSystemId,
      realmName: rankInfo.currentTier.name,
      badgeColor: rankInfo.currentTier.badgeColor,
      content: content.trim(),
      timestamp: Date.now(),
      likes: 0,
      isLiked: false,
    };

    setComments((prev) => {
      const currentList = prev[key] || [];
      const updated = { ...prev, [key]: [newComment, ...currentList] };
      return updated;
    });

    if (currentUserId) {
      addCommentToDb(
        currentUserId,
        movieSlug,
        episodeNumber,
        userProfile.username,
        userProfile.avatar,
        userProfile.avatarFrameId,
        rankInfo.currentTier.name,
        content.trim()
      ).then((saved) => {
        if (saved && saved.id) {
          setComments((prev) => {
            const list = prev[key] || [];
            const replaced = list.map((c) => (c.id === tempId ? saved : c));
            return { ...prev, [key]: replaced };
          });
        }
      });
    }

    addCultivationExp(15, 'Bình luận trao đổi đạo pháp (+15 EXP)');
    return true;
  };

  const loadCommentsForEpisode = useCallback(async (movieSlug: string, episodeNumber: number) => {
    const key = `${movieSlug}-${episodeNumber}`;
    try {
      const dbComments = await fetchCommentsFromDb(movieSlug, episodeNumber);
      if (dbComments) {
        // Đọc danh sách comment ID mà user đã like từ DB (nếu đã đăng nhập)
        let likedIds = new Set<string>();
        try {
          const userId = userProfile?.id;
          if (userId) {
            likedIds = await fetchUserLikedCommentIds(userId);
            // Đồng bộ localStorage
            localStorage.setItem('filmove_liked_comment_ids', JSON.stringify(Array.from(likedIds)));
          } else {
            // Fallback localStorage nếu chưa đăng nhập
            const rawLiked = localStorage.getItem('filmove_liked_comment_ids');
            if (rawLiked) likedIds = new Set(JSON.parse(rawLiked));
          }
        } catch {}

        const parsedDbComments = dbComments.map((c) => ({
          ...c,
          isLiked: likedIds.has(c.id),
        }));

        setComments((prev) => {
          const localList = prev[key] || [];
          // Chỉ giữ lại các comment local đang trong quá trình submit chưa có trên DB
          const pendingLocals = localList.filter(
            (lc) => lc.id.startsWith('local-') && !parsedDbComments.some((dc) => dc.content === lc.content && dc.username === lc.username)
          );
          const finalComments = [...pendingLocals, ...parsedDbComments];
          return { ...prev, [key]: finalComments };
        });
      }
    } catch (e) {
      console.warn('Lỗi tải bình luận tập từ DB:', e);
    }
  }, [userProfile?.id]);

  const likeComment = (movieSlug: string, episodeNumber: number, commentId: string) => {
    requireAuth(() => {
      const key = `${movieSlug}-${episodeNumber}`;
      setComments((prev) => {
        const list = prev[key] || [];
        let isNowLiked = false;
        let targetLikes = 0;

        const updatedList = list.map((c) => {
          if (c.id === commentId) {
            isNowLiked = !c.isLiked;
            targetLikes = isNowLiked ? (c.likes || 0) + 1 : Math.max(0, (c.likes || 0) - 1);
            return {
              ...c,
              isLiked: isNowLiked,
              likes: targetLikes,
            };
          }
          return c;
        });

        // Ghi like lên Supabase DB qua bảng comment_likes (có RLS policy đúng)
        if (commentId && !commentId.startsWith('local-') && userProfile?.id) {
          likeCommentInDb(commentId, userProfile.id, isNowLiked).catch(() => {});
        }

        const updated = { ...prev, [key]: updatedList };
        return updated;
      });
    }, 'Vui lòng đăng nhập để thích bình luận!');
  };

  const isAdmin = isUserAdmin(userProfile);

  return (
    <UserContext.Provider
      value={{
        isAdmin,
        isLoggedIn,
        userProfile,
        activeCategory,
        setActiveCategory: handleSetCategory,
        addCultivationExp,
        setCultivationSystem,
        setAvatar,
        setAvatarFrame,
        checkInToday,
        watchlist,
        toggleWatchlist,
        purgeStaleWatchlistIds,
        watchHistory,
        saveWatchProgress,
        watchedEpisodes,
        markEpisodeWatched,
        removeHistoryItem,
        removeMultipleHistoryItems,
        clearAllHistory,
        comments,
        loadCommentsForEpisode,
        addComment,
        likeComment,
        isCultivationModalOpen,
        setIsCultivationModalOpen,
        isAvatarModalOpen,
        setIsAvatarModalOpen,
        isSearchModalOpen,
        setIsSearchModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        requireAuth,
        loginUser,
        registerUser,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        updateUsername,
        logoutUser,
        toastMessage,
        showToast,
        resumeToastItem,
        setResumeToastItem,
        triggerResumeToast,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
