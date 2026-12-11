import React from 'react';
import { RotateCcw, SkipBack, RotateCw, Play, Pause, SkipForward, Loader2, Music2, RefreshCw, AlertCircle, VolumeX } from 'lucide-react';

interface SongAudioPlayerProps {
  duration: number;
  currentTime: number;
  formatTime: (seconds: number) => string;
  isDragging: boolean;
  handleProgressClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  handleProgressMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
  handleProgressMouseMove: (e: React.MouseEvent<HTMLDivElement>) => void;
  handleProgressMouseUp: () => void;
  isRepeating: boolean;
  toggleRepeat: () => void;
  handlePrevious: () => void;
  skipBackward10: () => void;
  togglePlayPause: () => void;
  isLoading: boolean;
  isBuffering?: boolean;
  isSlowConnection?: boolean;
  hasAudio?: boolean;
  hasError: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  isPlaying: boolean;
  skipForward10: () => void;
  handleNext: () => void;
  handleMusicPage: () => void;
  isNavigatingToAudioLab: boolean;
  zoneColor: string;
  darkenColor: (color: string, amount: number) => string;
  historyAudioRefs: React.MutableRefObject<{ [key: string]: HTMLAudioElement | null }>;
  setHistoryAudioStates?: React.Dispatch<React.SetStateAction<{ [key: string]: { isPlaying: boolean; isBuffering?: boolean; hasError?: boolean; currentTime: number; duration: number } }>>;
}

