import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Heart, List, ChevronDown, Music } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { useNavigate } from 'react-router-dom';

const Player = () => {
  const {
    currentSong,
    isPlaying,
    togglePlay,
    playNext,
    playPrevious,
    currentTime,
    duration,
    seek,
    shuffle,
    toggleShuffle,
    repeat,
    toggleRepeat,
    toggleFavorite
  } = useAudioPlayer();

  const navigate = useNavigate();
  const progressBarRef = useRef<HTMLDivElement>(null);

  const formatTime = (time: number) => {
    if (!time || isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    seek(pos * duration);
  };

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  if (!currentSong) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6">
        <Music size={64} className="text-white/20 mb-4" />
        <h2 className="text-xl font-bold mb-2">No Music Playing</h2>
        <p className="text-gray-400 mb-6">Go to your library to play some tunes.</p>
        <button onClick={() => navigate('/library')} className="bg-primary px-6 py-2 rounded-full font-bold">Open Library</button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col pt-12 px-6 pb-24 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 blur-[100px] rounded-full animate-pulse-glow pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-center mb-8 relative z-10">
        <div onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 active:scale-95 transition-transform cursor-pointer">
          <ChevronDown size={24} />
        </div>
        <div className="text-center">
          <span className="text-xs text-secondary tracking-widest uppercase mb-1 block">Now Playing</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-white/5 truncate max-w-[200px] block">
            {currentSong.album || 'Unknown Album'}
          </span>
        </div>
        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 active:scale-95 transition-transform cursor-pointer" onClick={() => navigate('/library')}>
          <List size={20} />
        </div>
      </div>

      {/* Album Art with Visualizer Ring */}
      <div className="flex-1 flex items-center justify-center relative my-4">
        <div className="relative w-64 h-64">
          {/* Visualizer Circles using CSS Borders */}
          <div className={`absolute inset-0 rounded-full border-2 border-white/10 animate-[spin_4s_linear_infinite] ${isPlaying ? 'opacity-100 play-spin' : 'opacity-30 pause-spin'}`} />
          <div className={`absolute -inset-4 rounded-full border border-dashed border-secondary/30 animate-[spin_10s_linear_infinite_reverse] ${isPlaying ? 'opacity-100' : 'opacity-30'}`} />
          <div className={`absolute -inset-8 rounded-full border border-primary/20 scale-95 animate-pulse ${isPlaying ? 'opacity-100' : 'opacity-20'}`} />

          {/* Album Cover */}
          <div className={`w-full h-full rounded-full overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.5)] border-4 border-black/50 relative z-10 transition-transform duration-[20s] ease-linear`} style={{ animation: isPlaying ? 'spin-slow 20s linear infinite' : 'none' }}>
            {currentSong.coverUrl ? (
              <img src={currentSong.coverUrl} alt="Album Art" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                <Music size={48} className="text-white/30" />
              </div>
            )}
            {/* Center Hole for Vinyl look */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-[#1a1a1a] rounded-full border border-white/10" />
          </div>
        </div>
      </div>

      {/* Song Info */}
      <div className="mb-8 relative z-10 glass-panel p-6 rounded-3xl border-t border-white/10">
        <div className="flex justify-between items-end mb-6">
          <div className="overflow-hidden">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-1 truncate">
              {currentSong.title}
            </h2>
            <p className="text-primary text-lg truncate">{currentSong.artist}</p>
          </div>
          <Heart
            className={`mb-1 cursor-pointer transition-colors ${currentSong.isFavorite ? 'text-accent fill-accent' : 'text-gray-400'}`}
            onClick={() => toggleFavorite(currentSong)}
          />
        </div>

        {/* Waveform Visualizer Mock (CSS only for now) */}
        <div className="flex items-center justify-between h-8 mb-6 gap-1 px-2">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="w-1 bg-gradient-to-t from-secondary to-primary rounded-full transition-all duration-300"
              style={{
                height: isPlaying ? `${Math.max(20, Math.random() * 100)}%` : '10%',
                opacity: 0.8,
                animationDelay: `${i * 0.05}s`
              }}
            />
          ))}
        </div>

        {/* Progress Bar */}
        <div className="mb-2">
          <div
            ref={progressBarRef}
            onClick={handleSeek}
            className="h-1.5 w-full bg-white/10 rounded-full relative cursor-pointer overflow-hidden group"
          >
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-secondary rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-2 font-mono">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center mt-6">
          <Shuffle
            size={20}
            className={`transition-colors cursor-pointer ${shuffle ? 'text-accent' : 'text-muted-foreground'}`}
            onClick={toggleShuffle}
          />

          <div className="flex items-center gap-6">
            <SkipBack size={28} className="text-white hover:text-secondary transition-colors cursor-pointer" onClick={playPrevious} />

            <div
              onClick={togglePlay}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_4px_20px_rgba(192,38,211,0.4)] cursor-pointer hover:scale-105 active:scale-95 transition-all"
            >
              {isPlaying ? (
                <Pause size={28} fill="white" className="text-white" />
              ) : (
                <Play size={28} fill="white" className="text-white ml-1" />
              )}
            </div>

            <SkipForward size={28} className="text-white hover:text-secondary transition-colors cursor-pointer" onClick={playNext} />
          </div>

          <Repeat
            size={20}
            className={`transition-colors cursor-pointer ${repeat !== 'off' ? 'text-accent' : 'text-muted-foreground'}`}
            onClick={toggleRepeat}
          />
        </div>
      </div>
    </div>
  );
};

export default Player;