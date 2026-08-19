'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, CommentItem } from '@/types/cultivation';
import { WatchHistoryItem } from '@/types/movie';
import { getUserRankInfo, getAvatarFrame } from '@/data/cultivation';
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
  likeCommentInDb
} from '@/lib/supabase';

interface UserContextType {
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
  registerWithEmail: (email: string, pass: string, username: string) => Promise<{ success: boolean; error?: string }>;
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

interface UserLocalCache {
  profile: UserProfile;
  watchHistory: WatchHistoryItem[];
  watchlist: string[];
  watchedEpisodes: Record<string, number[]>;
}

function getAccountsStore(): Record<string, SavedAccountData> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem('filmove_accounts_db');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getAccountFromStore(usernameOrEmailOrId: string): SavedAccountData | null {
  if (typeof window === 'undefined' || !usernameOrEmailOrId) return null;
  const key = usernameOrEmailOrId.toLowerCase().trim();
  const store = getAccountsStore();
  if (store[key]) return store[key];

  for (const k in store) {
    const acc = store[k];
    if (acc.profile?.username?.toLowerCase().trim() === key || k.toLowerCase().trim() === key) {
      return acc;
    }
  }
  return null;
}

function saveAccountToStore(usernameOrEmailOrId: string, profile: UserProfile, history?: WatchHistoryItem[], wl?: string[]) {
  if (typeof window === 'undefined' || !usernameOrEmailOrId) return;
  try {
    const key = usernameOrEmailOrId.toLowerCase().trim();
    const store = getAccountsStore();
    const current = store[key] || { profile, watchHistory: [], watchlist: [] };

    const updatedData: SavedAccountData = {
      profile: { ...current.profile, ...profile },
      watchHistory: history !== undefined ? history : (current.watchHistory || []),
      watchlist: wl !== undefined ? wl : (current.watchlist || []),
    };

    store[key] = updatedData;
    if (profile.username) store[profile.username.toLowerCase().trim()] = updatedData;
    localStorage.setItem('filmove_accounts_db', JSON.stringify(store));
  } catch (e) {
    console.error('Error saving account to store:', e);
  }
}

const getUserCacheKey = (userId: string) => `filmove_user_cache_${userId}`;

function getUserLocalCache(userId: string): UserLocalCache | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    const raw = localStorage.getItem(getUserCacheKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      profile: parsed.profile || DEFAULT_USER,
      watchHistory: Array.isArray(parsed.watchHistory) ? parsed.watchHistory : [],
      watchlist: Array.isArray(parsed.watchlist) ? parsed.watchlist : [],
      watchedEpisodes: parsed.watchedEpisodes && typeof parsed.watchedEpisodes === 'object'
        ? parsed.watchedEpisodes
        : {},
    };
  } catch {
    return null;
  }
}

function saveUserLocalCache(userId: string, cache: Partial<UserLocalCache>) {
  if (typeof window === 'undefined' || !userId) return;
  try {
    const current = getUserLocalCache(userId);
    const next: UserLocalCache = {
      profile: cache.profile || current?.profile || DEFAULT_USER,
      watchHistory: cache.watchHistory ?? current?.watchHistory ?? [],
      watchlist: cache.watchlist ?? current?.watchlist ?? [],
      watchedEpisodes: cache.watchedEpisodes ?? current?.watchedEpisodes ?? {},
    };
    localStorage.setItem(getUserCacheKey(userId), JSON.stringify(next));
  } catch (e) {
    console.error('Error saving user cache:', e);
  }
}

function clearLegacyGlobalUserKeys() {
  if (typeof window === 'undefined') return;
  const legacyKeys = [
    'filmove_saved_frame_id',
    'filmove_saved_exp',
    'filmove_daily_checkin_date',
    'filmove_saved_system_id',
    'filmove_saved_avatar',
    'filmove_checkin_consecutive',
  ];
  legacyKeys.forEach((key) => localStorage.removeItem(key));
}

const INITIAL_COMMENTS: Record<string, CommentItem[]> = {};

