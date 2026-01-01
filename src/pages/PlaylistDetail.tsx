import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storageService } from '@/services/storageService';
import { useAudioPlayer } from '@/context/AudioPlayerContext';
import { Playlist, Song } from '@/types';
import GlassCard from '@/components/GlassCard';
import { ChevronLeft, Play, Trash2, Clock, Music } from 'lucide-react';

const PlaylistDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { playSong, isPlaying, currentSong } = useAudioPlayer();

    const [playlist, setPlaylist] = useState<Playlist | null>(null);
    const [songs, setSongs] = useState<Song[]>([]);

    useEffect(() => {
        loadPlaylist();
    }, [id]);

    const loadPlaylist = async () => {
        if (!id) return;
        const pl = await storageService.getPlaylists();
        const found = pl.find(p => p.id === id);

        if (found) {
            setPlaylist(found);
            // Fetch full song objects
            // This is n+1 lookup but fine for local IndexedDB with small lists
            const allSongs = await Promise.all(
                found.songs.map(async (songId) => await storageService.getSong(songId))
            );
            // Filter undefineds (if song was deleted)
            setSongs(allSongs.filter((s): s is Song => !!s));
        }
    };

    const removeSong = async (songId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!playlist) return;

        // Remove from local state immediately
        const updatedSongs = songs.filter(s => s.id !== songId);
        const updatedPlaylist = { ...playlist, songs: updatedSongs.map(s => s.id) };

        setPlaylist(updatedPlaylist);
        setSongs(updatedSongs);

        // Persist
        await storageService.savePlaylist(updatedPlaylist);
    };

    const deletePlaylist = async () => {
        if (!playlist) return;
        // Ideally prompt usage here, but will be replaced by user request for custom prompts later
        if (confirm(`Delete playlist "${playlist.name}"?`)) {
            await storageService.deletePlaylist(playlist.id);
            navigate('/library');
        }
    };

    if (!playlist) return <div className="p-10 text-center">Loading...</div>;

    const totalDuration = songs.reduce((acc, s) => acc + (s.duration || 0), 0);
    const fmtDuration = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="pt-8 px-5 h-full overflow-y-auto pb-32">
            <div className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate(-1)} className="p-2 bg-white/5 rounded-full hover:bg-white/10">
                    <ChevronLeft size={24} />
                </button>
                <h1 className="text-xl font-bold truncate flex-1">{playlist.name}</h1>
                <button onClick={deletePlaylist} className="p-2 text-red-400 hover:bg-red-500/10 rounded-full">
                    <Trash2 size={20} />
                </button>
            </div>

            <GlassCard className="p-6 mb-8 flex flex-col items-center justify-center bg-gradient-to-b from-primary/20 to-transparent">
                <div className="w-32 h-32 bg-gray-800 rounded-2xl shadow-2xl mb-4 flex items-center justify-center">
                    <Music size={48} className="text-gray-600" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{playlist.name}</h2>
                <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span>{songs.length} Songs</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Clock size={12} /> {fmtDuration(totalDuration)}</span>
                </div>
            </GlassCard>

            <div className="space-y-2">
                {songs.length === 0 && <p className="text-center text-gray-500 py-10">Playlist is empty.</p>}
                {songs.map((song, i) => {
                    const isCurrent = currentSong?.id === song.id;
                    return (
                        <GlassCard
                            key={song.id}
                            onClick={() => playSong(song)}
                            className={`p-3 flex items-center gap-4 group cursor-pointer transition-all ${isCurrent ? 'border-primary bg-primary/10' : 'hover:bg-white/5'}`}
                        >
                            <span className="text-gray-500 w-6 text-center font-mono text-sm">{i + 1}</span>
                            <div className="flex-1 min-w-0">
                                <h4 className={`font-medium truncate ${isCurrent ? 'text-primary' : ''}`}>{song.title}</h4>
                                <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
                            </div>
                            <button onClick={(e) => removeSong(song.id, e)} className="p-2 text-gray-600 hover:text-red-400">
                                <Trash2 size={16} />
                            </button>
                        </GlassCard>
                    );
                })}
            </div>
        </div>
    );
};

export default PlaylistDetail;
