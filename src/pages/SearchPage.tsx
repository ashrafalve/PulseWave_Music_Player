import { Search, Mic, Play, Pause } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import { useState, useEffect, useRef } from 'react';
import { storageService } from '@/services/storageService';
import { Song } from '@/types';
import { useAudioPlayer } from '@/context/AudioPlayerContext';

const SearchPage = () => {
  // Persist search query to localStorage
  const [query, setQuery] = useState(() => {
    return localStorage.getItem('searchQuery') || '';
  });
  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const { playSong, currentSong, isPlaying, togglePlay } = useAudioPlayer();
  const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null);
  // Persist preview URL to localStorage
  const [currentPreviewUrl, setCurrentPreviewUrl] = useState(() => {
    return localStorage.getItem('currentPreviewUrl') || null;
  });
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const previewRef = useRef<HTMLAudioElement | null>(null);

  // Save query to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('searchQuery', query);
  }, [query]);

  // Save preview URL to localStorage whenever it changes
  useEffect(() => {
    if (currentPreviewUrl) {
      localStorage.setItem('currentPreviewUrl', currentPreviewUrl);
    } else {
      localStorage.removeItem('currentPreviewUrl');
    }
  }, [currentPreviewUrl]);

  // Stop preview when navigating away or component unmounts
  useEffect(() => {
    const handleBeforeUnload = () => {
      stopPreview();
    };

    // Handle page navigation/unmount
    const handleUnload = () => {
      stopPreview();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('unload', handleUnload);

    // Cleanup on component unmount
    return () => {
      stopPreview();
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('unload', handleUnload);
    };
  }, []);

  useEffect(() => {
    storageService.getAllSongs().then(songs => setAllSongs(songs || []));
  }, []);

  /* Derived state for search results */
  const results = !query.trim()
    ? []
    : allSongs.filter(s =>
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      s.artist.toLowerCase().includes(query.toLowerCase()) ||
      s.album.toLowerCase().includes(query.toLowerCase())
    );

  const genres = [
    { name: 'Synthwave', color: 'from-purple-600 to-blue-600' },
    { name: 'Techno', color: 'from-red-500 to-orange-500' },
    { name: 'Ambient', color: 'from-teal-400 to-blue-500' },
    { name: 'Cyberpunk', color: 'from-pink-500 to-rose-500' },
    { name: 'Glitch', color: 'from-gray-700 to-gray-900' },
    { name: 'Lo-Fi', color: 'from-yellow-400 to-orange-500' },
  ];

  /* Online Search Logic */
  const [onlineResults, setOnlineResults] = useState(() => {
    try {
      const cached = localStorage.getItem('onlineResults');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);

  // Persist online results
  useEffect(() => {
    if (onlineResults.length > 0) {
      localStorage.setItem('onlineResults', JSON.stringify(onlineResults));
    }
  }, [onlineResults]);

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      if (query.trim() && navigator.onLine) {
        searchItunes(query);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [query]);

  const searchItunes = async (term: string) => {
    setIsSearchingOnline(true);
    try {
      // Free, public ID, no key needed
      const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&limit=10`);
      const data = await res.json();
      setOnlineResults(data.results || []);
    } catch (err) {
      console.error("iTunes Search failed", err);
    } finally {
      setIsSearchingOnline(false);
    }
  };

  const playPreview = (url: string, track?: { trackName: string, artistName: string, previewUrl: string, artworkUrl100: string }) => {
    // Stop library song if playing
    if (isPlaying) {
      togglePlay();
    }

    // If clicking the same song, toggle play/pause
    if (currentPreviewUrl === url && previewRef.current) {
      if (previewRef.current.paused) {
        // Resume playing
        previewRef.current.play().catch(err => {
          console.error("Preview play error:", err);
        });
        setIsPreviewPlaying(true);
      } else {
        // Pause
        previewRef.current.pause();
        setIsPreviewPlaying(false);
      }
      return;
    }

    // Stop any existing preview
    if (previewRef.current) {
      previewRef.current.pause();
      previewRef.current.currentTime = 0;
    }

    // Create new audio element
    const audio = new Audio(url);
    audio.crossOrigin = "anonymous";
    previewRef.current = audio;
    setPreviewAudio(audio);
    setCurrentPreviewUrl(url);
    setIsPreviewPlaying(true);

    audio.play().catch(err => {
      console.error("Preview play error:", err);
    });

    audio.addEventListener('ended', () => {
      setCurrentPreviewUrl(null);
      setIsPreviewPlaying(false);
    });
  };

  const stopPreview = () => {
    if (previewRef.current) {
      previewRef.current.pause();
      previewRef.current.currentTime = 0;
    }
    setCurrentPreviewUrl(null);
    setIsPreviewPlaying(false);
  };

  const pausePreview = () => {
    if (previewRef.current && !previewRef.current.paused) {
      previewRef.current.pause();
    }
  };

  return (
    <div className="pt-14 px-5 h-full overflow-y-auto no-scrollbar flex flex-col">
      {/* ... Header ... */}
      <h1 className="text-2xl font-bold text-white mb-6">Search</h1>

      <div className="relative mb-8">
        <GlassCard className="flex items-center px-4 py-3 rounded-xl border border-white/10 group focus-within:border-secondary transition-colors">
          <Search className="text-muted-foreground mr-3 group-focus-within:text-secondary" size={20} />
          <input
            type="text"
            placeholder="Artists, songs, or lyrics (Online & Local)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-white w-full placeholder:text-muted-foreground/50"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                stopPreview();
                localStorage.removeItem('searchQuery');
              }}
              className="text-gray-400 hover:text-white transition-colors mr-2"
            >
              ✕
            </button>
          )}
          <Mic className="text-muted-foreground ml-2" size={20} />
        </GlassCard>
      </div>

      {query ? (
        <div className="w-full pb-24">
          {/* Local Results */}
          <h2 className="text-lg font-semibold mb-3 text-secondary">Local Library</h2>
          {results.length === 0 && <p className="text-gray-500 mb-6 text-sm">No local matches.</p>}
          <div className="space-y-3 mb-8">
            {results.map(song => (
              <GlassCard
                key={song.id}
                onClick={() => {
                  stopPreview();
                  playSong(song);
                }}
                className="p-3 flex items-center gap-4 group cursor-pointer hover:bg-white/10"
              >
                <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                  <Play size={16} fill="white" className="text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-white">{song.title}</h4>
                  <p className="text-xs text-muted-foreground">{song.artist}</p>
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Online Results */}
          <h2 className="text-lg font-semibold mb-3 text-accent flex items-center gap-2">
            Online Results (Free Preview)
            {isSearchingOnline && <span className="animate-spin text-xs">⌛</span>}
          </h2>
          <div className="space-y-3">
            {onlineResults.map((track, i) => {
              const isPlayingThis = currentPreviewUrl === track.previewUrl && isPreviewPlaying;
              return (
                <GlassCard
                  key={i}
                  className="p-3 flex items-center gap-4 group cursor-pointer hover:bg-white/10"
                >
                  <img src={track.artworkUrl100} className="w-10 h-10 rounded-lg" alt="art" />
                  <div className="flex-1">
                    <h4 className="font-medium text-white truncate">{track.trackName}</h4>
                    <p className="text-xs text-muted-foreground">{track.artistName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => playPreview(track.previewUrl, track)}
                      className="text-xs text-accent border border-accent rounded px-2 py-1 hover:bg-accent/10 transition-colors flex items-center gap-1"
                    >
                      {isPlayingThis ? (
                        <>
                          <Pause size={14} />
                        </>
                      ) : (
                        <>
                          <Play size={14} fill="currentColor" />
                        </>
                      )}
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <h2 className="text-lg font-semibold mb-4">Browse All</h2>
          <div className="grid grid-cols-2 gap-4 pb-24 overflow-y-auto no-scrollbar flex-1">
            {/* Same Genre Cards */}
            {genres.map((genre) => (
              <div
                key={genre.name}
                className={`h-28 rounded-2xl bg-gradient-to-br ${genre.color} p-4 relative overflow-hidden group cursor-pointer shadow-lg`}
              >
                <h3 className="font-bold text-lg relative z-10">{genre.name}</h3>
                <div className="absolute right-[-10px] bottom-[-10px] w-16 h-16 bg-white/20 rounded-full blur-xl group-hover:scale-150 transition-transform" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default SearchPage;