function sanitizeAndLimitWatchHistory(items: WatchHistoryItem[]): WatchHistoryItem[] {
  if (!Array.isArray(items)) return [];
  // 1. Sắp xếp theo thời gian xem mới nhất
  const sorted = [...items].sort(
    (a, b) => new Date(b.lastWatchedAt || 0).getTime() - new Date(a.lastWatchedAt || 0).getTime()
  );
  // 2. Gộp theo phim: mỗi phim chỉ giữ 1 card duy nhất là tập mới nhất đang xem
  const seen = new Set<string>();
  const unique: WatchHistoryItem[] = [];
  for (const item of sorted) {
    if (item.movieSlug && !seen.has(item.movieSlug)) {
      seen.add(item.movieSlug);
      unique.push(item);
    }
  }
  // 3. Tối đa 15 phim gần nhất, tự động xóa các mục cũ hơn 15
  return unique.slice(0, 15);
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER);
  const [activeCategory, setActiveCategory] = useState<'all' | 'hh3d' | 'anime'>('hh3d');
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

  // Load user data from localStorage on mount & listen to Supabase auth session
  useEffect(() => {
    try {
      const savedAuth = localStorage.getItem('filmove_is_logged_in');
      const savedUser = localStorage.getItem('filmove_user_profile');

      // Không tải dữ liệu tài khoản từ các key localStorage global.
      // Dữ liệu tài khoản sẽ được tải sau khi biết chính xác Supabase user.id.
      clearLegacyGlobalUserKeys();

      // 1. Kiểm tra trạng thái tài khoản đăng nhập

      if (!supabase && savedAuth === 'true' && savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          // Chỉ đăng nhập nếu là tài khoản thật (không phải tài khoản mẫu filmove_user)
          if (parsed.username && parsed.username !== 'filmove_user') {
            setIsLoggedIn(true);
            // Dọn dẹp triệt để bất kỳ ảnh mock stock cũ nào
            if (parsed.avatar && (parsed.avatar.includes('unsplash.com') || parsed.avatar.includes('images.unsplash.com'))) {
              parsed.avatar = '';
            }
            if (!parsed.avatarFrameId) {
              parsed.avatarFrameId = 'none';
            }
            localStorage.setItem('filmove_user_profile', JSON.stringify(parsed));
            saveAccountToStore(parsed.username, parsed);
            setUserProfile(parsed);
          } else {
            // Xóa dữ liệu user mẫu, đưa về trạng thái chưa đăng nhập
            setIsLoggedIn(false);
            setUserProfile(DEFAULT_USER);
            localStorage.removeItem('filmove_is_logged_in');
            localStorage.removeItem('filmove_user_profile');
          }
        } catch (e) {
          console.error(e);
          setIsLoggedIn(false);
          setUserProfile(DEFAULT_USER);
        }
      } else {
        // Chưa đăng nhập thì reset profile về mặc định
        setIsLoggedIn(false);
        setUserProfile(DEFAULT_USER);
      }

      const savedComments = localStorage.getItem('filmove_comments');
      if (savedComments) {
        setComments((prev) => ({ ...prev, ...JSON.parse(savedComments) }));
      }

      const savedCategory = localStorage.getItem('filmove_category') as 'all' | 'hh3d' | 'anime';
      if (savedCategory) {
        setActiveCategory(savedCategory);
      } else {
        setActiveCategory('hh3d');
      }
    } catch (e) {
      console.error('Error loading data from localStorage', e);
    }

    // Nếu Supabase đã được cấu hình, lắng nghe session thật
    if (supabase) {
      const syncSessionUser = async (user: any) => {
        if (!user) {
          setIsLoggedIn(false);
          setCurrentUserId(null);
          setUserProfile(DEFAULT_USER);
          localStorage.removeItem('filmove_is_logged_in');
          localStorage.removeItem('filmove_user_profile');
          clearLegacyGlobalUserKeys();
          setWatchlist([]);
          setWatchHistory([]);
          setWatchedEpisodes({});
          return;
        }

        setIsLoggedIn(true);
        setCurrentUserId(user.id);
        localStorage.setItem('filmove_is_logged_in', 'true');

        const emailName = user.email ? user.email.split('@')[0] : '';
        const rawDefaultName = user.user_metadata?.full_name || 
                               user.user_metadata?.name || 
                               user.user_metadata?.user_name || 
                               user.user_metadata?.username || 
                               emailName || 
                               'Người Dùng';

        // 1. Tải đồng thời Profile, Watchlist và Watch History từ Supabase DB
        const [dbProfile, dbWl, dbHist] = await Promise.all([
          fetchUserProfileFromDb(user.id),
          fetchWatchlistFromDb(user.id),
          fetchWatchHistoryFromDb(user.id),
        ]);

        // Supabase DB là nguồn dữ liệu chính.
        // localStorage chỉ là cache của ĐÚNG user.id hiện tại, không được merge
        // với dữ liệu của tài khoản/phiên trước.
        const localCache = getUserLocalCache(user.id);
        const localProfile = localCache?.profile || null;

        const cleanName = (val?: string) => {
          if (!val) return '';
          const t = val.replace(/^Đạo Hữu\s*/i, '').trim();
          if (['Tân_Đạo_Hữu', 'Đạo Hữu Vô Danh', 'Vô Danh', 'Tân Tiến Đạo Hữu', 'Người Dùng'].includes(t)) {
            return '';
          }
          return t;
        };

        const resolvedUsername =
          cleanName(dbProfile?.username) ||
          cleanName(user.user_metadata?.user_name) ||
          cleanName(user.user_metadata?.username) ||
          cleanName(localProfile?.username) ||
          emailName ||
          rawDefaultName;

        const resolvedNickname =
          cleanName(dbProfile?.nickname) ||
          cleanName(user.user_metadata?.full_name) ||
          cleanName(user.user_metadata?.name) ||
          resolvedUsername;

        const profile: UserProfile = {
          username: resolvedUsername,
          nickname: resolvedNickname,
          avatar: dbProfile?.avatar || user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
          avatarFrameId: dbProfile?.avatarFrameId || 'none',
          cultivationExp: dbProfile?.cultivationExp ?? 100,
          selectedSystemId: dbProfile?.selectedSystemId || 'dau-pha',
          dailyCheckinDate: dbProfile?.dailyCheckinDate || null,
          consecutiveCheckinDays: dbProfile?.consecutiveCheckinDays ?? 0,
          systemSwitchCount: dbProfile?.systemSwitchCount ?? 0,
        };

        // Chỉ bổ sung các field còn thiếu trong DB. Không lấy dữ liệu từ local của user khác.
        const dbUpdates: Partial<UserProfile> = {};
        if (resolvedUsername && resolvedUsername !== (dbProfile?.username || '')) dbUpdates.username = resolvedUsername;
        if (resolvedNickname && resolvedNickname !== (dbProfile?.nickname || '')) dbUpdates.nickname = resolvedNickname;
        if (profile.avatar && profile.avatar !== (dbProfile?.avatar || '')) dbUpdates.avatar = profile.avatar;
        if (!dbProfile?.avatarFrameId) dbUpdates.avatarFrameId = profile.avatarFrameId;
        if (dbProfile?.cultivationExp == null) dbUpdates.cultivationExp = profile.cultivationExp;
        if (!dbProfile?.selectedSystemId) dbUpdates.selectedSystemId = profile.selectedSystemId;
        if (!dbProfile?.dailyCheckinDate && profile.dailyCheckinDate) dbUpdates.dailyCheckinDate = profile.dailyCheckinDate;
        if (dbProfile?.consecutiveCheckinDays == null) dbUpdates.consecutiveCheckinDays = profile.consecutiveCheckinDays;
        if (dbProfile?.systemSwitchCount == null) dbUpdates.systemSwitchCount = profile.systemSwitchCount;

        if (Object.keys(dbUpdates).length > 0) {
          updateUserProfileInDb(user.id, dbUpdates).catch((err) => {
            console.warn('Không thể cập nhật profile mặc định lên DB:', err);
          });
        }

        setUserProfile(profile);
        localStorage.setItem('filmove_user_profile', JSON.stringify(profile));
        saveUserLocalCache(user.id, {
          profile,
          watchlist: dbWl || [],
          watchHistory: sanitizeAndLimitWatchHistory(dbHist || []),
        });

        // 2. Watchlist: Chỉ dùng DB data của đúng user này (không merge localStorage để tránh lẫn data giữa tài khoản)
        const finalWl = dbWl || [];
        setWatchlist(finalWl);
        saveUserLocalCache(user.id, { watchlist: finalWl });

        // 3. Watch History: Chỉ dùng DB data của đúng user này
        const sanitizedHistory = sanitizeAndLimitWatchHistory(dbHist || []);
        setWatchHistory(sanitizedHistory);
        saveUserLocalCache(user.id, { watchHistory: sanitizedHistory });

        // 3.1 Xây dựng lại watchedEpisodes map từ DB history của user này
        const episodesMap: Record<string, number[]> = {};
        sanitizedHistory.forEach((h) => {
          if (h.movieSlug && h.episodeNumber) {
            if (!episodesMap[h.movieSlug]) episodesMap[h.movieSlug] = [];
            if (!episodesMap[h.movieSlug].includes(h.episodeNumber)) {
              episodesMap[h.movieSlug].push(h.episodeNumber);
            }
          }
        });
        setWatchedEpisodes(episodesMap);
        saveUserLocalCache(user.id, { watchedEpisodes: episodesMap });
      };

      let profileChannel: any = null;

      const handleUserSync = (user: any) => {
        if (user) {
          syncSessionUser(user);
          // Lắng nghe Realtime nếu dữ liệu thay đổi từ thiết bị khác
          if (!profileChannel && supabase) {
            try {
              profileChannel = supabase
                .channel(`profile_realtime_${user.id}`)
                .on(
                  'postgres_changes',
                  {
                    event: '*',
                    schema: 'public',
                    table: 'profiles',
                    filter: `id=eq.${user.id}`,
                  },
                  (payload: any) => {
                    const newRow = payload.new;
                    if (newRow) {
                      setUserProfile((prev) => {
                        const updated: UserProfile = {
                          ...prev,
                          username: newRow.username ?? prev.username,
                          nickname: newRow.nickname ?? prev.nickname,
                          avatar: newRow.avatar ?? prev.avatar,
                          avatarFrameId: newRow.avatar_frame_id ?? prev.avatarFrameId,
                          cultivationExp: newRow.cultivation_exp ?? prev.cultivationExp,
                          selectedSystemId: newRow.selected_system_id ?? prev.selectedSystemId,
                          dailyCheckinDate: newRow.daily_checkin_date ?? prev.dailyCheckinDate,
                          consecutiveCheckinDays: newRow.consecutive_checkin_days ?? prev.consecutiveCheckinDays,
                          systemSwitchCount: newRow.system_switch_count ?? prev.systemSwitchCount,
                        };
                        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
                        saveUserLocalCache(user.id, { profile: updated });
                        return updated;
                      });
                    }
                  }
                )
                .on(
                  'postgres_changes',
                  {
                    event: '*',
                    schema: 'public',
                    table: 'watchlist',
                    filter: `user_id=eq.${user.id}`,
                  },
                  async () => {
                    const dbWl = await fetchWatchlistFromDb(user.id);
                    if (dbWl) {
                      setWatchlist(dbWl);
                      saveUserLocalCache(user.id, { watchlist: dbWl });
                    }
                  }
                )
                .on(
                  'postgres_changes',
                  {
                    event: '*',
                    schema: 'public',
                    table: 'watch_history',
                    filter: `user_id=eq.${user.id}`,
                  },
                  async () => {
                    const dbHist = await fetchWatchHistoryFromDb(user.id);
                    if (dbHist) {
                      const sanitized = sanitizeAndLimitWatchHistory(dbHist);
                      setWatchHistory(sanitized);
                      saveUserLocalCache(user.id, { watchHistory: sanitized });
                    }
                  }
                )
                .subscribe();
            } catch (e) {
              console.warn('Realtime channel error:', e);
            }
          }
        }
      };

      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          handleUserSync(session.user);
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        handleUserSync(session?.user || null);
      });

      // Tự động đồng bộ ngay khi người dùng chuyển sang tab hoặc mở app
      const onFocus = () => {
        if (supabase) {
          supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
              syncSessionUser(session.user);
            }
          });
        }
      };
      window.addEventListener('focus', onFocus);
      const onVisibility = () => {
        if (document.visibilityState === 'visible') onFocus();
      };
      document.addEventListener('visibilitychange', onVisibility);

      return () => {
        subscription.unsubscribe();
        if (profileChannel && supabase) {
          try {
            supabase.removeChannel(profileChannel);
          } catch {}
        }
        window.removeEventListener('focus', onFocus);
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }
  }, []);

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

  const validateEmail = (email: string): string | null => {
    const value = email.trim();
    if (!value) return 'Vui lòng nhập email!';
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(value)) return 'Email không đúng định dạng!';
    return null;
  };

  const validatePassword = (password: string): string | null => {
    if (!password) return 'Vui lòng nhập mật khẩu!';
    if (password.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự!';
    return null;
  };

  // Đăng nhập bằng Email & Password qua Supabase
  const loginWithEmail = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim();

    const emailError = validateEmail(cleanEmail);
    if (emailError) return { success: false, error: emailError };

    const passwordError = validatePassword(pass);
    if (passwordError) return { success: false, error: passwordError };

    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: pass,
        });

        if (error) {
          // Không trả error.message của Supabase ra UI.
          // Không phân biệt email chưa đăng ký hay sai mật khẩu.
          return {
            success: false,
            error: 'Email hoặc mật khẩu không chính xác',
          };
        }

        if (data.user) {
          setIsLoggedIn(true);
          setCurrentUserId(data.user.id);
          localStorage.setItem('filmove_is_logged_in', 'true');

          // syncSessionUser sẽ được onAuthStateChange gọi tự động.
          const hist = await fetchWatchHistoryFromDb(data.user.id);
          const safeHist = sanitizeAndLimitWatchHistory(hist || []);
          setWatchHistory(safeHist);
          saveUserLocalCache(data.user.id, { watchHistory: safeHist });

          const displayName =
            data.user.user_metadata?.user_name ||
            data.user.user_metadata?.username ||
            data.user.email?.split('@')[0] ||
            'bạn';

          showToast(`Đăng nhập thành công! Chào mừng trở lại, ${displayName}!`);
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
          error: 'Không thể đăng nhập. Vui lòng thử lại sau.',
        };
      }
    }

    // Local fallback - dùng phần trước @ của email
    loginUser(cleanEmail.split('@')[0] || cleanEmail);
    return { success: true };
  };

  // Đăng ký bằng Email & Password qua Supabase
  const registerWithEmail = async (email: string, pass: string, username: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim();
    const cleanUsername = username.trim();

    const emailError = validateEmail(cleanEmail);
    if (emailError) return { success: false, error: emailError };

    const passwordError = validatePassword(pass);
    if (passwordError) return { success: false, error: passwordError };

    if (!cleanUsername) return { success: false, error: 'Vui lòng nhập tên người dùng!' };
    if (cleanUsername.length < 3) return { success: false, error: 'Tên người dùng phải có ít nhất 3 ký tự!' };
    if (cleanUsername.length > 25) return { success: false, error: 'Tên người dùng tối đa 25 ký tự!' };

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
          const message = (error.message || '').toLowerCase();

          if (
            message.includes('already registered') ||
            message.includes('user already registered') ||
            message.includes('already exists')
          ) {
            return { success: false, error: 'Email này đã được đăng ký' };
          }

          if (message.includes('invalid email')) {
            return { success: false, error: 'Email không đúng định dạng' };
          }

          if (message.includes('password')) {
            return { success: false, error: 'Mật khẩu không hợp lệ. Mật khẩu phải có ít nhất 6 ký tự' };
          }

          return {
            success: false,
            error: 'Không thể tạo tài khoản. Vui lòng thử lại.',
          };
        }

        if (data.user) {
          setIsLoggedIn(true);
          setCurrentUserId(data.user.id);
          localStorage.setItem('filmove_is_logged_in', 'true');
          // onAuthStateChange sẽ gọi syncSessionUser() và tải profile theo user.id.
          return { success: true };
        }

        return {
          success: false,
          error: 'Không thể tạo tài khoản. Vui lòng thử lại.',
        };
      } catch (err) {
        console.error('Register error:', err);
        return {
          success: false,
          error: 'Không thể tạo tài khoản. Vui lòng thử lại sau.',
        };
      }
    }

    // Local fallback
    registerUser(cleanUsername || cleanEmail.split('@')[0]);
    return { success: true };
  };

  // Đăng nhập bằng Google 1-Click OAuth
  const loginWithGoogle = async (): Promise<void> => {
    if (supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? window.location.href : undefined,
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
    const cleanName = (username || '').trim();
    const existing = getAccountFromStore(cleanName);

    if (existing && existing.profile) {
      setUserProfile(existing.profile);
      setIsLoggedIn(true);
      if (existing.watchlist && Array.isArray(existing.watchlist)) {
        setWatchlist(existing.watchlist);
        localStorage.setItem('filmove_watchlist', JSON.stringify(existing.watchlist));
      }
      if (existing.watchHistory && Array.isArray(existing.watchHistory)) {
        setWatchHistory(existing.watchHistory);
        localStorage.setItem('filmove_watch_history', JSON.stringify(existing.watchHistory));
      }
      localStorage.setItem('filmove_is_logged_in', 'true');
      localStorage.setItem('filmove_user_profile', JSON.stringify(existing.profile));
      showToast(`Chào mừng "${existing.profile.nickname || existing.profile.username}" đã trở lại!`);
    } else {
      const cleanUser: UserProfile = {
        username: cleanName,
        nickname: cleanName,
        avatar: '',
        avatarFrameId: 'none',
        cultivationExp: 100,
        selectedSystemId: 'dau-pha',
        dailyCheckinDate: null,
        consecutiveCheckinDays: 0,
        systemSwitchCount: 0,
      };
      setUserProfile(cleanUser);
      setIsLoggedIn(true);
      saveAccountToStore(cleanName, cleanUser, [], []);
      localStorage.setItem('filmove_is_logged_in', 'true');
      localStorage.setItem('filmove_user_profile', JSON.stringify(cleanUser));
      showToast(`Chào mừng "${cleanUser.username}" đã gia nhập Filmove!`);
    }
  };

  const registerUser = (username: string) => {
    const cleanName = (username || '').trim();
    const existing = getAccountFromStore(cleanName);

    if (existing && existing.profile) {
      setUserProfile(existing.profile);
      setIsLoggedIn(true);
      if (existing.watchlist && Array.isArray(existing.watchlist)) {
        setWatchlist(existing.watchlist);
        localStorage.setItem('filmove_watchlist', JSON.stringify(existing.watchlist));
      }
      if (existing.watchHistory && Array.isArray(existing.watchHistory)) {
        setWatchHistory(existing.watchHistory);
        localStorage.setItem('filmove_watch_history', JSON.stringify(existing.watchHistory));
      }
      localStorage.setItem('filmove_is_logged_in', 'true');
      localStorage.setItem('filmove_user_profile', JSON.stringify(existing.profile));
      showToast(`Chào mừng "${existing.profile.nickname || existing.profile.username}" đã trở lại!`);
    } else {
      const newUser: UserProfile = {
        username: cleanName,
        nickname: cleanName,
        avatar: '',
        avatarFrameId: 'none',
        cultivationExp: 100, // Quà nhập môn +100 EXP
        selectedSystemId: 'dau-pha',
        dailyCheckinDate: null,
        consecutiveCheckinDays: 0,
        systemSwitchCount: 0,
      };
      setUserProfile(newUser);
      setIsLoggedIn(true);
      saveAccountToStore(cleanName, newUser, [], []);
      localStorage.setItem('filmove_is_logged_in', 'true');
      localStorage.setItem('filmove_user_profile', JSON.stringify(newUser));
      showToast(`Gia nhập thành công! Nhận quà nhập môn +100 Tu Vi EXP!`);
    }
  };

  const logoutUser = () => {
    if (supabase) {
      supabase.auth.signOut().catch(console.error);
    }
    // Lưu lại dữ liệu tài khoản hiện tại vào cơ sở dữ liệu tài khoản vĩnh viễn trước khi thoát
    if (userProfile.username && userProfile.username !== 'filmove_user') {
      saveAccountToStore(userProfile.username, userProfile, watchHistory, watchlist);
      if (userProfile.nickname) {
        saveAccountToStore(userProfile.nickname, userProfile, watchHistory, watchlist);
      }
      if (currentUserId) {
        saveAccountToStore(currentUserId, userProfile, watchHistory, watchlist);
      }
    }
    clearLegacyGlobalUserKeys();

    setIsLoggedIn(false);
    setCurrentUserId(null);
    setUserProfile(DEFAULT_USER);
    // Xóa toàn bộ dữ liệu user khỏi state
    setWatchHistory([]);
    setWatchlist([]);
    setWatchedEpisodes({});
    setComments({});
    try {
      // Xóa dữ liệu user-specific, giữ lại các preference không gắn tài khoản
      localStorage.removeItem('filmove_is_logged_in');
      localStorage.removeItem('filmove_user_profile');
      // Không xóa cache theo user.id; cache này thuộc đúng tài khoản và
      // sẽ được dùng làm fallback trong lúc chờ Supabase ở lần đăng nhập sau.
      clearLegacyGlobalUserKeys();
      localStorage.removeItem('filmove_comments');
    } catch (e) {
      console.error(e);
    }
    showToast('Đã đăng xuất tài khoản thành công.');
  };

  // Helper đảm bảo dữ liệu luôn được ghi lên Supabase Cloud DB ngay cả khi currentUserId đang trong quá trình resolve
  const syncUpdatesToDb = useCallback((updates: Partial<UserProfile>) => {
    if (!supabase) return;
    if (currentUserId) {
      updateUserProfileInDb(currentUserId, updates).catch(console.warn);
    } else {
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user?.id) {
          updateUserProfileInDb(data.user.id, updates).catch(console.warn);
        }
      }).catch(console.warn);
    }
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
      localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
      if (currentUserId) {
        saveUserLocalCache(currentUserId, { profile: updated });
      } else {
        saveAccountToStore(trimmed, updated);
      }
      syncUpdatesToDb({ username: trimmed, nickname: trimmed });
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
    if (!isLoggedIn) return;
    setUserProfile((prev) => {
      const newExp = prev.cultivationExp + amount;
      const updated = { ...prev, cultivationExp: newExp };
      localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
      if (currentUserId) {
        saveUserLocalCache(currentUserId, { profile: updated });
      } else if (prev.username) {
        saveAccountToStore(prev.username, updated);
      }
      syncUpdatesToDb({ cultivationExp: newExp });
      return updated;
    });
    showToast(`+${amount} Tu Vi EXP! ${reason || ''}`);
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
          showToast(`Cần tối thiểu ${EXP_COST.toLocaleString()} Tu Vi EXP để chuyển đổi Hệ Thống! (Hiện có: ${userProfile.cultivationExp.toLocaleString()} EXP)`);
          success = false;
          return;
        }

        setUserProfile((prev) => {
          const newExp = prev.cultivationExp - EXP_COST;
          const updated = {
            ...prev,
            selectedSystemId: systemId,
            cultivationExp: newExp,
            systemSwitchCount: (prev.systemSwitchCount || 0) + 1,
          };
          localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
          if (currentUserId) {
            saveUserLocalCache(currentUserId, { profile: updated });
          } else if (prev.username) {
            saveAccountToStore(prev.username, updated);
          }
          syncUpdatesToDb({
            selectedSystemId: systemId,
            cultivationExp: newExp,
            systemSwitchCount: (prev.systemSwitchCount || 0) + 1,
          });
          return updated;
        });
        showToast(`Đã chuyển đổi sang hệ thống mới (-1.000 Tu Vi EXP)!`);
        success = true;
      } else {
        // Lần đầu miễn phí
        setUserProfile((prev) => {
          const updated = {
            ...prev,
            selectedSystemId: systemId,
            systemSwitchCount: 1,
          };
          localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
          if (currentUserId) {
            saveUserLocalCache(currentUserId, { profile: updated });
          } else if (prev.username) {
            saveAccountToStore(prev.username, updated);
          }
          syncUpdatesToDb({
            selectedSystemId: systemId,
            systemSwitchCount: 1,
          });
          return updated;
        });
        showToast('Gia nhập hệ thống tu luyện thành công (Miễn phí lần đầu)!');
        success = true;
      }
    }, 'Vui lòng đăng nhập để đổi hệ thống tu luyện!');
    return success;
  };

  const setAvatar = (avatarUrl: string) => {
    requireAuth(() => {
      setUserProfile((prev) => {
        const updated = { ...prev, avatar: avatarUrl };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
        if (currentUserId) {
          saveUserLocalCache(currentUserId, { profile: updated });
        } else if (prev.username) {
          saveAccountToStore(prev.username, updated);
        }
        syncUpdatesToDb({ avatar: avatarUrl });
        return updated;
      });
      showToast('Đã cập nhật ảnh đại diện mới thành công!');
    }, 'Vui lòng đăng nhập để đổi ảnh đại diện!');
  };

  const setAvatarFrame = (frameId: string) => {
    requireAuth(() => {
      const frame = getAvatarFrame(frameId);
      if (userProfile.cultivationExp < frame.requiredExp) {
        showToast(`Cần đạt tối thiểu ${frame.requiredExp.toLocaleString()} EXP để mở khóa "${frame.name}"!`);
        return;
      }
      setUserProfile((prev) => {
        const updated = { ...prev, avatarFrameId: frameId };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
        if (currentUserId) {
          saveUserLocalCache(currentUserId, { profile: updated });
        } else if (prev.username) {
          saveAccountToStore(prev.username, updated);
        }
        syncUpdatesToDb({ avatarFrameId: frameId });
        return updated;
      });
      showToast(`Đã trang bị "${frame.name}" thành công!`);
    }, 'Vui lòng đăng nhập để đổi khung avatar!');
  };

  const checkInToday = () => {
    requireAuth(() => {
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
      if (userProfile.dailyCheckinDate === today) {
        showToast('Hôm nay bạn đã điểm danh rồi! Hãy quay lại vào ngày mai nhé.');
        return;
      }

      const updatedExp = (userProfile.cultivationExp || 0) + 50;
      const updatedConsecutive = (userProfile.consecutiveCheckinDays || 0) + 1;

      setUserProfile((prev) => {
        const updated = {
          ...prev,
          dailyCheckinDate: today,
          consecutiveCheckinDays: updatedConsecutive,
          cultivationExp: updatedExp,
        };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
        if (currentUserId) {
          saveUserLocalCache(currentUserId, { profile: updated });
        } else if (prev.username) {
          saveAccountToStore(prev.username, updated);
        }
        syncUpdatesToDb({
          dailyCheckinDate: today,
          consecutiveCheckinDays: updatedConsecutive,
          cultivationExp: updatedExp,
        });
        return updated;
      });
      showToast('Điểm danh thành công! Nhận +50 Tu Vi EXP');
    }, 'Vui lòng đăng nhập để điểm danh nhận +50 EXP!');
  };

  const toggleWatchlist = (movieId: string) => {
    setWatchlist((prev) => {
      const exists = prev.includes(movieId);
      const updated = exists ? prev.filter((id) => id !== movieId) : [...prev, movieId];
      if (currentUserId) {
        saveUserLocalCache(currentUserId, { watchlist: updated });
      }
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

  const markEpisodeWatched = useCallback((movieSlug: string, episodeNumber: number) => {
    if (!movieSlug || !episodeNumber) return;
    setWatchedEpisodes((prev) => {
      const currentList = prev[movieSlug] || [];
      if (currentList.includes(episodeNumber)) return prev;
      const nextList = [...currentList, episodeNumber];
      const updated = { ...prev, [movieSlug]: nextList };
      try {
        if (currentUserId) {
          saveUserLocalCache(currentUserId, { watchedEpisodes: updated });
        }
      } catch {}
      return updated;
    });
  }, [currentUserId]);

  const saveWatchProgress = useCallback((item: WatchHistoryItem) => {
    if (item.movieSlug && item.episodeNumber) {
      markEpisodeWatched(item.movieSlug, item.episodeNumber);
    }
    setWatchHistory((prev) => {
      const now = new Date().toISOString();
      const updatedItem = { ...item, lastWatchedAt: now };
      // 1 phim chỉ giữ 1 card duy nhất (tập mới nhất vừa xem)
      const filtered = prev.filter((h) => h.movieSlug !== updatedItem.movieSlug);
      // TỐI ĐA 15 PHIM GẦN NHẤT, CÁC PHIM CŨ HƠN TỰ ĐỘNG BỊ XÓA
      const updated = [updatedItem, ...filtered].slice(0, 15);
      if (currentUserId) {
        saveUserLocalCache(currentUserId, { watchHistory: updated });
      }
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
  }, [currentUserId, markEpisodeWatched]);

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
      if (currentUserId) {
        saveUserLocalCache(currentUserId, { watchHistory: updated });
      }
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
      if (currentUserId) {
        saveUserLocalCache(currentUserId, { watchHistory: updated });
      }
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
    if (currentUserId) {
      saveUserLocalCache(currentUserId, { watchHistory: [] });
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
      localStorage.setItem('filmove_comments', JSON.stringify(updated));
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
            localStorage.setItem('filmove_comments', JSON.stringify({ ...prev, [key]: replaced }));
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
        // Đọc danh sách comment ID mà user đã like
        let likedIds = new Set<string>();
        try {
          const raw = currentUserId ? localStorage.getItem(`filmove_liked_comment_ids_${currentUserId}`) : null;
          if (raw) likedIds = new Set(JSON.parse(raw));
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
          localStorage.setItem('filmove_comments', JSON.stringify({ ...prev, [key]: finalComments }));
          return { ...prev, [key]: finalComments };
        });
      }
    } catch (e) {
      console.warn('Lỗi tải bình luận tập từ DB:', e);
    }
  }, [currentUserId]);

  const likeComment = (movieSlug: string, episodeNumber: number, commentId: string) => {
    requireAuth(() => {
      const key = `${movieSlug}-${episodeNumber}`;
      setComments((prev) => {
        const list = prev[key] || [];
        let targetLikes = 0;
        let isNowLiked = false;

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

        // Cập nhật comment ID đã like vào localStorage
        try {
          const raw = currentUserId ? localStorage.getItem(`filmove_liked_comment_ids_${currentUserId}`) : null;
          const likedSet = new Set<string>(raw ? JSON.parse(raw) : []);
          if (isNowLiked) {
            likedSet.add(commentId);
          } else {
            likedSet.delete(commentId);
          }
          if (currentUserId) {
            localStorage.setItem(`filmove_liked_comment_ids_${currentUserId}`, JSON.stringify(Array.from(likedSet)));
          }
        } catch {}

        // Ghi số like lên Supabase DB
        if (commentId && !commentId.startsWith('local-')) {
          likeCommentInDb(commentId, targetLikes).catch(() => {});
        }

        const updated = { ...prev, [key]: updatedList };
        localStorage.setItem('filmove_comments', JSON.stringify(updated));
        return updated;
      });
    }, 'Vui lòng đăng nhập để thích bình luận!');
  };

  return (
    <UserContext.Provider
      value={{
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
