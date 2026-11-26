'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import Hls from 'hls.js';
import { Episode, EpisodeSource, isSingleMovie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  RotateCcw, 
  RotateCw, 
  FastForward, 
  Moon, 
  Sun, 
  Zap,
  RectangleHorizontal,
  Settings,
  Check,
  Tv,
  Scan,
  PictureInPicture2,
  History,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface VideoPlayerProps {
  movieSlug?: string;
  movieTitle?: string;
  posterUrl?: string;
  backdropUrl?: string;
  episode?: Episode;
  sources?: EpisodeSource[];
  episodeTitle?: string;
  onNextEpisode?: () => void;
  hasNextEpisode?: boolean;
  isTheaterMode?: boolean;
  onToggleTheaterMode?: () => void;
  prevEpisode?: Episode;
  nextEpisode?: Episode;
  onSelectEpisode?: (episodeNumber: number) => void;
  autoPlay?: boolean;
}

const DEFAULT_SOURCES: EpisodeSource[] = [];

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  movieSlug = '',
  movieTitle = '',
  posterUrl = '',
  backdropUrl = '',
  episode,
  sources,
  episodeTitle,
  onNextEpisode,
  hasNextEpisode = false,
  isTheaterMode,
  onToggleTheaterMode,
  prevEpisode,
  nextEpisode,
  onSelectEpisode,
  autoPlay = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const { saveWatchProgress, addCultivationExp, showToast, watchHistory, triggerResumeToast, isLoggedIn } = useUser();

  // Nguồn phát thực tế của tập phim từ API
  const availableSources: EpisodeSource[] = (sources && sources.length > 0)
    ? sources
    : (episode?.sources && episode.sources.length > 0)
      ? episode.sources
      : episode?.videoUrl
        ? [
            {
              serverId: 'sv-main',
              serverName: 'Server VIP (Full HD)',
              type: 'hls',
              quality: '1080p',
              streamUrl: episode.videoUrl,
            },
          ]
        : [];

  const [selectedSource, setSelectedSource] = useState<EpisodeSource>(availableSources[0] || {
    serverId: 'sv-main',
    serverName: 'Server VIP (Full HD)',
    type: 'hls',
    quality: '1080p',
    streamUrl: episode?.videoUrl || '',
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStartedPlayback, setHasStartedPlayback] = useState(autoPlay || false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('filmove_global_volume');
        if (saved !== null) {
          const parsed = parseFloat(saved);
          if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) return parsed;
        }
      } catch {}
    }
    return 0.8;
  });
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('filmove_global_muted');
        if (saved !== null) return saved === 'true';
      } catch {}
    }
    return false;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLightsOff, setIsLightsOff] = useState(false);
  const [internalTheater, setInternalTheater] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [hasAwardedExp, setHasAwardedExp] = useState(false);

  // Anti-cheat & Random EXP Tracker Refs (Random 1 lần / 1 tập)
  const episodeKey = `${movieSlug}_ep_${episode?.episodeNumber || 1}`;
  const targetExpTimeRef = useRef<number | null>(null);
  const actualWatchedSecondsRef = useRef<number>(0);
  const lastWatchTickRef = useRef<number>(Date.now());
  const lastPlaybackPosRef = useRef<number>(0);

  const [qualities, setQualities] = useState<{ label: string; height: number; levelIndex: number }[]>([
    { label: 'Tự động (Auto)', height: 0, levelIndex: -1 },
  ]);
  const [selectedQualityIndex, setSelectedQualityIndex] = useState<number>(-1);
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);
  const settingsMenuRef = useRef<HTMLDivElement>(null);
  const [fitMode, setFitMode] = useState<'contain' | 'cover'>('contain');
  const [clickFeedback, setClickFeedback] = useState<{ type: 'play' | 'pause'; id: number } | null>(null);
  const [hoverTimelineTime, setHoverTimelineTime] = useState<number | null>(null);
  const [hoverTimelinePercent, setHoverTimelinePercent] = useState<number>(0);
  const [isTimelineHovered, setIsTimelineHovered] = useState<boolean>(false);

  // Luôn áp dụng âm lượng đã lưu vào thẻ video khi video element sẵn sàng hoặc volume thay đổi
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  // Lắng nghe thay đổi âm lượng giữa các tab / trang (cross-tab sync)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'filmove_global_volume' && e.newValue !== null) {
        const parsed = parseFloat(e.newValue);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          setVolume(parsed);
          if (videoRef.current) videoRef.current.volume = parsed;
        }
      }
      if (e.key === 'filmove_global_muted' && e.newValue !== null) {
        const parsedMuted = e.newValue === 'true';
        setIsMuted(parsedMuted);
        if (videoRef.current) videoRef.current.muted = parsedMuted;
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (clickFeedback) {
      const timer = setTimeout(() => {
        setClickFeedback(null);
      }, 550);
      return () => clearTimeout(timer);
    }
  }, [clickFeedback]);

  const handleQualityChange = (levelIndex: number, label: string) => {
    setSelectedQualityIndex(levelIndex);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
    }
    showToast(`Đã chọn độ phân giải: ${label}`);
    setIsSettingsMenuOpen(false);
  };



  const theaterActive = isTheaterMode ?? internalTheater;
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const toggleFitMode = () => {
    const next = fitMode === 'contain' ? 'cover' : 'contain';
    setFitMode(next);
    showToast(next === 'cover' ? 'Chế độ Tràn Viền (Lấp đầy viền đen trên dưới)' : 'Chế độ Chuẩn Gốc (Tỉ lệ nguyên bản)');
  };

  const toggleLights = () => {
    const next = !isLightsOff;
    setIsLightsOff(next);
    showToast(next ? 'Đã tắt đèn (Nhấn phím L hoặc nhấp vào vùng tối để bật lại)' : 'Đã bật đèn');
  };

  const toggleTheater = () => {
    if (onToggleTheaterMode) {
      onToggleTheaterMode();
    } else {
      setInternalTheater((prev) => !prev);
    }
    showToast(!theaterActive ? 'Chế độ rạp chiếu phim (Mở rộng)' : 'Đã thu gọn giao diện');
  };

  const togglePictureInPicture = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        showToast('Đã đóng chế độ thu nhỏ góc');
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
        showToast('Đã thu nhỏ video về góc màn hình (Picture-in-Picture)');
      } else {
        showToast('Trình duyệt không hỗ trợ thu nhỏ video');
      }
    } catch (err) {
      console.warn('PiP not allowed or cancelled:', err);
      showToast('Không thể bật chế độ thu nhỏ');
    }
  };

  const [resumePrompt, setResumePrompt] = useState<{
    savedTime: number;
    formattedTime: string;
  } | null>(null);

  const prevSourceUrlRef = useRef<string>('');
  const hasPromptedResumeRef = useRef<string>('');
  const lastSavedSecondRef = useRef<number>(-1);
  const savedProgressRef = useRef<number>(0);
  const hasAppliedResumeRef = useRef<boolean>(false);

  // Lấy tiến độ đã lưu từ direct progress key (tức thì kể cả reload) hoặc watch history
  const getSavedProgressTime = useCallback((): number => {
    if (!movieSlug || !episode?.episodeNumber) return 0;
    try {
      const direct = localStorage.getItem(`filmove_progress_${movieSlug}_${episode.episodeNumber}`);
      if (direct) {
        const val = parseFloat(direct);
        if (!isNaN(val) && val > 5) return val;
      }
    } catch {}

    let historyList = watchHistory;
    try {
      const savedStorage = localStorage.getItem('filmove_watch_history');
      if (savedStorage) {
        const parsed = JSON.parse(savedStorage);
        if (Array.isArray(parsed)) historyList = parsed;
      }
    } catch {}

    const existing = historyList.find(
      (h) => h.movieSlug === movieSlug && h.episodeNumber === episode.episodeNumber
    );

    if (existing && existing.currentTimeSeconds > 5 && (!existing.durationSeconds || existing.currentTimeSeconds < existing.durationSeconds - 25)) {
      return existing.currentTimeSeconds;
    }
    return 0;
  }, [movieSlug, episode?.episodeNumber, watchHistory]);

  // Kiểm tra lịch sử xem để hiện popup "Tiếp tục xem / Xem từ đầu" & chuẩn bị vị trí tua
  useEffect(() => {
    if (!movieSlug || !episode?.episodeNumber) {
      setResumePrompt(null);
      savedProgressRef.current = 0;
      return;
    }

    const saved = getSavedProgressTime();
    savedProgressRef.current = saved;

    const currentKey = `${movieSlug}-ep-${episode.episodeNumber}`;
    if (hasPromptedResumeRef.current !== currentKey) {
      hasPromptedResumeRef.current = currentKey;

      if (saved > 8) {
        const mins = Math.floor(saved / 60);
        const secs = Math.floor(saved % 60);
        const formatted = `${mins} phút ${secs < 10 ? '0' : ''}${secs}s`;

        setResumePrompt({
          savedTime: saved,
          formattedTime: formatted,
        });

        const timer = setTimeout(() => {
          setResumePrompt(null);
        }, 15000);

        return () => clearTimeout(timer);
      } else {
        setResumePrompt(null);
      }
    }
  }, [movieSlug, episode?.episodeNumber, getSavedProgressTime]);

  // Lắng nghe sự kiện trước khi reload / thoát trang (beforeunload, pagehide) để lưu tiến độ ngay lập tức
  useEffect(() => {
    const handleSaveOnUnload = () => {
      const video = videoRef.current;
      if (video && movieSlug && episode?.episodeNumber && video.currentTime > 3) {
        const sec = Math.floor(video.currentTime);
        const dur = Math.floor(video.duration || episode.durationSeconds || 0);
        try {
          localStorage.setItem(`filmove_progress_${movieSlug}_${episode.episodeNumber}`, String(sec));
          const raw = localStorage.getItem('filmove_watch_history');
          const list = raw ? JSON.parse(raw) : [];
          const item = {
            movieId: movieSlug,
            movieSlug,
            movieTitle,
            posterUrl,
            episodeNumber: episode.episodeNumber,
            currentTimeSeconds: sec,
            durationSeconds: dur,
            skipOutroSeconds: episode.skipOutroSeconds,
            lastWatchedAt: new Date().toISOString(),
          };
          const filtered = list.filter((h: any) => h.movieSlug !== movieSlug);
          localStorage.setItem('filmove_watch_history', JSON.stringify([item, ...filtered].slice(0, 15)));
        } catch {}
      }
    };

    window.addEventListener('beforeunload', handleSaveOnUnload);
    window.addEventListener('pagehide', handleSaveOnUnload);
    return () => {
      window.removeEventListener('beforeunload', handleSaveOnUnload);
      window.removeEventListener('pagehide', handleSaveOnUnload);
    };
  }, [movieSlug, movieTitle, posterUrl, episode?.episodeNumber, episode?.skipOutroSeconds]);

  // Theo dõi phiên xem phim để lưu và đẩy thông báo Resume Toast khi người dùng thoát ra ngoài
  const watchSessionRef = useRef<{
    movieSlug: string;
    movieTitle: string;
    posterUrl: string;
    episodeNumber: number;
    hasNextEpisode?: boolean;
    nextEpisodeNumber?: number;
    currentTime: number;
    duration: number;
    skipOutroSeconds?: number;
  }>({
    movieSlug,
    movieTitle,
    posterUrl,
    episodeNumber: episode?.episodeNumber || 1,
    hasNextEpisode: Boolean(hasNextEpisode || (nextEpisode !== undefined)),
    nextEpisodeNumber: nextEpisode?.episodeNumber,
    currentTime: 0,
    duration: 0,
    skipOutroSeconds: episode?.skipOutroSeconds,
  });

  const saveWatchProgressRef = useRef(saveWatchProgress);
  const triggerResumeToastRef = useRef(triggerResumeToast);

  useEffect(() => {
    saveWatchProgressRef.current = saveWatchProgress;
    triggerResumeToastRef.current = triggerResumeToast;
  }, [saveWatchProgress, triggerResumeToast]);

  useEffect(() => {
    watchSessionRef.current = {
      movieSlug,
      movieTitle,
      posterUrl,
      episodeNumber: episode?.episodeNumber || 1,
      hasNextEpisode: Boolean(hasNextEpisode || (nextEpisode !== undefined)),
      nextEpisodeNumber: nextEpisode?.episodeNumber,
      currentTime,
      duration,
      skipOutroSeconds: episode?.skipOutroSeconds,
    };
  }, [movieSlug, movieTitle, posterUrl, episode?.episodeNumber, episode?.skipOutroSeconds, currentTime, duration, hasNextEpisode, nextEpisode?.episodeNumber]);

  // CHỈ CHẠY 1 LẦN DUY NHẤT KHI COMPONENT THỰC SỰ UNMOUNT (Người dùng thoát trang)
  useEffect(() => {
    return () => {
      const s = watchSessionRef.current;
      if (s.movieSlug && s.episodeNumber && s.currentTime > 5) {
        const item = {
          movieId: s.movieSlug,
          movieSlug: s.movieSlug,
          movieTitle: s.movieTitle,
          posterUrl: s.posterUrl,
          episodeNumber: s.episodeNumber,
          hasNextEpisode: s.hasNextEpisode,
          nextEpisodeNumber: s.nextEpisodeNumber,
          currentTimeSeconds: Math.floor(s.currentTime),
          durationSeconds: Math.floor(s.duration),
          skipOutroSeconds: s.skipOutroSeconds,
          lastWatchedAt: new Date().toISOString(),
        };
        try {
          localStorage.setItem(`filmove_progress_${s.movieSlug}_${s.episodeNumber}`, String(item.currentTimeSeconds));
        } catch {}
        saveWatchProgressRef.current(item);
        triggerResumeToastRef.current(item);
      }
    };
  }, []);

  const availableSourcesRef = useRef(availableSources);
  const showToastRef = useRef(showToast);
  const isPlayingRef = useRef(isPlaying);
  const lastDbSyncTimeRef = useRef<number>(0);

  useEffect(() => {
    availableSourcesRef.current = availableSources;
    showToastRef.current = showToast;
    isPlayingRef.current = isPlaying;
  }, [availableSources, showToast, isPlaying]);

  useEffect(() => {
    if (availableSources && availableSources[0]) {
      setSelectedSource((prev) =>
        prev?.streamUrl === availableSources[0].streamUrl ? prev : availableSources[0]
      );
    }
  }, [episode?.id, episode?.episodeNumber, episode?.videoUrl, sources]);

  // Watchdog chống kẹt spinner xoay mãi khi video thực tế đã sẵn sàng hoặc đang tạm dừng
  useEffect(() => {
    if (!isBuffering) return;
    const interval = setInterval(() => {
      const video = videoRef.current;
      if (!video || video.paused || video.readyState >= 3) {
        setIsBuffering(false);
      }
    }, 450);
    const maxTimer = setTimeout(() => {
      const video = videoRef.current;
      if (!video || video.paused || video.readyState >= 2) {
        setIsBuffering(false);
      }
    }, 4500);
    return () => {
      clearInterval(interval);
      clearTimeout(maxTimer);
    };
  }, [isBuffering]);

  // Initialize HLS stream on video element with VOD-optimized buffering and recovery
  const loadStream = useCallback((url: string, seekTime: number = 0, shouldAutoPlay: boolean = false) => {
    const video = videoRef.current;
    if (!video || !url) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setIsBuffering(true);

    // Trích xuất link m3u8 sạch nếu url là dạng player embed wrap
    let streamUrl = url;
    if (url.includes('/player/?url=')) {
      try {
        streamUrl = decodeURIComponent(url.split('/player/?url=')[1]);
      } catch {
        streamUrl = url;
      }
    }

    // Safety timeout: không bao giờ để spinner buffering kẹt quá 3.5 giây
    const bufferSafetyTimer = setTimeout(() => {
      setIsBuffering(false);
    }, 3500);

    const onMediaReady = () => {
      clearTimeout(bufferSafetyTimer);
      setIsBuffering(false);
      const targetSeek = seekTime > 0 ? seekTime : (!hasAppliedResumeRef.current && savedProgressRef.current > 5 ? savedProgressRef.current : 0);
      if (targetSeek > 0) {
        try {
          video.currentTime = targetSeek;
          if (!hasAppliedResumeRef.current && savedProgressRef.current > 5) {
            hasAppliedResumeRef.current = true;
          }
        } catch (e) {
          console.warn('Seek error on source change:', e);
        }
      }
      if (shouldAutoPlay) {
        video.play().catch(() => {});
        setIsPlaying(true);
      }
    };

    if (Hls.isSupported() && (streamUrl.includes('.m3u8') || !video.canPlayType('application/vnd.apple.mpegurl'))) {
      // Cấu hình tối ưu cho phim VOD (anime/HH3D): tắt lowLatencyMode để cho phép đệm trước mượt mà 45-90s, tránh xoay/giật
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        startFragPrefetch: true,
        maxBufferLength: 45,
        maxMaxBufferLength: 90,
        maxBufferSize: 80 * 1000 * 1000,
        maxBufferHole: 0.5,
        backBufferLength: 30,
        manifestLoadingTimeOut: 10000,
        manifestLoadingMaxRetry: 2,
        levelLoadingTimeOut: 10000,
        levelLoadingMaxRetry: 2,
        fragLoadingTimeOut: 12000,
        fragLoadingMaxRetry: 3,
      });

      let networkRetryCount = 0;
      let mediaRetryCount = 0;

      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_LOADING, () => {
        setIsBuffering(true);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        onMediaReady();
        if (data.levels && data.levels.length > 0) {
          const list = data.levels.map((lvl, idx) => ({
            label: `${lvl.height}p ${lvl.height >= 2160 ? '(4K Ultra HD)' : lvl.height >= 1080 ? '(Full HD)' : lvl.height >= 720 ? '(HD)' : ''}`.trim(),
            height: lvl.height,
            levelIndex: idx,
          })).sort((a, b) => b.height - a.height);
          setQualities([{ label: 'Tự động (Auto)', height: 0, levelIndex: -1 }, ...list]);
        }
      });

      hls.on(Hls.Events.FRAG_LOADED, () => {
        networkRetryCount = 0;
        clearTimeout(bufferSafetyTimer);
        setIsBuffering(false);
      });

      hls.on(Hls.Events.BUFFER_APPENDED, () => {
        clearTimeout(bufferSafetyTimer);
        setIsBuffering(false);
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              if (networkRetryCount < 2) {
                networkRetryCount += 1;
                console.warn(`HLS Network error (retry ${networkRetryCount}/2)...`, data);
                hls.startLoad();
              } else {
                console.error('HLS Network error exceeded retries:', data);
                clearTimeout(bufferSafetyTimer);
                setIsBuffering(false);
                hls.destroy();
                hlsRef.current = null;
                const srcs = availableSourcesRef.current;
                const currentIdx = srcs.findIndex((s) => s.streamUrl === url);
                const nextSource =
                  currentIdx >= 0 && currentIdx + 1 < srcs.length ? srcs[currentIdx + 1] : null;
                if (nextSource && nextSource.streamUrl && nextSource.streamUrl !== url) {
                  showToastRef.current(`Nguồn hiện tại tải chậm, tự động chuyển sang ${nextSource.serverName}...`);
                  setSelectedSource(nextSource);
                } else {
                  showToastRef.current('Kết nối tới máy chủ video bị gián đoạn. Hãy thử đổi Server phát bên dưới.');
                }
              }
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              if (mediaRetryCount < 2) {
                mediaRetryCount += 1;
                console.warn(`HLS Media error (retry ${mediaRetryCount}/2)...`, data);
                hls.recoverMediaError();
              } else {
                clearTimeout(bufferSafetyTimer);
                setIsBuffering(false);
              }
              break;
            default:
              console.error('Fatal HLS error, fallback to direct src:', data);
              clearTimeout(bufferSafetyTimer);
              setIsBuffering(false);
              hls.destroy();
              hlsRef.current = null;
              video.src = streamUrl;
              break;
          }
        }
      });

      hlsRef.current = hls;
    } else {
      clearTimeout(bufferSafetyTimer);
      setIsBuffering(false);
      video.src = streamUrl;
      onMediaReady();
    }
  }, []);

  useEffect(() => {
    const targetUrl = selectedSource?.streamUrl;
    if (!targetUrl) return;
    if (prevSourceUrlRef.current === targetUrl) return;

    if (prevSourceUrlRef.current) {
      // Đổi server / đổi Thuyết Minh / Vietsub: giữ nguyên tiến độ đang xem dở
      const currentTimePos = videoRef.current ? videoRef.current.currentTime : 0;
      loadStream(targetUrl, currentTimePos, isPlayingRef.current);
    } else {
      loadStream(targetUrl, 0, autoPlay || hasStartedPlayback);
    }
    prevSourceUrlRef.current = targetUrl;
  }, [selectedSource?.streamUrl, loadStream, autoPlay, hasStartedPlayback]);

  // Dọn dẹp HLS instance chỉ khi component thực sự unmount
  useEffect(() => {
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, []);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const activeTag = activeEl?.tagName.toLowerCase();
      const isTimelineSlider = activeTag === 'input' && (activeEl as HTMLInputElement)?.classList?.contains('timeline-slider');

      // Bỏ qua phím tắt khi focus vào ô nhập văn bản (search, comment...), nhưng vẫn xử lý khi click trên timeline slider
      if ((activeTag === 'input' || activeTag === 'textarea') && !isTimelineSlider) return;

      switch (e.code) {
        case 'Space':
        case 'KeyK':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
        case 'KeyJ':
          e.preventDefault();
          skipTime(-10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          skipTime(10);
          break;
        case 'KeyL':
          e.preventDefault();
          toggleLights();
          break;
        case 'KeyT':
          e.preventDefault();
          toggleTheater();
          break;
        case 'KeyF':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'KeyM':
          e.preventDefault();
          toggleMute();
          break;
        case 'ArrowUp':
          e.preventDefault();
          changeVolume(0.1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          changeVolume(-0.1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, volume, isMuted, theaterActive, isLightsOff]);

  // Detect mobile screen
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Click outside to close settings menu
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(e.target as Node)) {
        setIsSettingsMenuOpen(false);
      }
    };
    if (isSettingsMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isSettingsMenuOpen]);

  // Khởi tạo và đồng bộ trạng thái nhận EXP cho từng tập (Random 1 lần duy nhất / 1 tập)
  useEffect(() => {
    actualWatchedSecondsRef.current = 0;
    lastWatchTickRef.current = Date.now();
    lastPlaybackPosRef.current = 0;
    targetExpTimeRef.current = null;

    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('filmove_awarded_exp_episodes');
        const map = raw ? JSON.parse(raw) : {};
        if (map[episodeKey]) {
          setHasAwardedExp(true);
          return;
        }
      } catch {}
    }
    setHasAwardedExp(false);
  }, [episodeKey]);

  const initRandomExpTarget = useCallback((videoDuration: number) => {
    if (targetExpTimeRef.current !== null || videoDuration <= 0) return;

    // Đặt mốc nhận EXP ở tầm giữa tập phim (~40% - 50% thời lượng phim)
    const dur = videoDuration || 1440;
    const midpoint = Math.floor(dur * 0.45);
    // Tối thiểu là 90s (1.5 phút), tối đa là midpoint, đảm bảo không quá sát cuối phim
    targetExpTimeRef.current = Math.max(90, Math.min(midpoint, dur - 60));
  }, []);

  // Video Time Update & Cultivation EXP Tracker
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    setCurrentTime(video.currentTime);

    // Lưu localStorage mỗi 3s (tức thì, không re-render) & đồng bộ Context/Supabase mỗi 15s (tránh giật lag)
    const currentSec = Math.floor(video.currentTime);
    if (movieSlug && episode && currentSec > 0 && lastSavedSecondRef.current !== currentSec && currentSec % 3 === 0) {
      lastSavedSecondRef.current = currentSec;
      try {
        localStorage.setItem(`filmove_progress_${movieSlug}_${episode.episodeNumber}`, String(currentSec));
      } catch {}

      const nowMs = Date.now();
      if (nowMs - lastDbSyncTimeRef.current >= 15000) {
        lastDbSyncTimeRef.current = nowMs;
        saveWatchProgressRef.current({
          movieId: movieSlug,
          movieSlug,
          movieTitle,
          posterUrl,
          episodeNumber: episode.episodeNumber,
          hasNextEpisode: Boolean(hasNextEpisode || (nextEpisode !== undefined)),
          nextEpisodeNumber: nextEpisode?.episodeNumber,
          currentTimeSeconds: currentSec,
          durationSeconds: Math.floor(video.duration || episode.durationSeconds || 0),
          skipOutroSeconds: episode.skipOutroSeconds,
          lastWatchedAt: new Date().toISOString(),
        });
      }
    }

    // 1. Tích lũy thời gian xem thực tế
    const now = Date.now();
    const timeDeltaMs = now - lastWatchTickRef.current;
    lastWatchTickRef.current = now;

    const posDelta = Math.abs(video.currentTime - lastPlaybackPosRef.current);
    lastPlaybackPosRef.current = video.currentTime;

    if (!video.paused && !video.seeking && timeDeltaMs >= 500 && timeDeltaMs <= 2500 && posDelta <= 3) {
      actualWatchedSecondsRef.current += timeDeltaMs / 1000;
    }

    // Khởi tạo mốc EXP ở giữa tập phim nếu chưa có
    if (targetExpTimeRef.current === null) {
      initRandomExpTarget(video.duration || episode?.durationSeconds || 1440);
    }

    // 2. Trao thưởng EXP khi đạt mốc giữa tập (hoặc khi đã xem vượt qua mốc giữa tập)
    if (
      !hasAwardedExp &&
      targetExpTimeRef.current !== null &&
      video.currentTime >= targetExpTimeRef.current
    ) {
      setHasAwardedExp(true);
      try {
        const raw = localStorage.getItem('filmove_awarded_exp_episodes');
        const map = raw ? JSON.parse(raw) : {};
        map[episodeKey] = Date.now();
        localStorage.setItem('filmove_awarded_exp_episodes', JSON.stringify(map));
      } catch {}

      if (isLoggedIn) {
        addCultivationExp(30, 'Xem phim tích lũy tu vi');
      } else {
        showToast('Bạn vừa đạt mốc nhận +30 EXP tu luyện! Đăng nhập để tích lũy tu vi.');
      }
    }
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (video) {
      setDuration(video.duration);
      if (video.duration > 0) {
        initRandomExpTarget(video.duration);
      }
    }
  };

  const handleSkipIntro = () => {
    const video = videoRef.current;
    if (video && episode?.skipIntroSeconds) {
      video.currentTime = episode.skipIntroSeconds;
      showToast(`Đã bỏ qua đoạn mở đầu (+${formatTime(episode.skipIntroSeconds)})`);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      setHasStartedPlayback(true);
      video.play().then(() => setIsPlaying(true)).catch((err) => {
        if (err?.name !== 'AbortError') {
          console.warn('Playback error:', err);
        }
      });
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const skipTime = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    setIsBuffering(true);
    video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds));
  };

  const toggleMute = () => {
    const video = videoRef.current;
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (video) {
      video.muted = newMuted;
    }
    try {
      localStorage.setItem('filmove_global_muted', String(newMuted));
    } catch {}
  };

  const changeVolume = (delta: number) => {
    const video = videoRef.current;
    const newVol = Math.max(0, Math.min(1, Math.round((volume + delta) * 100) / 100));
    const newMuted = newVol === 0;

    setVolume(newVol);
    setIsMuted(newMuted);
    if (video) {
      video.volume = newVol;
      video.muted = newMuted;
    }
    try {
      localStorage.setItem('filmove_global_volume', String(newVol));
      localStorage.setItem('filmove_global_muted', String(newMuted));
    } catch {}
  };

  const handleVolumeSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    const newVol = Math.max(0, Math.min(1, isNaN(val) ? 0.8 : val));
    const newMuted = newVol === 0;

    setVolume(newVol);
    setIsMuted(newMuted);
    const video = videoRef.current;
    if (video) {
      video.volume = newVol;
      video.muted = newMuted;
    }
    try {
      localStorage.setItem('filmove_global_volume', String(newVol));
      localStorage.setItem('filmove_global_muted', String(newMuted));
    } catch {}
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    const video = videoRef.current;
    if (!video) return;
    setIsBuffering(true);
    video.currentTime = val;
    setCurrentTime(val);
  };

  // Lắng nghe sự kiện Fullscreen đa nền tảng (Desktop, Android, iOS Safari)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFull = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      setIsFullscreen(isFull);
    };

    const video = videoRef.current;
    const onWebkitBegin = () => setIsFullscreen(true);
    const onWebkitEnd = () => setIsFullscreen(false);

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    if (video) {
      video.addEventListener('webkitbeginfullscreen', onWebkitBegin);
      video.addEventListener('webkitendfullscreen', onWebkitEnd);
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
      if (video) {
        video.removeEventListener('webkitbeginfullscreen', onWebkitBegin);
        video.removeEventListener('webkitendfullscreen', onWebkitEnd);
      }
    };
  }, []);

  const toggleFullscreen = async () => {
    const container = playerContainerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const isCurrentFull = !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement ||
      isFullscreen
    );

    try {
      if (!isCurrentFull) {
        if (container.requestFullscreen) {
          await container.requestFullscreen();
          setIsFullscreen(true);
        } else if ((container as any).webkitRequestFullscreen) {
          await (container as any).webkitRequestFullscreen();
          setIsFullscreen(true);
        } else if ((container as any).mozRequestFullScreen) {
          await (container as any).mozRequestFullScreen();
          setIsFullscreen(true);
        } else if ((container as any).msRequestFullscreen) {
          await (container as any).msRequestFullscreen();
          setIsFullscreen(true);
        } else if ((video as any).webkitEnterFullscreen) {
          // iOS Safari Native Video Fullscreen
          (video as any).webkitEnterFullscreen();
          setIsFullscreen(true);
        } else if ((video as any).requestFullscreen) {
          await (video as any).requestFullscreen();
          setIsFullscreen(true);
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
          setIsFullscreen(false);
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
          setIsFullscreen(false);
        } else if ((document as any).mozCancelFullScreen) {
          await (document as any).mozCancelFullScreen();
          setIsFullscreen(false);
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen();
          setIsFullscreen(false);
        }
      }
    } catch (err) {
      console.warn('Container fullscreen failed, fallback to video native:', err);
      try {
        if ((video as any).webkitEnterFullscreen) {
          (video as any).webkitEnterFullscreen();
          setIsFullscreen(true);
        } else if (video.requestFullscreen) {
          await video.requestFullscreen();
          setIsFullscreen(true);
        }
      } catch (fallbackErr) {
        console.error('Video fullscreen failed:', fallbackErr);
      }
    }
  };

  // Xử lý chạm/nhấp vào bất kỳ khoảng trống nào của video player
  const handleContainerClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('a') ||
      target.closest('.settings-popover')
    ) {
      return;
    }

    if (isMobile) {
      // Trên thiết bị cảm ứng: Chạm vào màn hình để ẩn/hiện điều khiển
      setShowControls((prev) => {
        const next = !prev;
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        if (next && isPlaying) {
          controlsTimeoutRef.current = setTimeout(() => {
            if (isPlaying) setShowControls(false);
          }, 3500);
        }
        return next;
      });
    } else {
      // Trên máy tính (PC): Click trực tiếp vào màn hình để Tạm dừng / Tiếp tục phát (Play / Pause)
      togglePlay();
      setClickFeedback({ type: isPlaying ? 'pause' : 'play', id: Date.now() });
      setShowControls(true);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => {
        if (!isPlaying) setShowControls(false);
      }, 3000);
    }
  };

  const handleContainerDoubleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('a') ||
      target.closest('.settings-popover')
    ) {
      return;
    }
    if (!isMobile) {
      toggleFullscreen();
    }
  };

  const handleSpeedChange = (speed: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = speed;
    setPlaybackSpeed(speed);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const formatTime = (sec: number) => {
    if (isNaN(sec) || sec < 0) return '00:00';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    if (h > 0) {
      return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div style={{ width: '100%', position: 'relative' }}>
      {/* Lights Off Full Backdrop Overlay */}
      {isLightsOff && (
        <div
          onClick={toggleLights}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.94)',
            backdropFilter: 'blur(10px)',
            zIndex: 9990,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: '24px',
            animation: 'fadeIn 0.25s ease-out',
          }}
        >
          <div style={{
            background: 'rgba(255, 255, 255, 0.12)',
            color: '#fff',
            padding: '8px 20px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 700,
            backdropFilter: 'blur(12px)',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
          }}>
            <Sun size={15} color="var(--primary, #0680FF)" />
            <span>Nhấp vào vùng tối hoặc phím L để Bật Đèn</span>
          </div>
        </div>
      )}

      {/* 1. Video Player Canvas */}
      <div
        ref={playerContainerRef}
        onMouseMove={handleMouseMove}
        style={{
          position: 'relative',
          zIndex: isLightsOff ? 9995 : (isFullscreen ? 1000 : 1),
          width: '100%',
          backgroundColor: '#000000',
          borderRadius: isFullscreen ? 0 : 'var(--radius-card, 12px)',
          overflow: 'hidden',
          border: 'none',
          boxShadow: isLightsOff 
            ? '0 0 100px rgba(0, 0, 0, 1)' 
            : 'none',
          aspectRatio: '16/9',
          maxHeight: theaterActive ? 'calc(100vh - 135px)' : 'none',
          minHeight: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
          transition: 'all 0.45s cubic-bezier(0.25, 1, 0.5, 1)',
        }}
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          onPlay={() => {
            setHasStartedPlayback(true);
            setIsPlaying(true);
          }}
          onPlaying={() => {
            setHasStartedPlayback(true);
            setIsPlaying(true);
            setIsBuffering(false);
          }}
          onPause={() => {
            setIsPlaying(false);
            setIsBuffering(false);
          }}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onWaiting={() => {
            if (videoRef.current && !videoRef.current.paused) {
              setIsBuffering(true);
            }
          }}
          onCanPlay={() => setIsBuffering(false)}
          onCanPlayThrough={() => setIsBuffering(false)}
          onSeeking={() => {
            if (videoRef.current && !videoRef.current.paused) {
              setIsBuffering(true);
            }
          }}
          onSeeked={() => setIsBuffering(false)}
          onLoadedData={() => setIsBuffering(false)}
          onEnded={() => {
            setIsPlaying(false);
            setIsBuffering(false);
            if (nextEpisode && onSelectEpisode) {
              showToast(`Đang chuyển sang Tập ${nextEpisode.episodeNumber}...`);
              onSelectEpisode(nextEpisode.episodeNumber);
            } else if (hasNextEpisode && onNextEpisode) {
              onNextEpisode();
            }
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: fitMode,
            transition: 'object-fit 0.2s ease',
          }}
          playsInline
        />

        {/* Initial Play Overlay (Che toàn bộ màn hình khung xem bằng nút Play lớn & Overlay khi lần đầu bấm vào) */}
        {!hasStartedPlayback && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              setHasStartedPlayback(true);
              const video = videoRef.current;
              if (video) {
                if (!hasAppliedResumeRef.current && savedProgressRef.current > 5) {
                  hasAppliedResumeRef.current = true;
                  try {
                    video.currentTime = savedProgressRef.current;
                  } catch (err) {
                    console.warn('Resume seek error:', err);
                  }
                  const mins = Math.floor(savedProgressRef.current / 60);
                  const secs = Math.floor(savedProgressRef.current % 60);
                  showToast(`Đang tiếp tục xem từ ${mins}:${secs < 10 ? '0' : ''}${secs}...`);
                }
                video.play().then(() => setIsPlaying(true)).catch((err) => {
                  if (err?.name !== 'AbortError') {
                    console.warn('Playback error:', err);
                  }
                });
              }
            }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 60,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              background: (backdropUrl || episode?.thumbnailUrl || posterUrl)
                ? `linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.85)), url(${backdropUrl || episode?.thumbnailUrl || posterUrl}) center/cover no-repeat`
                : 'linear-gradient(135deg, rgba(16, 16, 20, 0.95), rgba(8, 8, 10, 0.98))',
              backdropFilter: 'blur(8px)',
              userSelect: 'none',
              padding: isMobile ? '12px 14px' : '24px',
              gap: isMobile ? '8px' : '16px',
              animation: 'fadeIn 0.25s ease-out',
            }}
          >
            {/* Large Glowing Play Button */}
            <div
              style={{
                width: isMobile ? '56px' : '72px',
                height: isMobile ? '56px' : '72px',
                minWidth: isMobile ? '56px' : '72px',
                minHeight: isMobile ? '56px' : '72px',
                maxWidth: isMobile ? '56px' : '72px',
                maxHeight: isMobile ? '56px' : '72px',
                aspectRatio: '1 / 1',
                flexShrink: 0,
                borderRadius: '50%',
                background: 'var(--primary, #0680FF)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.6), 0 0 12px var(--primary-glow, rgba(6, 128, 255, 0.3))',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                transform: 'scale(1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.08)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.75), 0 0 16px var(--primary-glow, rgba(6, 128, 255, 0.45))';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.6), 0 0 12px var(--primary-glow, rgba(6, 128, 255, 0.3))';
              }}
            >
              <Play size={isMobile ? 26 : 32} fill="#ffffff" color="#ffffff" style={{ transform: isMobile ? 'translateX(2px)' : 'translateX(2.5px)' }} />
            </div>

            {/* Title & Prompt */}
            <div style={{ textAlign: 'center', maxWidth: isMobile ? '92%' : '85%', minWidth: 0, flexShrink: 1 }}>
              <h3 style={{
                fontSize: isMobile ? '13.5px' : '17px',
                fontWeight: 800,
                color: '#ffffff',
                marginBottom: isMobile ? '3px' : '6px',
                textShadow: '0 2px 10px rgba(0,0,0,0.9)',
                lineHeight: 1.3,
                display: '-webkit-box',
                WebkitLineClamp: isMobile ? 2 : 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {isSingleMovie({ slug: movieSlug, title: movieTitle })
                  ? movieTitle
                  : `${movieTitle} ${episode ? `- Tập ${episode.episodeNumber}` : ''}`}
              </h3>
              <p style={{
                fontSize: isMobile ? '11.5px' : '13px',
                color: '#cbd5e1',
                fontWeight: 600,
                textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                margin: 0,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {savedProgressRef.current > 5
                  ? `Nhấn để tiếp tục xem từ ${Math.floor(savedProgressRef.current / 60)}:${Math.floor(savedProgressRef.current % 60) < 10 ? '0' : ''}${Math.floor(savedProgressRef.current % 60)}`
                  : 'Nhấn vào màn hình để bắt đầu xem'}
              </p>
            </div>
          </div>
        )}

        {/* 1. Full-Screen Transparent Click Interceptor Layer (Luôn bắt click 100% thời gian trên PC) */}
        <div
          onClick={handleContainerClick}
          onDoubleClick={handleContainerDoubleClick}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 5,
            cursor: 'pointer',
            pointerEvents: 'auto',
          }}
        />

        {/* 2. Desktop Click Play/Pause Exact Center Feedback Ripple (Chuẩn tâm 100%) */}
        {clickFeedback && (
          <div
            key={clickFeedback.id}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 25,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: 'scaleUp 0.45s ease-out forwards',
                filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.65))',
              }}
            >
              {clickFeedback.type === 'play' ? (
                <Play size={56} fill="#ffffff" color="#ffffff" style={{ transform: 'translateX(3px)' }} />
              ) : (
                <Pause size={56} fill="#ffffff" color="#ffffff" />
              )}
            </div>
          </div>
        )}

        {/* Buffering & Loading Spinner */}
        {isBuffering && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 20,
              pointerEvents: 'none',
              animation: 'fadeIn 0.15s ease-out',
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                border: '3.5px solid transparent',
                borderTopColor: '#ffffff',
                borderRightColor: 'rgba(255, 255, 255, 0.65)',
                animation: 'spin 0.75s linear infinite',
                filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.3))',
              }}
            />
          </div>
        )}

        {/* Floating Resume Playback Banner Overlay */}
        {resumePrompt && (
          <div
            style={{
              position: 'absolute',
              bottom: '85px',
              left: '20px',
              background: 'rgba(15, 15, 18, 0.96)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.9)',
              borderRadius: '10px',
              padding: '10px 14px',
              zIndex: 35,
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              backdropFilter: 'blur(16px)',
              animation: 'fadeIn 0.3s ease-out',
              maxWidth: '300px',
              pointerEvents: 'auto',
            }}
          >
            {/* Top row: Info & Close */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <History size={13} color="var(--primary, #0680FF)" />
                </div>
                <div style={{ fontSize: '12px', color: '#ffffff', fontWeight: 600 }}>
                  Đã xem đến <span style={{ color: '#ffffff', fontWeight: 800 }}>{resumePrompt.formattedTime}</span>
                </div>
              </div>

              <button
                onClick={() => setResumePrompt(null)}
                style={{
                  background: 'transparent',
                  color: '#94a3b8',
                  border: 'none',
                  padding: '2px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '4px',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                title="Đóng"
              >
                <X size={14} />
              </button>
            </div>

            {/* Bottom row: Compact action buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                onClick={() => {
                  if (videoRef.current) {
                    setIsBuffering(true);
                    videoRef.current.currentTime = resumePrompt.savedTime;
                    videoRef.current.play().catch(() => {});
                    setIsPlaying(true);
                    showToast(`Đang chuyển đến phút ${resumePrompt.formattedTime}...`);
                  }
                  setResumePrompt(null);
                }}
                style={{
                  flex: 1,
                  background: 'var(--primary, #0680FF)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '5px 10px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 8px var(--primary-glow, rgba(6, 128, 255, 0.35))',
                }}
              >
                <Play size={11} fill="#ffffff" color="#ffffff" />
                <span>Xem Tiếp</span>
              </button>

              <button
                onClick={() => {
                  if (videoRef.current) {
                    setIsBuffering(true);
                    videoRef.current.currentTime = 0;
                    videoRef.current.play().catch(() => {});
                    setIsPlaying(true);
                    showToast('Đang phát lại từ đầu (00:00)...');
                  }
                  setResumePrompt(null);
                }}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '5px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                }}
              >
                <RotateCcw size={11} />
                <span>Từ Đầu</span>
              </button>
            </div>
          </div>
        )}

        {/* Nút Bỏ Qua Mở Đầu (Skip Intro) - Chỉ hiện khi tập phim có cấu hình skipIntroSeconds và đang trong đoạn intro */}
        {Boolean(episode?.skipIntroSeconds && episode.skipIntroSeconds > 0 && currentTime < episode.skipIntroSeconds && currentTime >= 0) && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSkipIntro();
            }}
            style={{
              position: 'absolute',
              bottom: isMobile ? '70px' : '85px',
              right: '20px',
              background: 'rgba(15, 15, 18, 0.94)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
              padding: '7px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              zIndex: 35,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(14px)',
              animation: 'fadeIn 0.25s ease-out',
              transition: 'all 0.15s ease',
              pointerEvents: 'auto',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.transform = 'scale(1.04)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(15, 15, 18, 0.94)';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.transform = 'scale(1)';
            }}
            title="Bỏ qua đoạn mở đầu"
          >
            <FastForward size={14} />
            <span>Bỏ qua mở đầu</span>
          </button>
        )}

        {/* 3. Controls Overlay (Các thanh điều khiển trên & dưới, vùng trống trong suốt cho click) */}
        <div 
          style={{
            position: 'absolute',
            inset: 0,
            background: (showControls || !isPlaying) ? 'linear-gradient(to top, rgba(0, 0, 0, 0.9) 0%, rgba(0,0,0,0.15) 30%, transparent 60%, rgba(0,0,0,0.6) 100%)' : 'transparent',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '16px',
            opacity: (showControls || !isPlaying) ? 1 : 0,
            transition: 'opacity 0.3s ease',
            pointerEvents: 'none', // Cho phép click xuyên qua lớp trống vào Click Interceptor Layer
            zIndex: 10,
          }}
        >
          {/* Top Bar: Movie Title */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'auto' }}
          >
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
                {isSingleMovie({ slug: movieSlug, title: movieTitle })
                  ? movieTitle
                  : `${movieTitle} ${episode ? `- Tập ${episode.episodeNumber}` : ''}`}
              </h3>
            </div>
          </div>

          {/* Khoảng trống giữa video */}
          <div style={{ flex: 1 }} />

          {/* Mobile Center Controls (Căn chính giữa tuyệt đối 100%) */}
          {isMobile && (showControls || !isPlaying) && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '24px',
                pointerEvents: 'auto',
                zIndex: 12,
              }}
            >
              {/* Mobile Center: Lùi 10s */}
              <button
                onClick={(e) => { e.stopPropagation(); skipTime(-10); }}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', padding: '8px', filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.8))' }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 14L4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
                </svg>
                <span style={{ fontSize: '10px', fontWeight: 800, color: '#fff', fontFamily: 'monospace', lineHeight: 1 }}>10</span>
              </button>

              {/* Mobile Center: Play / Pause */}
              <button
                onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                style={{ background: 'rgba(255,255,255,0.18)', border: 'none', color: '#ffffff', cursor: 'pointer', width: '58px', height: '58px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)', filter: 'drop-shadow(0 4px 16px rgba(0,0,0,0.8))' }}
              >
                {isPlaying ? <Pause size={28} fill="#ffffff" color="#ffffff" /> : <Play size={28} fill="#ffffff" color="#ffffff" style={{ transform: 'translateX(2px)' }} />}
              </button>

              {/* Mobile Center: Tua 10s */}
              <button
                onClick={(e) => { e.stopPropagation(); skipTime(10); }}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', padding: '8px', filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.8))' }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 14l5-5-5-5" /><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13" />
                </svg>
                <span style={{ fontSize: '10px', fontWeight: 800, color: '#fff', fontFamily: 'monospace', lineHeight: 1 }}>10</span>
              </button>
            </div>
          )}

          {/* Bottom Bar: Timeline & Controls Chuẩn Giao Diện */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              cursor: 'default',
              pointerEvents: 'auto',
              position: 'relative',
              zIndex: 15,
            }}
          >
            {/* Progress Slider (Thanh Tiến Trình Màu Cam Rực Rỡ Căn Chuẩn Tâm + Tooltip Thời Gian Khi Hover) */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                padding: '6px 0',
                cursor: 'pointer',
              }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const percentage = Math.max(0, Math.min(1, clickX / rect.width));
                const previewTime = percentage * (duration || 0);
                setHoverTimelineTime(previewTime);
                setHoverTimelinePercent(percentage * 100);
                setIsTimelineHovered(true);
              }}
              onMouseEnter={() => setIsTimelineHovered(true)}
              onMouseLeave={() => {
                setIsTimelineHovered(false);
                setHoverTimelineTime(null);
              }}
            >
              {/* Tooltip hiển thị thời gian khi hover (Ví dụ: 15:03 / 24:10) */}
              {isTimelineHovered && hoverTimelineTime !== null && duration > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 8px)',
                    left: `${hoverTimelinePercent}%`,
                    transform: 'translateX(-50%)',
                    background: 'rgba(18, 20, 26, 0.95)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.85)',
                    borderRadius: '6px',
                    padding: '4px 9px',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                    zIndex: 35,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    userSelect: 'none',
                    letterSpacing: '0.2px',
                  }}
                >
                  <span style={{ color: '#ffffff', fontWeight: 800 }}>{formatTime(hoverTimelineTime)}</span>
                  <span style={{ color: 'rgba(255, 255, 255, 0.35)' }}>/</span>
                  <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>{formatTime(duration)}</span>
                </div>
              )}

              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                onPointerUp={(e) => (e.currentTarget as HTMLElement)?.blur()}
                onMouseUp={(e) => (e.currentTarget as HTMLElement)?.blur()}
                onTouchEnd={(e) => (e.currentTarget as HTMLElement)?.blur()}
                className="timeline-slider"
                style={{
                  width: '100%',
                  height: '5px',
                  borderRadius: '3px',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  background: `linear-gradient(to right, #ffffff 0%, #ffffff ${(currentTime / (duration || 1)) * 100}%, rgba(255, 255, 255, 0.22) ${(currentTime / (duration || 1)) * 100}%, rgba(255, 255, 255, 0.22) 100%)`,
                  accentColor: '#ffffff',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {/* Left Controls: [Play/Pause] - [Lùi 10s] - [Tua 10s] - [Âm Lượng] - [Thời Gian] (Chuẩn ảnh mẫu) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                {/* 1. Nút Play / Pause (ẩn trên mobile vì đã có ở giữa) */}
                {!isMobile && (
                <button
                  onClick={togglePlay}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    transition: 'transform 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title={isPlaying ? 'Tạm dừng (K hoặc Space)' : 'Phát (K hoặc Space)'}
                >
                  {isPlaying ? (
                    <Pause size={24} fill="#ffffff" color="#ffffff" />
                  ) : (
                    <Play size={24} fill="#ffffff" color="#ffffff" />
                  )}
                </button>
                )}

                {/* 2. Nút Lùi 10 Giây trên PC (Tăng Size Lớn) */}
                {!isMobile && (
                <button
                  onClick={() => skipTime(-10)}
                  className="desktop-only-icon"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '6px',
                    borderRadius: '8px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.2)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  title="Lùi 10 giây (J hoặc ←)"
                >
                  <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px' }}>
                    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 14L4 9l5-5" />
                      <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
                    </svg>
                    <span style={{ fontSize: '10px', fontWeight: 900, color: 'currentColor', fontFamily: 'system-ui, -apple-system, sans-serif', lineHeight: 1, marginTop: '1px' }}>10</span>
                  </div>
                </button>
                )}

                {/* 3. Nút Tua Tới 10 Giây trên PC (Tăng Size Lớn) */}
                {!isMobile && (
                <button
                  onClick={() => skipTime(10)}
                  className="desktop-only-icon"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '6px',
                    borderRadius: '8px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.2)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  title="Tua tới 10 giây (L hoặc →)"
                >
                  <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px' }}>
                    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 14l5-5-5-5" />
                      <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13" />
                    </svg>
                    <span style={{ fontSize: '10px', fontWeight: 900, color: 'currentColor', fontFamily: 'system-ui, -apple-system, sans-serif', lineHeight: 1, marginTop: '1px' }}>10</span>
                  </div>
                </button>
                )}

                {/* 4. Cụm Âm Lượng (Volume) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={toggleMute}
                    style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}
                    title={isMuted ? 'Bật âm thanh (M)' : 'Tắt tiếng (M)'}
                  >
                    {isMuted || volume === 0 ? <VolumeX size={22} color="#ef4444" /> : <Volume2 size={22} color="#ffffff" />}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeSlider}
                    className="volume-slider desktop-only-icon"
                    style={{
                      width: '60px',
                      height: '4px',
                      borderRadius: '2px',
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      background: `linear-gradient(to right, #ffffff 0%, #ffffff ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.25) ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.25) 100%)`,
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  />
                </div>

                {/* 5. Thời Lượng Phát (Timestamp) */}
                <span style={{ fontSize: '13px', color: '#ffffff', fontWeight: 600, letterSpacing: '0.3px', userSelect: 'none', marginLeft: '4px' }}>
                  {formatTime(currentTime)} <span style={{ color: 'rgba(255,255,255,0.4)', margin: '0 4px' }}>/</span> {formatTime(duration)}
                </span>
              </div>

              {/* Right Controls: Cài Đặt (Settings) & Toàn Màn Hình (Fullscreen) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {/* NÚT CÀI ĐẶT (SETTINGS POPUP: Tốc độ, Tràn viền, Tắt đèn) */}
                <div ref={settingsMenuRef} style={{ position: 'relative' }}>
                  <button
                    onClick={() => setIsSettingsMenuOpen(!isSettingsMenuOpen)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: isSettingsMenuOpen ? 'var(--primary, #0680FF)' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px',
                      transition: 'transform 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'rotate(30deg) scale(1.15)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'rotate(0deg) scale(1)')}
                    title="Cài đặt phát video"
                  >
                    <Settings size={22} color={isSettingsMenuOpen ? 'var(--primary, #0680FF)' : '#ffffff'} />
                  </button>

                  {/* Popup Menu Cài Đặt (Tối ưu không bị tràn/che trên Mobile) */}
                  {isSettingsMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 8px)',
                        right: 0,
                        background: 'rgba(18, 18, 18, 0.98)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        borderRadius: '10px',
                        padding: '10px',
                        width: '215px',
                        maxHeight: '180px',
                        overflowY: 'auto',
                        boxShadow: '0 12px 35px rgba(0,0,0,0.95)',
                        zIndex: 100,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      {/* Section 1: Tốc độ phát */}
                      <div>
                        <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase', marginBottom: '6px' }}>
                          Tốc Độ Phát
                        </div>
                        <div style={{ display: 'flex', gap: '3px' }}>
                          {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                            <button
                              key={s}
                              onClick={() => {
                                handleSpeedChange(s);
                                setIsSettingsMenuOpen(false);
                              }}
                              style={{
                                flex: 1,
                                padding: '4px 2px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 800,
                                background: playbackSpeed === s ? 'var(--primary, #0680FF)' : 'rgba(255, 255, 255, 0.08)',
                                color: '#ffffff',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                              }}
                            >
                              {s}x
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }} />

                      {/* Section 2: Bật / Tắt Đèn (Rạp Tối) */}
                      <button
                        onClick={() => {
                          toggleLights();
                          setIsSettingsMenuOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: 'transparent',
                          border: 'none',
                          color: '#ffffff',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '4px 0',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {isLightsOff ? <Sun size={14} color="var(--primary, #0680FF)" /> : <Moon size={14} color="#ffffff" />}
                          <span>Rạp tối (Tắt đèn)</span>
                        </div>
                        <span style={{ fontSize: '10px', color: isLightsOff ? 'var(--primary, #0680FF)' : '#94a3b8' }}>
                          {isLightsOff ? 'Bật' : 'Tắt'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {/* NÚT THU NHỎ VỀ GÓC (PICTURE-IN-PICTURE) */}
                {/* NÚT THU NHỎ VỀ GÓC (PICTURE-IN-PICTURE) */}
                <button
                  onClick={togglePictureInPicture}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title="Thu nhỏ video về góc màn hình (Picture-in-Picture)"
                >
                  <PictureInPicture2 size={22} color="#ffffff" />
                </button>

                {/* NÚT PHÓNG TO FULL WIDTH / CHẾ ĐỘ RẠP (THEATER MODE) */}
                {!isMobile && (
                  <button
                    onClick={toggleTheater}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: theaterActive ? 'var(--primary, #0680FF)' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px',
                      transition: 'transform 0.2s, color 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    title={theaterActive ? 'Thu nhỏ khung xem (T)' : 'Phóng to full width (T)'}
                  >
                    <RectangleHorizontal size={22} color={theaterActive ? 'var(--primary, #0680FF)' : '#ffffff'} />
                  </button>
                )}

                {/* NÚT TOÀN MÀN HÌNH (FULLSCREEN) */}
                <button
                  onClick={toggleFullscreen}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title="Toàn màn hình (F)"
                >
                  {isFullscreen ? <Minimize size={22} color="#ffffff" /> : <Maximize size={22} color="#ffffff" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KHỐI NÚT CHUYỂN TẬP TRƯỚC / TẬP SAU (NẰM DƯỚI KHUNG XEM, TRÊN CHỌN SERVER, PHÍA TAY PHẢI) */}
      <div
        className="watch-episode-nav-actions"
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '8px',
          marginTop: '8px',
          width: '100%',
        }}
      >
        {/* Nút Tập Trước */}
        {prevEpisode ? (
          <Link
            href={`/watch/${movieSlug}/tap-${prevEpisode.episodeNumber}`}
            onClick={(e) => {
              if (onSelectEpisode) {
                e.preventDefault();
                onSelectEpisode(prevEpisode.episodeNumber);
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#f8fafc',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(8px)',
              border: 'none',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.color = '#f8fafc';
            }}
            title={`Chuyển về Tập ${prevEpisode.episodeNumber}`}
          >
            <ChevronLeft size={15} />
            <span>Tập trước</span>
          </Link>
        ) : (
          <button
            disabled
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#64748b',
              background: 'rgba(255, 255, 255, 0.03)',
              border: 'none',
              opacity: 0.45,
              cursor: 'not-allowed',
            }}
            title="Đang ở tập đầu tiên"
          >
            <ChevronLeft size={15} />
            <span>Tập trước</span>
          </button>
        )}

        {/* Nút Tập Sau */}
        {nextEpisode ? (
          <Link
            href={`/watch/${movieSlug}/tap-${nextEpisode.episodeNumber}`}
            onClick={(e) => {
              if (onSelectEpisode) {
                e.preventDefault();
                onSelectEpisode(nextEpisode.episodeNumber);
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#f8fafc',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(8px)',
              border: 'none',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.color = '#f8fafc';
            }}
            title={`Chuyển tới Tập ${nextEpisode.episodeNumber}`}
          >
            <span>Tập sau</span>
            <ChevronRight size={15} />
          </Link>
        ) : (
          <button
            disabled
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#64748b',
              background: 'rgba(255, 255, 255, 0.03)',
              border: 'none',
              opacity: 0.45,
              cursor: 'not-allowed',
            }}
            title="Đang ở tập mới nhất"
          >
            <span>Tập sau</span>
            <ChevronRight size={15} />
          </button>
        )}
      </div>

      {/* KHỐI ĐỔI SERVER / CHẤT LƯỢNG HOẶC HIỆN NHÃN 1 NGUỒN PHÁT KHẢ DỤNG */}
      {availableSources && availableSources.length > 1 ? (
        <div style={{
          marginTop: '12px',
          padding: '0',
          background: 'transparent',
          borderRadius: '0',
          border: 'none',
          boxShadow: 'none',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          width: '100%',
        }}>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
            {availableSources.map((src, idx) => {
              const isSelected = selectedSource?.serverId === src.serverId || selectedSource?.streamUrl === src.streamUrl;
              return (
                <button
                  key={src.serverId || idx}
                  onClick={() => {
                    setSelectedSource(src);
                    showToast(`Đã chuyển sang: ${src.serverName}`);
                  }}
                  style={{
                    height: '34px',
                    padding: '0 16px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 800,
                    letterSpacing: '0.4px',
                    background: isSelected ? 'rgba(255, 255, 255, 0.08)' : '#1a222d',
                    color: isSelected ? 'var(--primary, #0680FF)' : '#cbd5e1',
                    border: isSelected ? '1px solid var(--primary, #0680FF)' : '1px solid rgba(255, 255, 255, 0.06)',
                    boxShadow: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textTransform: 'uppercase',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = '#283546';
                      e.currentTarget.style.color = '#ffffff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = '#1a222d';
                      e.currentTarget.style.color = '#cbd5e1';
                    }
                  }}
                >
                  {src.serverName}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={{
          marginTop: '12px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.04)',
            border: 'none',
            padding: '6px 14px',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#94a3b8',
            fontWeight: 600,
          }}>
            <span>Chỉ có 1 luồng phát khả dụng</span>
          </div>
        </div>
      )}
    </div>
  );
};
