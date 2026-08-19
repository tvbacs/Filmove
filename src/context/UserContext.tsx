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
  fetchCommentsFromDb 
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

function getAccountsStore(): Record<string, SavedAccountData> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem('filmove_accounts_db');
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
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
    if (
      acc.profile?.username?.toLowerCase().trim() === key ||
      acc.profile?.nickname?.toLowerCase().trim() === key ||
      k.toLowerCase().trim() === key
    ) {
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
    const current = store[key] || getAccountFromStore(usernameOrEmailOrId) || {
      profile,
      watchHistory: [],
      watchlist: [],
    };

    // Đảm bảo không ghi đè khung hợp lệ thành 'none' hoặc 'default'
    const newFrame = (profile.avatarFrameId && profile.avatarFrameId !== 'none' && profile.avatarFrameId !== 'default') 
      ? profile.avatarFrameId 
      : (current.profile?.avatarFrameId && current.profile.avatarFrameId !== 'none' && current.profile.avatarFrameId !== 'default')
        ? current.profile.avatarFrameId
        : profile.avatarFrameId || 'none';

    // Đảm bảo không ghi đè ngày điểm danh hôm nay thành null
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
    const newCheckin = (profile.dailyCheckinDate === today || current.profile?.dailyCheckinDate === today)
      ? today
      : (profile.dailyCheckinDate || current.profile?.dailyCheckinDate || null);

    const mergedProfile: UserProfile = {
      ...current.profile,
      ...profile,
      avatarFrameId: newFrame,
      dailyCheckinDate: newCheckin,
      cultivationExp: Math.max(current.profile?.cultivationExp || 0, profile.cultivationExp || 0),
      consecutiveCheckinDays: Math.max(current.profile?.consecutiveCheckinDays || 0, profile.consecutiveCheckinDays || 0),
    };

    const updatedData: SavedAccountData = {
      profile: mergedProfile,
      watchHistory: history !== undefined ? history : (current.watchHistory || []),
      watchlist: wl !== undefined ? wl : (current.watchlist || []),
    };

    store[key] = updatedData;
    if (profile.username) {
      store[profile.username.toLowerCase().trim()] = updatedData;
    }
    if (profile.nickname) {
      store[profile.nickname.toLowerCase().trim()] = updatedData;
    }
    localStorage.setItem('filmove_accounts_db', JSON.stringify(store));

    // Lưu các khóa độc lập tối cao (vĩnh viễn không phụ thuộc DB hay login/logout)
    if (newFrame && newFrame !== 'none') {
      localStorage.setItem('filmove_saved_frame_id', newFrame);
    }
    if (mergedProfile.cultivationExp > 0) {
      localStorage.setItem('filmove_saved_exp', String(mergedProfile.cultivationExp));
    }
    if (newCheckin) {
      localStorage.setItem('filmove_daily_checkin_date', newCheckin);
    }
    if (mergedProfile.selectedSystemId) {
      localStorage.setItem('filmove_saved_system_id', mergedProfile.selectedSystemId);
    }
    if (mergedProfile.avatar) {
      localStorage.setItem('filmove_saved_avatar', mergedProfile.avatar);
    }
  } catch (e) {
    console.error('Error saving account to store:', e);
  }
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

      // 1. Luôn tải Lịch Sử Xem (Watch History) từ localStorage, tự động gộp trùng và giới hạn 15 phim
      const savedHistory = localStorage.getItem('filmove_watch_history');
      if (savedHistory) {
        try {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const sanitized = sanitizeAndLimitWatchHistory(parsed);
            setWatchHistory(sanitized);
            localStorage.setItem('filmove_watch_history', JSON.stringify(sanitized));
          }
        } catch (e) {
          console.error('Error loading watch history:', e);
        }
      }

      // 2. Luôn tải Danh sách yêu thích (Watchlist) từ localStorage
      const savedWatchlist = localStorage.getItem('filmove_watchlist');
      if (savedWatchlist) {
        try {
          setWatchlist(JSON.parse(savedWatchlist));
        } catch (e) {
          console.error('Error loading watchlist:', e);
        }
      }

      // 3. Kiểm tra trạng thái tài khoản đăng nhập
      if (savedAuth === 'true' && savedUser) {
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
            // Merge checkin date từ localStorage key riêng (để chống reset khi reload)
            const savedCheckinKey = localStorage.getItem('filmove_daily_checkin_date');
            if (savedCheckinKey && !parsed.dailyCheckinDate) {
              parsed.dailyCheckinDate = savedCheckinKey;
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

        const storedAccount = getAccountFromStore(user.email) || getAccountFromStore(user.id) || getAccountFromStore(emailName) || getAccountFromStore(rawDefaultName);
        const savedUserStr = typeof window !== 'undefined' ? localStorage.getItem('filmove_user_profile') : null;
        let localProfile: UserProfile | null = null;
        if (savedUserStr) {
          try {
            const parsed = JSON.parse(savedUserStr);
            if (parsed && parsed.username && parsed.username !== 'filmove_user') {
              localProfile = parsed;
            }
          } catch (e) {
            console.error(e);
          }
        }

        // Lấy các khóa độc lập vĩnh viễn đã lưu trên máy
        const savedFrameId = typeof window !== 'undefined' ? localStorage.getItem('filmove_saved_frame_id') : null;
        const savedExp = typeof window !== 'undefined' ? Number(localStorage.getItem('filmove_saved_exp') || 0) : 0;
        const savedCheckinKey = typeof window !== 'undefined' ? localStorage.getItem('filmove_daily_checkin_date') : null;
        const savedSystemId = typeof window !== 'undefined' ? localStorage.getItem('filmove_saved_system_id') : null;
        const savedAvatar = typeof window !== 'undefined' ? localStorage.getItem('filmove_saved_avatar') : null;

        // Điểm Tu Vi EXP: Lấy điểm cao nhất giữa Cloud DB và Local
        const mergedExp = Math.max(
          dbProfile?.cultivationExp || 0,
          storedAccount?.profile?.cultivationExp || 0,
          localProfile?.cultivationExp || 0,
          savedExp,
          100
        );

        // Lọc bỏ các tên mặc định cũ (Vô Danh, Tân_Đạo_Hữu...)
        const cleanName = (val?: string) => {
          if (!val) return '';
          const t = val.replace(/^Đạo Hữu\s*/i, '').trim();
          if (['Tân_Đạo_Hữu', 'Đạo Hữu Vô Danh', 'Vô Danh', 'Tân Tiến Đạo Hữu', 'Người Dùng'].includes(t)) {
            return '';
          }
          return t;
        };

        const resolvedUsername = cleanName(dbProfile?.username) || 
                                 cleanName(user.user_metadata?.user_name) || 
                                 cleanName(user.user_metadata?.username) || 
                                 cleanName(storedAccount?.profile?.username) || 
                                 cleanName(localProfile?.username) || 
                                 emailName || 
                                 rawDefaultName;

        const resolvedNickname = cleanName(dbProfile?.nickname) || 
                                 cleanName(user.user_metadata?.full_name) || 
                                 cleanName(user.user_metadata?.name) || 
                                 cleanName(storedAccount?.profile?.nickname) || 
                                 resolvedUsername;

        // Ngày điểm danh: Ưu tiên ngày hôm nay nếu đã điểm danh ở bất kỳ nguồn nào
        const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
        const mergedCheckinDate = (dbProfile?.dailyCheckinDate === todayStr || savedCheckinKey === todayStr || storedAccount?.profile?.dailyCheckinDate === todayStr || localProfile?.dailyCheckinDate === todayStr)
          ? todayStr
          : (dbProfile?.dailyCheckinDate || savedCheckinKey || storedAccount?.profile?.dailyCheckinDate || localProfile?.dailyCheckinDate || null);

        const mergedConsecutive = Math.max(
          dbProfile?.consecutiveCheckinDays || 0,
          storedAccount?.profile?.consecutiveCheckinDays || 0,
          localProfile?.consecutiveCheckinDays || 0,
          typeof window !== 'undefined' ? Number(localStorage.getItem('filmove_checkin_consecutive') || 0) : 0
        );

        // Khung Avatar: Ưu tiên khung từ Cloud DB (đã trang bị trên PC/thiết bị trước)
        const getValidFrame = (fId?: string) => (fId && fId !== 'none' && fId !== 'default' ? fId : '');
        const resolvedFrameId = getValidFrame(dbProfile?.avatarFrameId) || 
                                (savedFrameId && savedFrameId !== 'none' && savedFrameId !== 'default' ? savedFrameId : '') || 
                                getValidFrame(storedAccount?.profile?.avatarFrameId) || 
                                getValidFrame(localProfile?.avatarFrameId) || 
                                'none';

        // Hệ Thống Tu Luyện: ưu tiên DB, rồi localStorage riêng, rồi local profile, cuối mới fallback default
        const resolvedSystemId = (dbProfile?.selectedSystemId && dbProfile.selectedSystemId !== '') 
                                 ? dbProfile.selectedSystemId
                                 : savedSystemId
                                 || storedAccount?.profile?.selectedSystemId 
                                 || localProfile?.selectedSystemId 
                                 || 'dau-pha';

        // Số lần chuyển hệ: lấy max giữa các nguồn
        const resolvedSwitchCount = Math.max(
          dbProfile?.systemSwitchCount || 0,
          storedAccount?.profile?.systemSwitchCount || 0,
          localProfile?.systemSwitchCount || 0,
        );

        const resolvedAvatar = dbProfile?.avatar || 
                               user.user_metadata?.avatar_url || 
                               user.user_metadata?.picture || 
                               storedAccount?.profile?.avatar || 
                               localProfile?.avatar || 
                               savedAvatar || 
                               '';

        const profile: UserProfile = {
          username: resolvedUsername,
          nickname: resolvedNickname,
          avatar: resolvedAvatar,
          avatarFrameId: resolvedFrameId,
          cultivationExp: mergedExp,
          selectedSystemId: resolvedSystemId,
          dailyCheckinDate: mergedCheckinDate,
          consecutiveCheckinDays: mergedConsecutive,
          systemSwitchCount: resolvedSwitchCount,
        };

        // Chỉ ghi lên DB những fields mà local có giá trị tốt hơn DB
        // KHÔNG ghi selectedSystemId nếu DB đã có giá trị hợp lệ (tránh overwrite từ thiết bị khác)
        const dbUpdates: Partial<UserProfile> = {};
        if (resolvedUsername && resolvedUsername !== (dbProfile?.username || '')) dbUpdates.username = resolvedUsername;
        if (resolvedNickname && resolvedNickname !== (dbProfile?.nickname || '')) dbUpdates.nickname = resolvedNickname;
        if (resolvedAvatar && resolvedAvatar !== (dbProfile?.avatar || '')) dbUpdates.avatar = resolvedAvatar;
        if (resolvedFrameId !== 'none' && resolvedFrameId !== (dbProfile?.avatarFrameId || 'none')) dbUpdates.avatarFrameId = resolvedFrameId;
        if (mergedExp > (dbProfile?.cultivationExp || 0)) dbUpdates.cultivationExp = mergedExp;
        // Chỉ ghi selectedSystemId nếu DB chưa có hoặc rỗng (tức là lần đầu login)
        if (!dbProfile?.selectedSystemId || dbProfile.selectedSystemId === '') dbUpdates.selectedSystemId = resolvedSystemId;
        if (mergedCheckinDate && mergedCheckinDate !== (dbProfile?.dailyCheckinDate || '')) dbUpdates.dailyCheckinDate = mergedCheckinDate;
        if (mergedConsecutive > (dbProfile?.consecutiveCheckinDays || 0)) dbUpdates.consecutiveCheckinDays = mergedConsecutive;
        if (resolvedSwitchCount > (dbProfile?.systemSwitchCount || 0)) dbUpdates.systemSwitchCount = resolvedSwitchCount;

        if (Object.keys(dbUpdates).length > 0) {
          updateUserProfileInDb(user.id, dbUpdates).catch(() => {});
        }

        setUserProfile(profile);
        localStorage.setItem('filmove_user_profile', JSON.stringify(profile));
        if (mergedCheckinDate) {
          localStorage.setItem('filmove_daily_checkin_date', mergedCheckinDate);
        }
        if (resolvedFrameId && resolvedFrameId !== 'none') {
          localStorage.setItem('filmove_saved_frame_id', resolvedFrameId);
        }
        localStorage.setItem('filmove_saved_exp', String(mergedExp));
        localStorage.setItem('filmove_saved_system_id', resolvedSystemId);
        saveAccountToStore(user.email || user.id || profile.username, profile);

        // 2. Đồng bộ Thư Viện Phim Đã Lưu (Watchlist) giữa DB và Local
        let currentLocalWl: string[] = [];
        try {
          const raw = localStorage.getItem('filmove_watchlist');
          if (raw) currentLocalWl = JSON.parse(raw);
        } catch {}

        const mergedWl = Array.from(new Set([...(dbWl || []), ...(currentLocalWl || [])]));
        setWatchlist(mergedWl);
        localStorage.setItem('filmove_watchlist', JSON.stringify(mergedWl));

        // Đẩy các phim đã lưu từ local lên DB nếu chưa có trên Cloud
        if (dbWl) {
          const missingInDb = (currentLocalWl || []).filter((id) => !dbWl.includes(id));
          missingInDb.forEach((mId) => {
            toggleWatchlistInDb(user.id, mId, true).catch(() => {});
          });
        }

        // 3. Đồng bộ Lịch Sử Xem (Watch History) giữa DB và Local
        let currentLocalHist: WatchHistoryItem[] = [];
        try {
          const rawH = localStorage.getItem('filmove_watch_history');
          if (rawH) currentLocalHist = JSON.parse(rawH);
        } catch {}

        const historyMap = new Map<string, WatchHistoryItem>();
        (dbHist || []).forEach((h) => {
          if (h.movieSlug) historyMap.set(h.movieSlug, h);
        });
        (currentLocalHist || []).forEach((h) => {
          if (h.movieSlug) {
            const existing = historyMap.get(h.movieSlug);
            if (!existing || new Date(h.lastWatchedAt || 0) > new Date(existing.lastWatchedAt || 0)) {
              historyMap.set(h.movieSlug, h);
              saveWatchHistoryToDb(user.id, h).catch(() => {});
            }
          }
        });
        const sanitizedHistory = sanitizeAndLimitWatchHistory(Array.from(historyMap.values()));
        setWatchHistory(sanitizedHistory);
        localStorage.setItem('filmove_watch_history', JSON.stringify(sanitizedHistory));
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
                          username: newRow.username || prev.username,
                          nickname: newRow.nickname || prev.nickname,
                          avatar: newRow.avatar || prev.avatar,
                          avatarFrameId: newRow.avatar_frame_id || prev.avatarFrameId,
                          cultivationExp: Math.max(prev.cultivationExp, newRow.cultivation_exp || 0),
                          selectedSystemId: newRow.selected_system_id || prev.selectedSystemId,
                          dailyCheckinDate: newRow.daily_checkin_date || prev.dailyCheckinDate,
                          consecutiveCheckinDays: Math.max(prev.consecutiveCheckinDays, newRow.consecutive_checkin_days || 0),
                        };
                        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
                        localStorage.setItem('filmove_saved_exp', String(updated.cultivationExp));
                        if (updated.avatarFrameId && updated.avatarFrameId !== 'none') {
                          localStorage.setItem('filmove_saved_frame_id', updated.avatarFrameId);
                        }
                        return updated;
                      });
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

  // Đăng nhập bằng Email & Password qua Supabase
  const loginWithEmail = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: pass,
        });
        if (error) {
          return { success: false, error: error.message };
        }
        if (data.user) {
          setIsLoggedIn(true);
          setCurrentUserId(data.user.id);
          localStorage.setItem('filmove_is_logged_in', 'true');
          // NOTE: syncSessionUser sẽ được onAuthStateChange gọi tự động sau đây,
          // nên KHÔNG cần set profile thủ công ở đây để tránh race condition.
          // Chỉ cần lưu checkin key để syncSessionUser tái sử dụng.
          const hist = await fetchWatchHistoryFromDb(data.user.id);
          setWatchHistory(hist || []);
          localStorage.setItem('filmove_watch_history', JSON.stringify(hist || []));
          const displayName = data.user.user_metadata?.user_name || data.user.user_metadata?.username || data.user.email?.split('@')[0] || 'bạn';
          showToast(`Đăng nhập thành công! Chào mừng trở lại, ${displayName}!`);
          return { success: true };
        }
      } catch (err: any) {
        return { success: false, error: err.message || 'Lỗi đăng nhập' };
      }
    }

    // Local fallback - dùng phần trước @ của email
    loginUser(email.split('@')[0] || email);
    return { success: true };
  };

  // Đăng ký bằng Email & Password qua Supabase
  const registerWithEmail = async (email: string, pass: string, username: string): Promise<{ success: boolean; error?: string }> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: pass,
          options: {
            data: {
              username: username.trim() || email.split('@')[0],
              nickname: username.trim() || email.split('@')[0],
            },
          },
        });
        if (error) {
          return { success: false, error: error.message };
        }
        if (data.user) {
          setIsLoggedIn(true);
          setCurrentUserId(data.user.id);
          localStorage.setItem('filmove_is_logged_in', 'true');
          registerUser(username.trim() || email.split('@')[0]);
          return { success: true };
        }
      } catch (err: any) {
        return { success: false, error: err.message || 'Lỗi đăng ký' };
      }
    }

    // Local fallback
    registerUser(username.trim() || email.split('@')[0]);
    return { success: true };
  };

  // Đăng nhập bằng Google 1-Click OAuth
  const loginWithGoogle = async (): Promise<void> => {
    if (supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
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
    // Lưu các key độc lập trước khi đăng xuất để giữ lại cho lần đăng nhập sau
    if (userProfile.avatarFrameId && userProfile.avatarFrameId !== 'none') {
      localStorage.setItem('filmove_saved_frame_id', userProfile.avatarFrameId);
    }
    if (userProfile.dailyCheckinDate) {
      localStorage.setItem('filmove_daily_checkin_date', userProfile.dailyCheckinDate);
    }
    if (userProfile.cultivationExp > 0) {
      localStorage.setItem('filmove_saved_exp', String(userProfile.cultivationExp));
    }
    if (userProfile.selectedSystemId) {
      localStorage.setItem('filmove_saved_system_id', userProfile.selectedSystemId);
    }

    setIsLoggedIn(false);
    setCurrentUserId(null);
    setUserProfile(DEFAULT_USER);
    // Không xóa filmove_accounts_db và các khóa độc lập để bảo toàn khung avatar và điểm danh khi đăng nhập lại
    try {
      localStorage.removeItem('filmove_is_logged_in');
      localStorage.removeItem('filmove_user_profile');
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
      localStorage.setItem('filmove_saved_username', trimmed);
      saveAccountToStore(trimmed, updated);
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
      localStorage.setItem('filmove_saved_exp', String(newExp));
      if (prev.username) {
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
          localStorage.setItem('filmove_saved_system_id', systemId);
          localStorage.setItem('filmove_saved_exp', String(newExp));
          if (prev.username) {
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
          localStorage.setItem('filmove_saved_system_id', systemId);
          if (prev.username) {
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
        localStorage.setItem('filmove_saved_avatar', avatarUrl);
        if (prev.username) {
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
      localStorage.setItem('filmove_saved_frame_id', frameId);
      setUserProfile((prev) => {
        const updated = { ...prev, avatarFrameId: frameId };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
        if (prev.username) {
          saveAccountToStore(prev.username, updated);
        }
        if (prev.nickname) {
          saveAccountToStore(prev.nickname, updated);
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
      const savedCheckinKey = typeof window !== 'undefined' ? localStorage.getItem('filmove_daily_checkin_date') : null;
      if (userProfile.dailyCheckinDate === today || savedCheckinKey === today) {
        showToast('Hôm nay bạn đã điểm danh rồi! Hãy quay lại vào ngày mai nhé.');
        return;
      }

      const updatedExp = (userProfile.cultivationExp || 0) + 50;
      const updatedConsecutive = (userProfile.consecutiveCheckinDays || 0) + 1;

      localStorage.setItem('filmove_daily_checkin_date', today);
      localStorage.setItem('filmove_checkin_consecutive', String(updatedConsecutive));
      localStorage.setItem('filmove_saved_exp', String(updatedExp));

      setUserProfile((prev) => {
        const updated = {
          ...prev,
          dailyCheckinDate: today,
          consecutiveCheckinDays: updatedConsecutive,
          cultivationExp: updatedExp,
        };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
        if (prev.username) {
          saveAccountToStore(prev.username, updated);
        }
        if (prev.nickname) {
          saveAccountToStore(prev.nickname, updated);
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
      localStorage.setItem('filmove_watchlist', JSON.stringify(updated));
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

  const saveWatchProgress = useCallback((item: WatchHistoryItem) => {
    setWatchHistory((prev) => {
      const now = new Date().toISOString();
      const updatedItem = { ...item, lastWatchedAt: now };
      // 1 phim chỉ giữ 1 card duy nhất (tập mới nhất vừa xem)
      const filtered = prev.filter((h) => h.movieSlug !== updatedItem.movieSlug);
      // TỐI ĐA 15 PHIM GẦN NHẤT, CÁC PHIM CŨ HƠN TỰ ĐỘNG BỊ XÓA
      const updated = [updatedItem, ...filtered].slice(0, 15);
      localStorage.setItem('filmove_watch_history', JSON.stringify(updated));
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
  }, [currentUserId]);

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
      localStorage.setItem('filmove_watch_history', JSON.stringify(updated));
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
      localStorage.setItem('filmove_watch_history', JSON.stringify(updated));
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
    localStorage.removeItem('filmove_watch_history');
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

    const newComment: CommentItem = {
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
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
      );
    }

    addCultivationExp(15, 'Bình luận trao đổi đạo pháp (+15 EXP)');
    return true;
  };

  const loadCommentsForEpisode = useCallback(async (movieSlug: string, episodeNumber: number) => {
    const key = `${movieSlug}-${episodeNumber}`;
    try {
      const dbComments = await fetchCommentsFromDb(movieSlug, episodeNumber);
      if (dbComments && dbComments.length > 0) {
        setComments((prev) => {
          const localList = prev[key] || [];
          // Merge không trùng ID
          const merged = [...dbComments];
          localList.forEach((lc) => {
            if (!merged.some((mc) => mc.id === lc.id)) {
              merged.push(lc);
            }
          });
          return { ...prev, [key]: merged };
        });
      }
    } catch (e) {
      console.warn('Lỗi tải bình luận tập từ DB:', e);
    }
  }, []);

  const likeComment = (movieSlug: string, episodeNumber: number, commentId: string) => {
    requireAuth(() => {
      const key = `${movieSlug}-${episodeNumber}`;
      setComments((prev) => {
        const list = prev[key] || [];
        const updatedList = list.map((c) => {
          if (c.id === commentId) {
            const isLiked = !c.isLiked;
            return {
              ...c,
              isLiked,
              likes: isLiked ? c.likes + 1 : Math.max(0, c.likes - 1),
            };
          }
          return c;
        });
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
