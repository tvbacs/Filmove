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
  Scan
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
  { serverId: 'sv-1080', serverName: '1080', type: 'hls', quality: '1080', streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
  { serverId: 'sv-1080-sub', serverName: '1080-', type: 'hls', quality: '1080-', streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8' },
  { serverId: 'sv-hd', serverName: 'HD', type: 'hls', quality: 'HD', streamUrl: 'https://bitdash-a.akamaihd.net/content/MI201109210084_1/m3u8s/f08e80da-bf1d-4e3d-8899-f0f6155f6efa.m3u8' },
  { serverId: 'sv-4k', serverName: '4K', type: 'hls', quality: '4K', streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
  { serverId: 'sv-4k-sub', serverName: '4K-', type: 'hls', quality: '4K-', streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8' },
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

  const { saveWatchProgress, addCultivationExp, showToast } = useUser();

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
    { label: '1080p (Full HD)', height: 1080, levelIndex: 0 },
    { label: '720p (HD)', height: 720, levelIndex: 1 },
    { label: '480p (SD)', height: 480, levelIndex: 2 },
  ]);
  const [selectedQuality, setSelectedQuality] = useState<string>('Auto');
  const [isQualityMenuOpen, setIsQualityMenuOpen] = useState(false);
  const [fitMode, setFitMode] = useState<'contain' | 'cover'>('contain');

  const theaterActive = isTheaterMode ?? internalTheater;
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const toggleFitMode = () => {
    setFitMode((prev) => {
      const next = prev === 'contain' ? 'cover' : 'contain';
      showToast(next === 'cover' ? 'Chế độ Tràn Viền (Lấp đầy viền đen trên dưới)' : 'Chế độ Chuẩn Gốc (Tỉ lệ nguyên bản)');
      return next;
    });
  };

  const toggleLights = () => {
    setIsLightsOff((prev) => {
      const next = !prev;
      showToast(next ? 'Đã tắt đèn (Nhấn phím L hoặc nhấp vào vùng tối để bật lại)' : 'Đã bật đèn');
      return next;
    });
  };

  const toggleTheater = () => {
    if (onToggleTheaterMode) {
      onToggleTheaterMode();
    } else {
      setInternalTheater((prev) => !prev);
    }
    showToast(!theaterActive ? 'Chế độ rạp chiếu phim (Mở rộng)' : 'Đã thu gọn giao diện');
  };

  useEffect(() => {
    if (availableSources && availableSources[0]) {
      setSelectedSource(availableSources[0]);
    }
  }, [episode?.id, episode?.episodeNumber, episode?.videoUrl, sources]);

  // Initialize HLS stream on video element with buffering detection and recovery
  const loadStream = useCallback((url: string) => {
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
        clearTimeout(bufferSafetyTimer);
        setIsBuffering(false);
        if (data.levels && data.levels.length > 0) {
          const list = data.levels.map((lvl, idx) => ({
            label: `${lvl.height}p ${lvl.height >= 1080 ? 'Full HD' : lvl.height >= 720 ? 'HD' : ''}`.trim(),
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

      hls.on(Hls.Events.BUFFER_STALLED, () => {
        setIsBuffering(true);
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
    }
  }, []);

  useEffect(() => {
    if (selectedSource?.streamUrl) {
      loadStream(selectedSource.streamUrl);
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

  const handleSkipIntro = () => {
    const video = videoRef.current;
    if (!video || !episode?.skipIntroSeconds) return;
    video.currentTime = episode.skipIntroSeconds;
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

  const toggleFullscreen = () => {
    const container = playerContainerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().then(() => setIsFullscreen(true)).catch(console.error);
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(console.error);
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
    if (isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isIntroSkappable = episode?.skipIntroSeconds && currentTime < episode.skipIntroSeconds;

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
          onClick={togglePlay}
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

        {/* Skip Intro Button (Thuần Trắng / Kính Mờ Tối Giản) */}
        {isIntroSkappable && (
          <button
            onClick={handleSkipIntro}
            style={{
              position: 'absolute',
              bottom: '75px',
              left: '20px',
              background: 'rgba(255, 255, 255, 0.18)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              padding: '8px 16px',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(8px)',
              zIndex: 20,
              transition: 'transform 0.2s',
            }}
          >
            <FastForward size={16} fill="#ffffff" color="#ffffff" />
            <span>Bỏ Qua Đoạn Mở Đầu (+{episode.skipIntroSeconds}s)</span>
          </button>
        )}

        {/* Dark Overlay when Paused (Lớp phủ mờ đen khi dừng) */}
        {!isPlaying && (
          <div
            onClick={togglePlay}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.55)',
              backdropFilter: 'blur(3px)',
              zIndex: 7,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            {/* Center Play Button Indicator */}
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 35px rgba(255, 255, 255, 0.5), 0 4px 24px rgba(0, 0, 0, 0.8)',
                transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.12)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <Play size={28} fill="#000000" color="#000000" style={{ marginLeft: '4px' }} />
            </div>
          </div>
        )}

        {/* Controls Overlay (Click vào nền trống để Phát/Dừng 1 click) */}
        <div 
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              togglePlay();
            }
          }}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0, 0, 0, 0.95) 0%, rgba(0,0,0,0.15) 30%, transparent 60%, rgba(0,0,0,0.6) 100%)',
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
          {/* Top Bar: Movie Title & Quality */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
                {movieTitle} {episode ? `• Tập ${episode.episodeNumber}` : ''}
              </h3>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                {episodeTitle || episode?.title || ''}
              </span>
            </div>

            {/* Quality Badge */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              background: 'rgba(0,0,0,0.75)',
              border: '1px solid rgba(255,255,255,0.2)',
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 800,
              color: '#ffffff',
              backdropFilter: 'blur(6px)',
            }}>
              <Zap size={12} fill="#ffffff" color="#ffffff" />
              <span>Chất Lượng: {selectedSource.quality}</span>
            </div>
          </div>

          {/* Spacer to allow center clicks */}
          <div 
            onClick={togglePlay}
            style={{ flex: 1, width: '100%', cursor: 'pointer' }} 
          />

          {/* Bottom Bar: Timeline & Controls (Thuần Trắng Tinh Tế) */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', flexDirection: 'column', gap: '8px', cursor: 'default' }}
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
              {/* Left Controls: Trắng 100% */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <button
                  onClick={togglePlay}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                >
                  {isPlaying ? <Pause size={20} color="#ffffff" /> : <Play size={20} fill="#ffffff" color="#ffffff" />}
                </button>

                <button
                  onClick={() => skipTime(-10)}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                  title="Lùi 10 giây (J hoặc ←)"
                >
                  <RotateCcw size={16} color="#ffffff" />
                </button>

                <button
                  onClick={() => skipTime(10)}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                  title="Tua tới 10 giây (L hoặc →)"
                >
                  <RotateCw size={16} color="#ffffff" />
                </button>

                {/* Volume */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    onClick={toggleMute}
                    style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                  >
                    {isMuted || volume === 0 ? <VolumeX size={18} color="#ffffff" /> : <Volume2 size={18} color="#ffffff" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeSlider}
                    className="video-slider"
                    style={{
                      width: '65px',
                      height: '4px',
                      borderRadius: '2px',
                      background: `linear-gradient(to right, #ffffff 0%, #ffffff ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.25) ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.25) 100%)`,
                      outline: 'none',
                    }}
                  />
                </div>

                {/* Timestamp */}
                <span style={{ fontSize: '12px', color: '#ffffff', fontWeight: 600 }}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              {/* Right Controls: Trắng 100% */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* 1. NÚT CHỌN CHẤT LƯỢNG (1080p, 720p, Auto) */}
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setIsQualityMenuOpen(!isQualityMenuOpen)}
                    style={{
                      background: isQualityMenuOpen ? 'rgba(245, 158, 11, 0.25)' : 'rgba(255, 255, 255, 0.1)',
                      border: isQualityMenuOpen ? '1px solid #f59e0b' : 'none',
                      color: isQualityMenuOpen ? '#f59e0b' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 800,
                      transition: 'all 0.2s',
                    }}
                    title="Chọn độ phân giải / chất lượng video"
                  >
                    <Settings size={13} />
                    <span>{selectedQuality.split(' ')[0]}</span>
                  </button>

                  {/* Popup Menu Danh Sách Chất Lượng */}
                  {isQualityMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '125%',
                        right: 0,
                        background: 'rgba(18, 18, 18, 0.96)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px',
                        padding: '6px',
                        minWidth: '160px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.9)',
                        zIndex: 100,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '3px',
                      }}
                    >
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 800, padding: '4px 8px', textTransform: 'uppercase' }}>
                        Độ phân giải
                      </div>
                      {qualities.map((q) => {
                        const isCurrent = selectedQuality === q.label;
                        return (
                          <button
                            key={q.label}
                            onClick={() => {
                              setSelectedQuality(q.label);
                              setIsQualityMenuOpen(false);
                              if (hlsRef.current) {
                                hlsRef.current.currentLevel = q.levelIndex;
                              }
                              showToast(`Đã chuyển sang chất lượng: ${q.label}`);
                            }}
                            style={{
                              padding: '6px 10px',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: isCurrent ? 800 : 600,
                              background: isCurrent ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                              color: isCurrent ? '#f59e0b' : '#fff',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              textAlign: 'left',
                              transition: 'background 0.15s',
                            }}
                            onMouseEnter={(e) => {
                              if (!isCurrent) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                            }}
                            onMouseLeave={(e) => {
                              if (!isCurrent) e.currentTarget.style.background = 'transparent';
                            }}
                          >
                            <span>{q.label}</span>
                            {isCurrent && <Check size={13} color="#f59e0b" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 2. Playback Speed */}
                <div style={{ display: 'flex', gap: '3px' }}>
                  {[1, 1.25, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSpeedChange(s)}
                      style={{
                        padding: '2px 6px',
                        borderRadius: '3px',
                        fontSize: '11px',
                        fontWeight: 800,
                        background: playbackSpeed === s ? '#ffffff' : 'transparent',
                        color: playbackSpeed === s ? '#000000' : 'rgba(255, 255, 255, 0.7)',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {s}x
                    </button>
                  ))}
                </div>

                {/* 3. Nút Tắt / Bật Đèn (L) */}
                <button
                  onClick={toggleLights}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: isLightsOff ? '#f59e0b' : '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    borderRadius: '4px',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title={isLightsOff ? 'Bật đèn (L)' : 'Tắt đèn (L)'}
                >
                  {isLightsOff ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#ffffff" />}
                </button>

                {/* 4. Nút Mở Rộng Rạp Chiếu (T) */}
                <button
                  onClick={toggleTheater}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: theaterActive ? '#f59e0b' : '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    borderRadius: '4px',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title={theaterActive ? 'Thu nhỏ giao diện (T)' : 'Mở rộng rạp chiếu (T)'}
                >
                  <RectangleHorizontal size={19} color={theaterActive ? '#f59e0b' : '#ffffff'} />
                </button>

                {/* 5. Nút Tràn Viền / Khử Viền Đen (Scan / Cover) */}
                <button
                  onClick={toggleFitMode}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: fitMode === 'cover' ? '#f59e0b' : '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    borderRadius: '4px',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title={fitMode === 'cover' ? 'Chuyển về chuẩn gốc 100% (Contain)' : 'Tràn viền (Lấp đầy viền trên dưới)'}
                >
                  <Scan size={18} color={fitMode === 'cover' ? '#f59e0b' : '#ffffff'} />
                </button>

                {/* 6. Nút Toàn Màn Hình (F) */}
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
                    borderRadius: '4px',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  title="Toàn màn hình (F)"
                >
                  {isFullscreen ? <Minimize size={18} color="#ffffff" /> : <Maximize size={18} color="#ffffff" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. KHỐI CHỌN CHẤT LƯỢNG (1080P V1, 1080P V2, 4K V1, 4K V2) CHUẨN MẪU */}
      <div style={{
        marginTop: '14px',
        padding: '12px 0',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
      }}>
        {availableSources.map((src) => {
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
              {src.serverName || src.quality || '1080P V1'}
            </button>
          );
        })}
      </div>
    </div>
  );
};