export const SongAudioPlayer: React.FC<SongAudioPlayerProps> = ({
  duration,
  currentTime,
  formatTime,
  isDragging,
  handleProgressClick,
  handleProgressMouseDown,
  handleProgressMouseMove,
  handleProgressMouseUp,
  isRepeating,
  toggleRepeat,
  handlePrevious,
  skipBackward10,
  togglePlayPause,
  isLoading,
  isBuffering = false,
  isSlowConnection = false,
  hasAudio = true,
  hasError,
  errorMessage,
  onRetry,
  isPlaying,
  skipForward10,
  handleNext,
  handleMusicPage,
  isNavigatingToAudioLab,
  zoneColor,
  historyAudioRefs,
  setHistoryAudioStates,
}) => {
  const showBuffering = isLoading || isBuffering;

  return (
    <div className="fixed bottom-0 left-0 right-0 px-6 modal-bottom-safe bg-white border-t border-gray-100 z-[100]">
      {/* Live Status Strip — makes loading vs. slow network vs. failed vs. no audio unmistakable */}
      {!hasAudio ? (
        <div className="flex items-center justify-center gap-1.5 pt-2 pb-1 text-[11px] font-medium text-gray-400">
          <VolumeX className="w-3.5 h-3.5" />
          <span>No audio uploaded for this song yet</span>
        </div>
      ) : hasError ? (
        <div className="flex items-center justify-center gap-2 pt-2 pb-1 text-[11px] font-semibold text-rose-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{errorMessage || 'Audio failed to load'}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : showBuffering ? (
        <div className="flex items-center justify-center gap-2 pt-2 pb-1 text-[11px] font-semibold text-purple-700">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>
            {isSlowConnection
              ? 'Still loading audio (slow connection)...'
              : currentTime > 0
                ? 'Buffering audio...'
                : 'Loading audio...'}
          </span>
          {isSlowConnection && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 transition-colors shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : null}

      {/* Progress Bar */}
      <div className="mb-2 pt-1">
        <div
          className="progress-bar w-full h-1 bg-gray-300 rounded-full relative cursor-pointer hover:h-1.5 transition-all duration-200 select-none touch-optimized overflow-visible"
          onClick={handleProgressClick}
          onMouseDown={handleProgressMouseDown}
          onMouseMove={handleProgressMouseMove}
          onMouseUp={handleProgressMouseUp}
        >
          {showBuffering && duration === 0 ? (
            <div
              className="h-full rounded-full animate-pulse opacity-60"
              style={{ width: '35%', backgroundColor: zoneColor }}
            />
          ) : (
            <div
              className="h-full bg-gray-600 rounded-full relative transition-all duration-200"
              style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' }}
            >
              <div
                className={`absolute right-0 top-1/2 transform -translate-y-1/2 rounded-full transition-all duration-200 ${
                  isDragging ? 'w-4 h-4 bg-blue-600' : 'w-3 h-3 bg-gray-600 hover:w-4 hover:h-4'
                }`}
              />
            </div>
          )}
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-gray-600 text-xs">{formatTime(currentTime)}</span>
          <span className="text-gray-600 text-xs">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex items-center justify-evenly px-2">
        {/* Repeat Button */}
        <button
          onClick={toggleRepeat}
          className={`w-5 h-5 flex items-center justify-center transition-colors ${isRepeating ? 'text-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
          title={isRepeating ? 'Disable repeat' : 'Enable repeat'}
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isRepeating ? 'text-blue-600' : ''}`} />
        </button>

        {/* Previous Track */}
        <button
          onClick={handlePrevious}
          className="w-5 h-5 flex items-center justify-center hover:text-gray-800 transition-colors"
        >
          <SkipBack className="w-4 h-4 text-gray-600 fill-gray-600" />
        </button>

        {/* 10 Second Backward */}
        <button
          onClick={skipBackward10}
          className="relative w-4 h-4 flex items-center justify-center hover:text-gray-800 transition-colors"
          title="Skip backward 10 seconds"
        >
          <RotateCcw className="w-3 h-3 text-gray-600" />
          <span className="absolute text-[4px] text-gray-600 font-bold leading-none top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">10</span>
        </button>

        {/* Center Play/Pause/Retry Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            if (!hasAudio) return;

            // Stop any active history playback
            Object.keys(historyAudioRefs.current).forEach(id => {
              if (historyAudioRefs.current[id]) {
                historyAudioRefs.current[id]!.pause();
                setHistoryAudioStates?.(prev => ({
                  ...prev,
                  [id]: { ...prev[id], isPlaying: false, isBuffering: false }
                }));
              }
            });

            if (hasError && onRetry) {
              onRetry();
            } else {
              togglePlayPause();
            }
          }}
          disabled={!hasAudio}
          className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 flex-shrink-0 ${
            !hasAudio ? 'opacity-40 cursor-not-allowed' : 'hover:scale-105 active:scale-95'
          }`}
          style={{
            backgroundColor: hasError ? '#e11d48' : zoneColor,
            boxShadow: `0 4px 12px ${hasError ? '#e11d4840' : `${zoneColor}40`}`
          }}
          title={!hasAudio ? 'No audio available' : hasError ? 'Tap to retry audio' : showBuffering ? 'Loading audio...' : isPlaying ? 'Pause' : 'Play'}
        >
          {showBuffering ? (
            <Loader2 className="w-4 h-4 text-white animate-spin" />
          ) : hasError ? (
            <RefreshCw className="w-4 h-4 text-white" />
          ) : isPlaying ? (
            <Pause className="w-4 h-4 text-white" />
          ) : (
            <Play className="w-4 h-4 text-white ml-0.5" />
          )}
        </button>

        {/* 10 Second Forward */}
        <button
          onClick={skipForward10}
          className="relative w-4 h-4 flex items-center justify-center hover:text-gray-800 transition-colors"
          title="Skip forward 10 seconds"
        >
          <RotateCw className="w-3 h-3 text-gray-600" />
          <span className="absolute text-[4px] text-gray-600 font-bold leading-none top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">10</span>
        </button>

        {/* Next Track */}
        <button
          onClick={handleNext}
          className="w-5 h-5 flex items-center justify-center hover:text-gray-800 transition-colors"
        >
          <SkipForward className="w-4 h-4 text-gray-600 fill-gray-600" />
        </button>

        {/* Music Page Button */}
        <button
          onClick={handleMusicPage}
          disabled={isNavigatingToAudioLab}
          className="w-5 h-5 flex items-center justify-center text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
        >
          {isNavigatingToAudioLab ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Music2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};

export default SongAudioPlayer;
