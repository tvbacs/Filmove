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

const DEFAULT_SOURCES: EpisodeSource[] = [
  { serverId: 'sv-1080', serverName: 'Full HD 1080p', type: 'hls', quality: '1080p', streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
  { serverId: 'sv-720', serverName: 'HD 720p', type: 'hls', quality: '720p', streamUrl: 'https://bitdash-a.akamaihd.net/content/MI201109210084_1/m3u8s/f08e80da-bf1d-4e3d-8899-f0f6155f6efa.m3u8' },
  { serverId: 'sv-backup', serverName: 'Dự Phòng', type: 'hls', quality: '1080p', streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8' },
];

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

  const { saveWatchProgress, addCultivationExp, showToast, watchHistory } = useUser();

  // Nguồn phát thực tế của tập phim (Không hardcode 4K nếu phim không có)
  const availableSources: EpisodeSource[] = (sources && sources.length > 0)
    ? sources
    : (episode?.sources && episode.sources.length > 0)
      ? episode.sources
      : [
          {
            serverId: 'sv-main',
            serverName: 'Server Chuẩn (Full HD)',
            type: 'hls',
            quality: '1080p',
            streamUrl: episode?.videoUrl || 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
          },
        ];

  const [selectedSource, setSelectedSource] = useState<EpisodeSource>(availableSources[0]);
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

    // Save history periodically every 5s if movie info exists
    if (movieSlug && episode && Math.floor(video.currentTime) % 5 === 0) {
      saveWatchProgress({
        movieId: movieSlug,
        movieSlug,
        movieTitle,
        posterUrl,
        episodeNumber: episode.episodeNumber,
        currentTimeSeconds: Math.floor(video.currentTime),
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
          backgroundColor: '#000',
          borderRadius: isFullscreen ? 0 : 'var(--radius-lg)',
          overflow: 'hidden',
          border: 'none',
          boxShadow: isLightsOff 
            ? '0 0 100px rgba(0, 0, 0, 1), 0 0 50px rgba(245, 158, 11, 0.35)' 
            : '0 12px 36px rgba(0, 0, 0, 0.7)',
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

        {/* Buffering & Loading Spinner (Khi mạng lag / Đang tải dữ liệu) */}
        {isBuffering && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 15,
              pointerEvents: 'none',
              animation: 'fadeIn 0.2s ease-out',
              gap: '14px',
            }}
          >
            {/* Dual Ring Glowing Spinner */}
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                border: '3px solid rgba(245, 158, 11, 0.2)',
                borderTopColor: '#f59e0b',
                borderRightColor: '#f59e0b',
                animation: 'spin 0.75s linear infinite',
                boxShadow: '0 0 25px rgba(245, 158, 11, 0.5)',
              }}
            />
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#ffffff',
                background: 'rgba(0, 0, 0, 0.8)',
                padding: '5px 14px',
                borderRadius: '999px',
                letterSpacing: '0.3px',
                backdropFilter: 'blur(8px)',
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.6)',
              }}
            >
              Đang tải dữ liệu...
            </div>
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
                    videoRef.current.currentTime = resumePrompt.savedTime;
                    videoRef.current.play().catch(() => {});
                    setIsPlaying(true);
                    showToast(`Tiếp tục xem từ ${resumePrompt.formattedTime}`);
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
                    videoRef.current.currentTime = 0;
                    videoRef.current.play().catch(() => {});
                    setIsPlaying(true);
                  }
                  setResumePrompt(null);
                  showToast('Xem lại từ đầu (00:00)');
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

          {/* CỤM NÚT TRUNG TÂM: [LÙI 10S] - [PLAY / PAUSE] - [TUA 10S] (CHUẨN ẢNH MẪU) */}
          <div 
            onClick={handleContainerTap}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(28px, 10vw, 70px)',
              flex: 1,
              width: '100%',
              userSelect: 'none',
            }}
          >
            {/* 1. Nút Lùi 10 Giây */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                skipTime(-10);
              }}
              style={{
                background: 'rgba(0, 0, 0, 0.45)',
                border: 'none',
                borderRadius: '50%',
                width: '54px',
                height: '54px',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.15s, background 0.15s',
                boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
                backdropFilter: 'blur(6px)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              title="Lùi 10 giây (J hoặc ←)"
            >
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <RotateCcw size={32} color="#ffffff" strokeWidth={2.4} />
                <span style={{
                  position: 'absolute',
                  fontSize: '11px',
                  fontWeight: 900,
                  color: '#ffffff',
                  top: '9px',
                  fontFamily: 'monospace',
                }}>
                  10
                </span>
              </div>
            </button>

            {/* 2. Nút Play / Pause Lớn ở Trung Tâm */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: '#ffffff',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 35px rgba(255, 255, 255, 0.5), 0 4px 24px rgba(0, 0, 0, 0.8)',
                cursor: 'pointer',
                transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.12)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              title={isPlaying ? 'Tạm dừng (K hoặc Space)' : 'Phát (K hoặc Space)'}
            >
              {isPlaying ? (
                <Pause size={30} fill="#000000" color="#000000" />
              ) : (
                <Play size={30} fill="#000000" color="#000000" style={{ marginLeft: '4px' }} />
              )}
            </button>

            {/* 3. Nút Tua Tới 10 Giây */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                skipTime(10);
              }}
              style={{
                background: 'rgba(0, 0, 0, 0.45)',
                border: 'none',
                borderRadius: '50%',
                width: '54px',
                height: '54px',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.15s, background 0.15s',
                boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
                backdropFilter: 'blur(6px)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              title="Tua tới 10 giây (L hoặc →)"
            >
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <RotateCw size={32} color="#ffffff" strokeWidth={2.4} />
                <span style={{
                  position: 'absolute',
                  fontSize: '11px',
                  fontWeight: 900,
                  color: '#ffffff',
                  top: '9px',
                  fontFamily: 'monospace',
                }}>
                  10
                </span>
              </div>
            </button>
          </div>

          {/* Bottom Bar: Timeline & Controls Tinh Gọn */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', flexDirection: 'column', gap: '10px', cursor: 'default' }}
          >
            {/* Progress Slider (Thanh Tiến Trình Trắng Tinh Khôi) */}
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
                background: `linear-gradient(to right, #ffffff 0%, #ffffff ${(currentTime / (duration || 1)) * 100}%, rgba(255,255,255,0.25) ${(currentTime / (duration || 1)) * 100}%, rgba(255,255,255,0.25) 100%)`,
                outline: 'none',
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {/* Left Controls: Âm lượng & Thời lượng phát */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Volume Button */}
                <button
                  onClick={toggleMute}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  title={isMuted ? 'Bật âm thanh (M)' : 'Tắt tiếng (M)'}
                >
                  {isMuted || volume === 0 ? <VolumeX size={22} color="#ffffff" /> : <Volume2 size={22} color="#ffffff" />}
                </button>

                {/* Volume Slider on Desktop */}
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
                    background: `linear-gradient(to right, #ffffff 0%, #ffffff ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.25) ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.25) 100%)`,
                    outline: 'none',
                  }}
                />

                {/* Timestamp */}
                <span style={{ fontSize: '13px', color: '#ffffff', fontWeight: 600, letterSpacing: '0.3px' }}>
                  {formatTime(currentTime)} / {formatTime(duration)}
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

                      {/* Section 2: Độ Phân Giải / Chất Lượng Thực */}
                      {qualities && qualities.length > 1 && (
                        <>
                          <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }} />
                          <div>
                            <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase', marginBottom: '6px' }}>
                              Chất Lượng Video
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', maxHeight: '110px', overflowY: 'auto' }}>
                              {qualities.map((q) => (
                                <button
                                  key={q.levelIndex}
                                  onClick={() => handleQualityChange(q.levelIndex, q.label)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '5px 8px',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: selectedQualityIndex === q.levelIndex ? 800 : 600,
                                    background: selectedQualityIndex === q.levelIndex ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255, 255, 255, 0.05)',
                                    color: selectedQualityIndex === q.levelIndex ? '#f59e0b' : '#ffffff',
                                    border: 'none',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  <span>{q.label}</span>
                                  {selectedQualityIndex === q.levelIndex && <Check size={12} color="#f59e0b" />}
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {/* Section: Đổi Server Phát (Multi-Source / Multi-Server) */}
                      {availableSources && availableSources.length > 1 && (
                        <>
                          <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }} />
                          <div>
                            <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase', marginBottom: '6px' }}>
                              Đổi Server Phát ({availableSources.length})
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', maxHeight: '110px', overflowY: 'auto' }}>
                              {availableSources.map((s, idx) => {
                                const isCurrent = selectedSource?.streamUrl === s.streamUrl || selectedSource?.serverId === s.serverId;
                                return (
                                  <button
                                    key={s.serverId || idx}
                                    onClick={() => {
                                      setSelectedSource(s);
                                      setIsSettingsMenuOpen(false);
                                      showToast(`Đã chuyển sang: ${s.serverName}`);
                                    }}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      padding: '5px 8px',
                                      borderRadius: '4px',
                                      fontSize: '11px',
                                      fontWeight: isCurrent ? 800 : 600,
                                      background: isCurrent ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255, 255, 255, 0.05)',
                                      color: isCurrent ? '#f59e0b' : '#ffffff',
                                      border: 'none',
                                      cursor: 'pointer',
                                      textAlign: 'left',
                                    }}
                                  >
                                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '160px' }}>
                                      {s.serverName}
                                    </span>
                                    {isCurrent && <Check size={12} color="#f59e0b" style={{ flexShrink: 0 }} />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </>
                      )}

                      <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }} />

                      {/* Section 3: Bật / Tắt Đèn (Rạp Tối) */}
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

      {/* 2. KHỐI CHỌN CHẤT LƯỢNG & SERVER TRỰC TIẾP (1080P, 720P, 480P, TỰ ĐỘNG, DỰ PHÒNG) */}
      <div style={{
        marginTop: '14px',
        padding: '12px 0',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
      }}>
        {/* Render danh sách các chất lượng thực tế của luồng video (1080p, 720p, 480p, Auto) */}
        {qualities && qualities.length > 1 ? (
          qualities.map((q) => {
            const isSelected = selectedQualityIndex === q.levelIndex;
            return (
              <button
                key={`quality-${q.levelIndex}`}
                onClick={() => handleQualityChange(q.levelIndex, q.label)}
                style={{
                  height: '38px',
                  padding: '0 20px',
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontWeight: 700,
                  letterSpacing: '0.3px',
                  background: isSelected ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1d3b58',
                  color: '#ffffff',
                  border: 'none',
                  boxShadow: isSelected ? '0 2px 12px rgba(245, 158, 11, 0.55)' : '0 2px 6px rgba(0, 0, 0, 0.4)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textTransform: 'uppercase',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = '#254a6e';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = '#1d3b58';
                  }
                }}
              >
                {q.label}
              </button>
            );
          })
        ) : (
          availableSources.map((src) => {
            const isSelected = selectedSource.serverId === src.serverId;
            return (
              <button
                key={src.serverId}
                onClick={() => {
                  setSelectedSource(src);
                  showToast(`Đã chuyển sang: ${src.serverName || src.quality}`);
                }}
                style={{
                  height: '38px',
                  padding: '0 20px',
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontWeight: 700,
                  letterSpacing: '0.3px',
                  background: isSelected ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#1d3b58',
                  color: '#ffffff',
                  border: 'none',
                  boxShadow: isSelected ? '0 2px 12px rgba(245, 158, 11, 0.55)' : '0 2px 6px rgba(0, 0, 0, 0.4)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textTransform: 'uppercase',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = '#254a6e';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = '#1d3b58';
                  }
                }}
              >
                {src.serverName || src.quality || '1080P'}
              </button>
            );
          })
        )}

        {/* Nút Server Dự Phòng (nếu có server dự phòng khác từ API) */}
        {availableSources.length > 1 && availableSources.map((src) => {
          if (src.serverId === selectedSource.serverId) return null;
          return (
            <button
              key={`extra-src-${src.serverId}`}
              onClick={() => {
                setSelectedSource(src);
                showToast(`Đã chuyển sang server: ${src.serverName}`);
              }}
              style={{
                height: '38px',
                padding: '0 18px',
                borderRadius: '4px',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.3px',
                background: '#1d3b58',
                color: '#94a3b8',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                textTransform: 'uppercase',
              }}
            >
              {src.serverName}
            </button>
          );
        })}
      </div>
    </div>
  );
};
