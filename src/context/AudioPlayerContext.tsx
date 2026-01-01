import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { Song, PlayerState, RepeatMode } from '../types';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';

interface AudioPlayerContextType extends PlayerState {
    playSong: (song: Song) => void;
    togglePlay: () => void;
    playNext: () => void;
    playPrevious: () => void;
    seek: (time: number) => void;
    setVolume: (vol: number) => void;
    addToQueue: (songs: Song[]) => void;
    toggleShuffle: () => void;
    toggleRepeat: () => void;
    importFiles: (files: FileList) => Promise<void>;
    toggleFavorite: (song: Song) => Promise<void>;
}

const AudioPlayerContext = createContext<AudioPlayerContextType | null>(null);

export const useAudioPlayer = () => {
    const context = useContext(AudioPlayerContext);
    if (!context) throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
    return context;
};

export const AudioPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentSong, setCurrentSong] = useState<Song | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolumeState] = useState(1);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [queue, setQueue] = useState<Song[]>([]);
    const [shuffle, setShuffle] = useState(false);
    const [repeat, setRepeat] = useState<RepeatMode>('off');

    // Ref to hold the blob URL to revoke it later
    const currentObjectUrl = useRef<string | null>(null);

    // Load implementation
    useEffect(() => {
        const init = async () => {
            await storageService.init();
            // Load last state
            const settings = storageService.getSettings();

            if (settings.lastVolume !== undefined) {
                setVolumeState(settings.lastVolume);
                audioService.setVolume(settings.lastVolume);
            }

            if (settings.lastPlayedSongId) {
                const song = await storageService.getSong(settings.lastPlayedSongId);
                if (song) {
                    setCurrentSong(song);
                    // Setup source without playing
                    if (song.fileBlob) {
                        const src = URL.createObjectURL(song.fileBlob);
                        currentObjectUrl.current = src;
                        audioService.load(src);

                        if (settings.lastPlaybackPosition) {
                            audioService.seek(settings.lastPlaybackPosition);
                            setCurrentTime(settings.lastPlaybackPosition);
                        }
                        setIsPlaying(false);
                    }
                }
            }
        };
        init();

        // Audio Listeners
        const updateTime = () => {
            setCurrentTime(audioService.getCurrentTime());
        };
        const updateDuration = () => setDuration(audioService.getDuration());
        const onEnded = () => playNext(); // Auto play next

        audioService.on('timeupdate', updateTime);
        audioService.on('loadedmetadata', updateDuration);
        audioService.on('ended', onEnded);

        return () => {
            audioService.off('timeupdate', updateTime);
            audioService.off('loadedmetadata', updateDuration);
            audioService.off('ended', onEnded);
        };
    }, []);

    // Persist Current Song
    useEffect(() => {
        if (currentSong) {
            storageService.saveSettings({ lastPlayedSongId: currentSong.id });
        }
    }, [currentSong]);

    // Persist Time (Debounced / Interval)
    useEffect(() => {
        const interval = setInterval(() => {
            if (isPlaying) {
                storageService.saveSettings({ lastPlaybackPosition: audioService.getCurrentTime() });
            }
        }, 5000); // Save every 5 seconds

        return () => clearInterval(interval);
    }, [isPlaying]);

    const playSong = async (song: Song) => {
        // Stop any currently playing audio first
        audioService.pause();
        audioService.stop();

        // Revoke previous URL if exists
        if (currentObjectUrl.current) {
            URL.revokeObjectURL(currentObjectUrl.current);
        }

        let src = '';
        // If we have the full fileBlob
        if (song.fileBlob) {
            src = URL.createObjectURL(song.fileBlob);
            currentObjectUrl.current = src;
        } else {
            // Fallback or fetch from DB if only metadata was passed initially
            const fullSong = await storageService.getSong(song.id);
            if (fullSong?.fileBlob) {
                src = URL.createObjectURL(fullSong.fileBlob);
                currentObjectUrl.current = src;
            }
        }

        if (src) {
            setCurrentSong(song);
            audioService.play(src);
            setIsPlaying(true);
            audioService.initAudioContext(); // Ensure Context is ready

            // Update Playback Record
            storageService.saveSettings({ lastPlayedSongId: song.id, lastPlaybackPosition: 0 });
        }
    };

    const togglePlay = () => {
        if (isPlaying) {
            audioService.pause();
            storageService.saveSettings({ lastPlaybackPosition: audioService.getCurrentTime() });
        } else {
            if (!currentSong && queue.length > 0) {
                playSong(queue[0]);
                return;
            }
            // If restoring session
            if (currentSong && audioService.getCurrentTime() === 0 && currentTime > 0) {
                audioService.seek(currentTime);
            }
            audioService.play();
        }
        setIsPlaying(!isPlaying);
    };

    const playNext = () => {
        if (!currentSong) return;

        // Logic for shuffle/repeat
        if (repeat === 'one') {
            audioService.seek(0);
            audioService.play();
            return;
        }

        const currentIndex = queue.findIndex(s => s.id === currentSong.id);
        let nextIndex = currentIndex + 1;

        if (shuffle) {
            nextIndex = Math.floor(Math.random() * queue.length);
        }

        if (nextIndex < queue.length) {
            playSong(queue[nextIndex]);
        } else if (repeat === 'all') {
            playSong(queue[0]);
        } else {
            setIsPlaying(false); // End of queue
        }
    };

    const playPrevious = () => {
        if (!currentSong) return;
        // If played more than 3 sec, restart song
        if (audioService.getCurrentTime() > 3) {
            audioService.seek(0);
            return;
        }

        const currentIndex = queue.findIndex(s => s.id === currentSong.id);
        const prevIndex = currentIndex - 1;
        if (prevIndex >= 0) {
            playSong(queue[prevIndex]);
        }
    };

    const seek = (time: number) => {
        audioService.seek(time);
        setCurrentTime(time);
    };

    const setVolume = (vol: number) => {
        setVolumeState(vol);
        audioService.setVolume(vol);
        storageService.saveSettings({ lastVolume: vol });
    };

    const addToQueue = (songs: Song[]) => {
        setQueue(prev => [...prev, ...songs]);
    };

    const toggleShuffle = () => setShuffle(!shuffle);

    const toggleRepeat = () => {
        const modes: RepeatMode[] = ['off', 'all', 'one'];
        const next = modes[(modes.indexOf(repeat) + 1) % modes.length];
        setRepeat(next);
    };

    const importFiles = async (files: FileList) => {
        const newSongs: Song[] = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            // Basic metadata extraction (Uses filename as fallback)
            // Ideally we use a library like jsmediatags here, but for now we skip complex parsing
            // to keep it library-free as requested (unless we add one).
            // User requested "extraction" -> we will do basic name parsing or clean filename.

            const song: Song = {
                id: crypto.randomUUID(),
                title: file.name.replace(/\.[^/.]+$/, ""),
                artist: 'Unknown Artist',
                album: 'Unknown Album',
                coverUrl: '', // Default placeholder logic in UI
                duration: 0, // Will be updated on load
                fileBlob: file,
                mimeType: file.type,
                dateAdded: Date.now(),
                isFavorite: false
            };

            await storageService.addSong(song);
            newSongs.push(song);
        }
        // Refresh queue or library triggers
        setQueue(prev => [...prev, ...newSongs]);
    };

    const toggleFavorite = async (song: Song) => {
        const updated = { ...song, isFavorite: !song.isFavorite };
        await storageService.updateSong(updated);

        // Update local state if needed
        if (currentSong?.id === song.id) {
            setCurrentSong(updated);
        }

        setQueue(prev => prev.map(s => s.id === song.id ? updated : s));
    };

    return (
        <AudioPlayerContext.Provider
            value={{
                currentSong,
                isPlaying,
                volume,
                currentTime,
                duration,
                queue,
                shuffle,
                repeat,
                playSong,
                togglePlay,
                playNext,
                playPrevious,
                seek,
                setVolume,
                addToQueue,
                toggleShuffle,
                toggleRepeat,
                importFiles,
                toggleFavorite
            }}
        >
            {children}
        </AudioPlayerContext.Provider>
    );
};
