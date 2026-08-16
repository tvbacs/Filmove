'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import { Episode, EpisodeSource } from '@/types/movie';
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
  X
} from 'lucide-react';

interface VideoPlayerProps {
  movieSlug?: string;
  movieTitle?: string;
  posterUrl?: string;
  episode?: Episode;
  sources?: EpisodeSource[];
  episodeTitle?: string;
  onNextEpisode?: () => void;
  hasNextEpisode?: boolean;
  isTheaterMode?: boolean;
  onToggleTheaterMode?: () => void;
}

const DEFAULT_SOURCES: EpisodeSource[] = [];

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  movieSlug = '',
  movieTitle = '',
  posterUrl = '',
  episode,
  sources,
  episodeTitle,
  onNextEpisode,
  hasNextEpisode = false,
  isTheaterMode,
  onToggleTheaterMode,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const { saveWatchProgress, addCultivationExp, showToast, watchHistory, triggerResumeToast } = useUser();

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
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLightsOff, setIsLightsOff] = useState(false);
  const [internalTheater, setInternalTheater] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [hasAwardedExp, setHasAwardedExp] = useState(false);
  const [qualities, setQualities] = useState<{ label: string; height: number; levelIndex: number }[]>([
    { label: 'Tự động (Auto)', height: 0, levelIndex: -1 },
  ]);
  const [selectedQualityIndex, setSelectedQualityIndex] = useState<number>(-1);
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);
  const settingsMenuRef = useRef<HTMLDivElement>(null);
  const [fitMode, setFitMode] = useState<'contain' | 'cover'>('contain');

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

  // Kiểm tra lịch sử xem để hiện popup "Tiếp tục xem / Xem từ đầu" DUY NHẤT 1 LẦN khi vào tập phim
  useEffect(() => {
    if (!movieSlug || !episode?.episodeNumber) {
      setResumePrompt(null);
      return;
    }

    const currentKey = `${movieSlug}-ep-${episode.episodeNumber}`;
    if (hasPromptedResumeRef.current === currentKey) {
      return; // Đã kiểm tra trong phiên xem này rồi, không hiện lại khi tua!
    }
    hasPromptedResumeRef.current = currentKey;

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

    if (existing && existing.currentTimeSeconds > 15 && (!existing.durationSeconds || existing.currentTimeSeconds < existing.durationSeconds - 25)) {
      const mins = Math.floor(existing.currentTimeSeconds / 60);
      const secs = existing.currentTimeSeconds % 60;
      const formatted = `${mins} phút ${secs < 10 ? '0' : ''}${secs}s`;

      setResumePrompt({
        savedTime: existing.currentTimeSeconds,
        formattedTime: formatted,
      });

      const timer = setTimeout(() => {
        setResumePrompt(null);
      }, 12000);

      return () => clearTimeout(timer);
    } else {
      setResumePrompt(null);
    }
  }, [movieSlug, episode?.episodeNumber]);

  // Theo dõi phiên xem phim để lưu và đẩy thông báo Resume Toast khi người dùng thoát ra ngoài
  const watchSessionRef = useRef({
    movieSlug,
    movieTitle,
    posterUrl,
    episodeNumber: episode?.episodeNumber || 1,
    currentTime: 0,
    duration: 0,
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
      currentTime,
      duration,
    };
  }, [movieSlug, movieTitle, posterUrl, episode?.episodeNumber, currentTime, duration]);

  // CHỈ CHẠY 1 LẦN DUY NHẤT KHI COMPONENT THỰC SỰ UNMOUNT (Người dùng thoát trang)
  useEffect(() => {
    return () => {
      const s = watchSessionRef.current;
      if (s.movieSlug && s.episodeNumber && s.currentTime > 8 && (!s.duration || s.currentTime < s.duration - 15)) {
        const item = {
          movieId: s.movieSlug,
          movieSlug: s.movieSlug,
          movieTitle: s.movieTitle,
          posterUrl: s.posterUrl,
          episodeNumber: s.episodeNumber,
          currentTimeSeconds: Math.floor(s.currentTime),
          durationSeconds: Math.floor(s.duration),
          lastWatchedAt: new Date().toISOString(),
        };
        saveWatchProgressRef.current(item);
        triggerResumeToastRef.current(item);
      }
    };
  }, []);

  useEffect(() => {
    if (availableSources && availableSources[0]) {
      setSelectedSource(availableSources[0]);
    }
  }, [episode?.id, episode?.episodeNumber, episode?.videoUrl, sources]);

  // Initialize HLS stream on video element with buffering detection and recovery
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
      if (seekTime > 0) {
        try {
          video.currentTime = seekTime;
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
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        manifestLoadingTimeOut: 12000,
        manifestLoadingMaxRetry: 4,
        levelLoadingTimeOut: 12000,
        levelLoadingMaxRetry: 4,
        fragLoadingTimeOut: 15000,
        fragLoadingMaxRetry: 4,
      });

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
              console.warn('HLS Network error, recovering...', data);
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.warn('HLS Media error, recovering...', data);
              hls.recoverMediaError();
              break;
            default:
              console.error('Fatal HLS error, fallback to direct src:', data);
              clearTimeout(bufferSafetyTimer);
              setIsBuffering(false);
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
    if (selectedSource?.streamUrl) {
      if (prevSourceUrlRef.current && prevSourceUrlRef.current !== selectedSource.streamUrl) {
        // Đổi server / đổi Thuyết Minh / Vietsub: giữ nguyên tiến độ đang xem dở
        const currentTimePos = videoRef.current ? videoRef.current.currentTime : 0;
        const wasPlaying = isPlaying;
        loadStream(selectedSource.streamUrl, currentTimePos, wasPlaying);
      } else {
        loadStream(selectedSource.streamUrl);
      }
      prevSourceUrlRef.current = selectedSource.streamUrl;
    }
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [selectedSource, loadStream]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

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

  // Video Time Update & Cultivation EXP Tracker
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    setCurrentTime(video.currentTime);

    // Lưu lịch sử xem định kỳ 10 giây/lần (throttle chuẩn, tránh spam re-render)
    const currentSec = Math.floor(video.currentTime);
    if (movieSlug && episode && currentSec > 0 && currentSec % 10 === 0 && lastSavedSecondRef.current !== currentSec) {
      lastSavedSecondRef.current = currentSec;
      saveWatchProgressRef.current({
        movieId: movieSlug,
        movieSlug,
        movieTitle,
        posterUrl,
        episodeNumber: episode.episodeNumber,
        currentTimeSeconds: currentSec,
        durationSeconds: Math.floor(video.duration || episode.durationSeconds || 0),
        lastWatchedAt: new Date().toISOString(),
      });
    }

    // Award +30 Tu Vi EXP after watching 60 seconds of video
    if (!hasAwardedExp && video.currentTime > 60) {
      setHasAwardedExp(true);
      addCultivationExp(30, `Đã xem tập phim "${movieTitle}"`);
    }
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (video) {
      setDuration(video.duration);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(console.error);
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
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const changeVolume = (delta: number) => {
    const video = videoRef.current;
    if (!video) return;
    const newVol = Math.max(0, Math.min(1, volume + delta));
    video.volume = newVol;
    setVolume(newVol);
    if (newVol > 0 && isMuted) {
      video.muted = false;
      setIsMuted(false);
    }
  };

  const handleVolumeSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    const video = videoRef.current;
    if (!video) return;
    video.volume = val;
    setVolume(val);
    if (val === 0) {
      video.muted = true;
      setIsMuted(true);
    } else if (isMuted) {
      video.muted = false;
      setIsMuted(false);
    }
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

  // Xử lý chạm/nhấp vào bất kỳ khoảng trống nào để ẩn/hiện điều khiển
  const handleContainerTap = (e: React.MouseEvent | React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('a') ||
      target.closest('.settings-popover')
    ) {
      return;
    }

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
    if (isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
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
            <Sun size={15} color="#f59e0b" />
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
          borderRadius: isFullscreen ? 0 : '14px',
          overflow: 'hidden',
          border: 'none',
          boxShadow: isLightsOff 
            ? '0 0 100px rgba(0, 0, 0, 1)' 
            : 'none',
          aspectRatio: theaterActive ? '21/9' : '16/9',
          maxHeight: theaterActive ? 'calc(100vh - 180px)' : 'none',
          minHeight: theaterActive ? '440px' : 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          onClick={handleContainerTap}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onCanPlay={() => setIsBuffering(false)}
          onSeeking={() => setIsBuffering(true)}
          onSeeked={() => setIsBuffering(false)}
          onLoadStart={() => setIsBuffering(true)}
          onLoadedData={() => setIsBuffering(false)}
          onEnded={() => {
            setIsPlaying(false);
            setIsBuffering(false);
            if (hasNextEpisode && onNextEpisode) onNextEpisode();
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: fitMode,
            cursor: 'pointer',
            transition: 'object-fit 0.2s ease',
          }}
          playsInline
        />

        {/* Buffering & Loading Spinner (Khi loading làm tối nhẹ nền video để nổi bật vòng xoay đỏ ở giữa) */}
        {isBuffering && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 15,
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
                borderTopColor: '#f59e0b',
                borderRightColor: '#f59e0b',
                animation: 'spin 0.75s linear infinite',
                filter: 'drop-shadow(0 0 14px rgba(245, 158, 11, 0.9))',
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
              background: 'rgba(15, 15, 15, 0.95)',
              border: '1px solid rgba(245, 158, 11, 0.5)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.85), 0 0 15px rgba(245,158,11,0.2)',
              borderRadius: '10px',
              padding: '12px 18px',
              zIndex: 35,
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              backdropFilter: 'blur(12px)',
              animation: 'fadeIn 0.3s ease-out',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                background: 'rgba(245, 158, 11, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <History size={16} color="#f59e0b" />
              </div>
              <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: 600 }}>
                Bạn đã xem đến <span style={{ color: '#f59e0b', fontWeight: 800 }}>{resumePrompt.formattedTime}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: '#000',
                  border: 'none',
                  padding: '7px 14px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  boxShadow: '0 2px 10px rgba(245, 158, 11, 0.4)',
                }}
              >
                <Play size={13} fill="#000" color="#000" />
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
                  background: 'rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '7px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <RotateCcw size={13} />
                <span>Xem Từ Đầu</span>
              </button>

              <button
                onClick={() => setResumePrompt(null)}
                style={{
                  background: 'transparent',
                  color: '#94a3b8',
                  border: 'none',
                  padding: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Đóng"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}



        {/* Controls Overlay (Click nền trống để ẩn/hiện điều khiển) */}
        <div 
          onClick={handleContainerTap}
          style={{
            position: 'absolute',
            inset: 0,
            background: showControls || !isPlaying ? 'linear-gradient(to top, rgba(0, 0, 0, 0.9) 0%, rgba(0,0,0,0.15) 30%, transparent 60%, rgba(0,0,0,0.6) 100%)' : 'transparent',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '16px',
            opacity: showControls || !isPlaying ? 1 : 0,
            transition: 'opacity 0.3s ease',
            pointerEvents: showControls || !isPlaying ? 'auto' : 'none',
            zIndex: 10,
            cursor: 'pointer',
          }}
        >
          {/* Top Bar: Movie Title */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
                {movieTitle} {episode ? `- Tập ${episode.episodeNumber}` : ''}
              </h3>
            </div>
          </div>

          {/* Khoảng trống giữa video + Center Controls cho Mobile */}
          <div 
            onClick={handleContainerTap}
            style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px' }}
          >
            {isMobile && (
              <>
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
                  style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#ffffff', cursor: 'pointer', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)', filter: 'drop-shadow(0 4px 16px rgba(0,0,0,0.8))' }}
                >
                  {isPlaying ? <Pause size={26} fill="#ffffff" color="#ffffff" /> : <Play size={26} fill="#ffffff" color="#ffffff" />}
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
              </>
            )}
          </div>

          {/* Bottom Bar: Timeline & Controls Chuẩn Giao Diện */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', flexDirection: 'column', gap: '8px', cursor: 'default' }}
          >
            {/* Progress Slider (Thanh Tiến Trình Đỏ Chuẩn Rạp Phim) */}
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="video-slider"
              style={{
                width: '100%',
                height: '4px',
                borderRadius: '2px',
                appearance: 'none',
                background: `linear-gradient(to right, #ffffff 0%, #ffffff ${(currentTime / (duration || 1)) * 100}%, rgba(255,255,255,0.25) ${(currentTime / (duration || 1)) * 100}%, rgba(255,255,255,0.25) 100%)`,
                outline: 'none',
                cursor: 'pointer',
              }}
            />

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
                    <Pause size={22} fill="#ffffff" color="#ffffff" />
                  ) : (
                    <Play size={22} fill="#ffffff" color="#ffffff" />
                  )}
                </button>
                )}

                {/* 2. Nút Lùi 10 Giây (ẩn trên mobile) */}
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
                    padding: '4px',
                    transition: 'transform 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title="Lùi 10 giây (J hoặc ←)"
                >
                  <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '26px', height: '26px' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 14L4 9l5-5" />
                      <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
                    </svg>
                    <span style={{ fontSize: '8px', fontWeight: 900, color: '#ffffff', fontFamily: 'monospace', lineHeight: 1, marginTop: '1px' }}>10</span>
                  </div>
                </button>
                )}

                {/* 3. Nút Tua Tới 10 Giây (ẩn trên mobile) */}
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
                    padding: '4px',
                    transition: 'transform 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title="Tua tới 10 giây (L hoặc →)"
                >
                  <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '26px', height: '26px' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 14l5-5-5-5" />
                      <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13" />
                    </svg>
                    <span style={{ fontSize: '8px', fontWeight: 900, color: '#ffffff', fontFamily: 'monospace', lineHeight: 1, marginTop: '1px' }}>10</span>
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
                    className="video-slider desktop-only-icon"
                    style={{
                      width: '60px',
                      height: '4px',
                      borderRadius: '2px',
                      appearance: 'none',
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
                      color: isSettingsMenuOpen ? '#f59e0b' : '#ffffff',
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
                    <Settings size={22} color={isSettingsMenuOpen ? '#f59e0b' : '#ffffff'} />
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
                                background: playbackSpeed === s ? '#f59e0b' : 'rgba(255, 255, 255, 0.08)',
                                color: playbackSpeed === s ? '#000000' : '#ffffff',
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
                          {isLightsOff ? <Sun size={14} color="#f59e0b" /> : <Moon size={14} color="#f59e0b" />}
                          <span>Rạp tối (Tắt đèn)</span>
                        </div>
                        <span style={{ fontSize: '10px', color: isLightsOff ? '#f59e0b' : '#94a3b8' }}>
                          {isLightsOff ? 'Bật' : 'Tắt'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>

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

      {/* KHỐI ĐỔI SERVER / CHẤT LƯỢNG (CHUẨN GIAO DIỆN HH3D: 1080P V1, 1080P V2, 4K V1,...) */}
      {availableSources && availableSources.length > 1 && (
        <div style={{
          marginTop: '32px',
          padding: '10px 14px',
          background: '#121212',
          borderRadius: '8px',
          border: 'none',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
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
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontWeight: 700,
                    letterSpacing: '0.4px',
                    background: isSelected ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1d3b58',
                    color: isSelected ? '#000000' : '#ffffff',
                    border: 'none',
                    boxShadow: isSelected ? '0 2px 12px rgba(245, 158, 11, 0.55)' : '0 2px 6px rgba(0, 0, 0, 0.35)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textTransform: 'uppercase',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = '#274e74';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = '#1d3b58';
                    }
                  }}
                >
                  {src.serverName}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
