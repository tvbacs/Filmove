export type MovieCategory = 'all' | 'hh3d' | 'anime';

export type EpisodeSource = {
  serverId: string;
  serverName: string;
  type: 'hls' | 'mp4' | 'embed';
  quality: '4K' | '1080p' | '720p' | 'Auto';
  streamUrl: string;
  isVip?: boolean;
  audioMode?: 'vietsub' | 'thuyet-minh' | 'long-tieng';
};

export type Episode = {
  id?: string;
  episodeNumber: number;
  title: string;
  slug?: string;
  videoUrl?: string;
  durationSeconds: number;
  thumbnailUrl?: string;
  sources: EpisodeSource[];
  skipIntroSeconds?: number;
  skipOutroSeconds?: number;
  hasThuyetMinh?: boolean;
  hasVietsub?: boolean;
  hasLongTieng?: boolean;
};

export type MovieSeasonPart = {
  id: string;
  name: string; // e.g. "Phần 1", "Phần OVA", "Phần 2 - Part 1", "Phần Movie", "Phần 3", "Phần 4"
  slug: string;
  releaseYear?: number;
  currentEpisode?: number;
  totalEpisodes?: number;
  isCurrent?: boolean;
};

export type Movie = {
  id: string;
  title: string;
  originalTitle: string;
  slug: string;
  category: 'hh3d' | 'anime';
  genres: string[];
  type?: 'series' | 'single';
  totalEpisodes: number;
  currentEpisode: number;
  status: 'ongoing' | 'completed';
  hasThuyetMinh?: boolean;
  hasVietsub?: boolean;
  hasLongTieng?: boolean;
  releaseSchedule?: {
    dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0: Chủ Nhật, 1: Thứ 2, ..., 6: Thứ 7
    time: string; // e.g. "10:00"
    dayName: string; // e.g. "Thứ Bảy"
  };
  posterUrl: string;
  backdropUrl: string;
  trailerUrl?: string;
  overview: string;
  description?: string;
  rating: number;
  ratingCount: number;
  views: number;
  releaseYear: number;
  studio?: string;
  director?: string;
  durationPerEp?: string;
  isHot?: boolean;
  country?: string;
  isSpotlight?: boolean;
  badgeLabel?: string;
  updatedAt?: string;
  seasons?: MovieSeasonPart[];
  episodes: Episode[];
};

export type UpcomingMovie = {
  id: string;
  title: string;
  originalTitle: string;
  slug: string;
  category: 'hh3d' | 'anime';
  genres: string[];
  posterUrl: string;
  backdropUrl: string;
  trailerVideoUrl: string; // HLS / MP4 test video for smooth player
  youtubeTrailerId?: string;
  expectedRelease: string; // e.g. "Tháng 10/2026", "Quý 1/2026"
  releaseDateText?: string; // e.g. "04-10-2026", "10-2026", "2026", "20XX"
  rating?: number;
  views?: number;
  countdownDate?: string;
  studio: string;
  overview: string;
  hypeCount?: number; // Số người hóng
};

export type WatchHistoryItem = {
  movieId: string;
  movieSlug: string;
  movieTitle: string;
  posterUrl: string;
  episodeNumber: number;
  currentTimeSeconds: number;
  durationSeconds: number;
  skipOutroSeconds?: number;
  lastWatchedAt: string;
};
