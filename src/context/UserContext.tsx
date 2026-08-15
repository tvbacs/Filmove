'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, CommentItem } from '@/types/cultivation';
import { WatchHistoryItem } from '@/types/movie';
import { getUserRankInfo } from '@/data/cultivation';

interface UserContextType {
  isLoggedIn: boolean;
  userProfile: UserProfile;
  activeCategory: 'all' | 'hh3d' | 'anime';
  setActiveCategory: (cat: 'all' | 'hh3d' | 'anime') => void;
  addCultivationExp: (amount: number, reason?: string) => void;
  setCultivationSystem: (systemId: string) => void;
  setAvatar: (avatarUrl: string) => void;
  setAvatarFrame: (frameId: string) => void;
  checkInToday: () => void;
  watchlist: string[];
  toggleWatchlist: (movieId: string) => void;
  watchHistory: WatchHistoryItem[];
  saveWatchProgress: (item: WatchHistoryItem) => void;
  comments: Record<string, CommentItem[]>;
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
  logoutUser: () => void;
  removeHistoryItem: (movieSlug: string, episodeNumber?: number) => void;
  removeMultipleHistoryItems: (itemsToDelete: { movieSlug: string; episodeNumber: number }[]) => void;
  clearAllHistory: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_USER: UserProfile = {
  username: 'rudy52',
  nickname: 'Đạo Hữu Vô Danh',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  avatarFrameId: 'di-hoa',
  cultivationExp: 4850,
  selectedSystemId: 'dau-pha',
  dailyCheckinDate: null,
  consecutiveCheckinDays: 3,
};

const INITIAL_COMMENTS: Record<string, CommentItem[]> = {};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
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

  // Load user data from localStorage
  useEffect(() => {
    try {
      const savedAuth = localStorage.getItem('filmove_is_logged_in');
      if (savedAuth === 'true') {
        setIsLoggedIn(true);
      }

      const savedUser = localStorage.getItem('filmove_user_profile');
      if (savedUser) setUserProfile(JSON.parse(savedUser));

      const savedWatchlist = localStorage.getItem('filmove_watchlist');
      if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));

      const savedHistory = localStorage.getItem('filmove_watch_history');
      if (savedHistory) setWatchHistory(JSON.parse(savedHistory));

      const savedComments = localStorage.getItem('filmove_comments');
      if (savedComments) {
        setComments((prev) => ({ ...prev, ...JSON.parse(savedComments) }));
      }

      const savedCategory = localStorage.getItem('filmove_category') as 'all' | 'hh3d' | 'anime';
      if (savedCategory) setActiveCategory(savedCategory);
    } catch (e) {
      console.error('Error loading data from localStorage', e);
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

  const loginUser = (username: string) => {
    const updatedUser = {
      ...userProfile,
      username: username || 'rudy52',
    };
    setUserProfile(updatedUser);
    setIsLoggedIn(true);
    try {
      localStorage.setItem('filmove_is_logged_in', 'true');
      localStorage.setItem('filmove_user_profile', JSON.stringify(updatedUser));
    } catch (e) {
      console.error(e);
    }
    showToast(`Chào mừng Đạo Hữu "${updatedUser.username}" đã trở lại!`);
  };

  const registerUser = (username: string) => {
    const newUser: UserProfile = {
      username: username || 'Tân_Đạo_Hữu',
      nickname: 'Tân Tiến Đạo Hữu',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      avatarFrameId: 'luyen-khi',
      cultivationExp: 100, // Quà nhập môn +100 EXP
      selectedSystemId: 'pham-nhan',
      dailyCheckinDate: null,
      consecutiveCheckinDays: 1,
    };
    setUserProfile(newUser);
    setIsLoggedIn(true);
    try {
      localStorage.setItem('filmove_is_logged_in', 'true');
      localStorage.setItem('filmove_user_profile', JSON.stringify(newUser));
    } catch (e) {
      console.error(e);
    }
    showToast(`Gia nhập thành công! Nhận quà nhập môn +100 Tu Vi EXP!`);
  };

  const logoutUser = () => {
    setIsLoggedIn(false);
    try {
      localStorage.removeItem('filmove_is_logged_in');
    } catch (e) {
      console.error(e);
    }
    showToast('Đã đăng xuất tài khoản thành công.');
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
      return updated;
    });
    showToast(`+${amount} Tu Vi EXP! ${reason || ''}`);
  };

  const setCultivationSystem = (systemId: string) => {
    requireAuth(() => {
      setUserProfile((prev) => {
        const updated = { ...prev, selectedSystemId: systemId };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
        return updated;
      });
      showToast('Đã chuyển đổi con đường tu luyện thành công!');
    }, 'Vui lòng đăng nhập để đổi hệ thống tu luyện!');
  };

  const setAvatar = (avatarUrl: string) => {
    requireAuth(() => {
      setUserProfile((prev) => {
        const updated = { ...prev, avatar: avatarUrl };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
        return updated;
      });
      showToast('Đã cập nhật ảnh đại diện mới thành công!');
    }, 'Vui lòng đăng nhập để đổi ảnh đại diện!');
  };

  const setAvatarFrame = (frameId: string) => {
    requireAuth(() => {
      setUserProfile((prev) => {
        const updated = { ...prev, avatarFrameId: frameId };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
        return updated;
      });
      showToast('Đã cập nhật khung avatar thành công!');
    }, 'Vui lòng đăng nhập để đổi khung avatar!');
  };

  const checkInToday = () => {
    requireAuth(() => {
      const today = new Date().toISOString().split('T')[0];
      if (userProfile.dailyCheckinDate === today) {
        showToast('Đạo hữu đã điểm danh hôm nay rồi!');
        return;
      }

      setUserProfile((prev) => {
        const updated = {
          ...prev,
          dailyCheckinDate: today,
          consecutiveCheckinDays: prev.consecutiveCheckinDays + 1,
          cultivationExp: prev.cultivationExp + 50,
        };
        localStorage.setItem('filmove_user_profile', JSON.stringify(updated));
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
      showToast(exists ? 'Đã xóa khỏi thư viện phim' : 'Đã lưu vào thư viện phim');
      return updated;
    });
  };

  const saveWatchProgress = (item: WatchHistoryItem) => {
    setWatchHistory((prev) => {
      const filtered = prev.filter(
        (h) => !(h.movieSlug === item.movieSlug && h.episodeNumber === item.episodeNumber)
      );
      const updated = [item, ...filtered].slice(0, 30);
      localStorage.setItem('filmove_watch_history', JSON.stringify(updated));
      return updated;
    });
  };

  const removeHistoryItem = (movieSlug: string, episodeNumber?: number) => {
    setWatchHistory((prev) => {
      const updated = prev.filter((h) => {
        if (episodeNumber !== undefined) {
          return !(h.movieSlug === movieSlug && h.episodeNumber === episodeNumber);
        }
        return h.movieSlug !== movieSlug;
      });
      localStorage.setItem('filmove_watch_history', JSON.stringify(updated));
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
      return updated;
    });
    showToast(`Đã xóa ${itemsToDelete.length} phim được chọn khỏi lịch sử`);
  };

  const clearAllHistory = () => {
    setWatchHistory([]);
    localStorage.removeItem('filmove_watch_history');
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

    addCultivationExp(15, 'Bình luận trao đổi đạo pháp (+15 EXP)');
    return true;
  };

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
        logoutUser,
        toastMessage,
        showToast,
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
