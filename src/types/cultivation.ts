export type CultivationRealmTier = {
  name: string;
  minExp: number;
  maxExp: number;
  badgeColor: string;
  glowColor: string;
  description: string;
};

export type CultivationSystem = {
  id: string;
  name: string;
  category: 'hh3d' | 'anime';
  icon: string;
  tagline: string;
  color: string;
  tiers: CultivationRealmTier[];
};

export type AvatarFrame = {
  id: string;
  name: string;
  requiredExp: number;
  borderColor: string;
  glowColor: string;
  description: string;
  category?: 'legendary' | 'epic' | 'rare' | 'special' | 'default';
  svgArt?: string;
  iconNumber?: number;
};

export type UserProfile = {
  id?: string;
  userId?: string;
  email?: string;
  username: string;
  nickname: string;
  avatar: string;
  avatarFrameId: string;
  cultivationExp: number;
  selectedSystemId: string;
  dailyCheckinDate: string | null;
  consecutiveCheckinDays: number;
  systemSwitchCount?: number;
  role?: 'admin' | 'user';
  createdAt?: string;
  lastActive?: string;
};

export interface UserActivityLog {
  id: string;
  type: 'LOGIN' | 'LOGOUT' | 'REGISTER' | 'WATCH_MOVIE' | 'CHECK_IN' | 'BOOKMARK' | 'VISIT' | 'PAGE_VIEW';
  userId?: string;
  username: string;
  email?: string;
  userAvatar?: string;
  movieTitle?: string;
  movieSlug?: string;
  episodeNumber?: number;
  details?: string;
  timestamp: number;
  device?: string;
}

export type CommentItem = {
  id: string;
  username: string;
  avatar: string;
  avatarFrameId?: string;
  cultivationExp: number;
  systemId: string;
  realmName: string;
  badgeColor: string;
  content: string;
  timestamp: number;
  likes: number;
  isLiked?: boolean;
};
