import { Play, Heart, Upload, Music, Plus } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { storageService } from '../services/storageService';
import { Song, Playlist } from '../types';
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PromptModal, Modal } from '@/components/Modals';

const Library = () => {
    const navigate = useNavigate();
    const { playSong, importFiles, togglePlay, currentSong, isPlaying } = useAudioPlayer();
    const [songs, setSongs] = useState<Song[]>([]);
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [filter, setFilter] = useState<'all' | 'favorites'>('all');
    const doImportRef = useRef<HTMLInputElement>(null);

    const loadData = async () => {
        const s = await storageService.getAllSongs();
        const p = await storageService.getPlaylists();

        if (filter === 'favorites') {
            setSongs(s?.filter(song => song.isFavorite) || []);
        } else {
            setSongs(s || []);
        }
        setPlaylists(p || []);
    };

    useEffect(() => {
        loadData();
    }, [filter]);

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            await importFiles(e.target.files);
            await loadData();
        }
    };

    /* Modals State */
    const [showNewPlaylistModal, setShowNewPlaylistModal] = useState(false);
    const [addToPlaylistSongId, setAddToPlaylistSongId] = useState<string | null>(null);

    /* Playlists */
    const createPlaylist = async (name: string) => {
        if (name) {
            const newPlaylist: Playlist = {
                id: crypto.randomUUID(),
                name,
                coverUrl: '',
                songs: [],
                dateCreated: Date.now()
            };
            await storageService.savePlaylist(newPlaylist);
            await loadData();
            setShowNewPlaylistModal(false);
        }
    };

    const handleAddToPlaylist = async (playlistId: string) => {
        if (addToPlaylistSongId) {
            await storageService.addSongToPlaylist(playlistId, addToPlaylistSongId);
            setAddToPlaylistSongId(null);
            loadData();
        }
    };

    // Drag & Drop
    const [isDragging, setIsDragging] = useState(false);

    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const onDragLeave = () => setIsDragging(false);

    const onDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            await importFiles(e.dataTransfer.files);
            await loadData();
        }
    };

    return (
        <div
            className={`pt-14 px-5 min-h-full pb-32 transition-colors duration-300 ${isDragging ? 'bg-primary/20' : ''}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
        >
            <PromptModal
                isOpen={showNewPlaylistModal}
                onClose={() => setShowNewPlaylistModal(false)}
                onSubmit={createPlaylist}
                title="New Playlist"
                placeholder="My Awesome Mix"
            />

            <Modal
                isOpen={!!addToPlaylistSongId}
                onClose={() => setAddToPlaylistSongId(null)}
                title="Add to Playlist"
            >
                <div className="flex flex-col gap-2 max-h-[50vh] overflow-y-auto">
                    {playlists.length === 0 && <p className="text-gray-500 text-center py-4">No playlists yet.</p>}
                    {playlists.map(p => (
                        <button
                            key={p.id}
                            onClick={() => handleAddToPlaylist(p.id)}
                            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-left flex items-center gap-3 transition-colors"
                        >
                            <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
                                <Music size={14} className="text-secondary" />
                            </div>
                            <span className="font-medium">{p.name}</span>
                        </button>
                    ))}
                </div>
            </Modal>

            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-sm text-secondary uppercase tracking-widest mb-1">Local Library</h2>
                    <h1 className="text-2xl font-bold text-white">Your Music</h1>
                </div>
                <div
                    onClick={() => doImportRef.current?.click()}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent border border-white/20 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-lg"
                >
                    <Upload size={20} className="text-white" />
                    <input
                        type="file"
                        ref={doImportRef}
                        onChange={handleImport}
                        multiple
                        accept="audio/*"
                        className="hidden"
                    />
                </div>
            </div>

            {isDragging && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 pointer-events-none backdrop-blur-sm">
                    <div className="p-8 rounded-3xl bg-primary/20 border-2 border-primary border-dashed animate-pulse">
                        <Music size={64} className="text-white mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white">Drop Music Here</h3>
                    </div>
                </div>
            )}

            {/* Feature Card / All Songs Header */}
            <GlassCard className="p-5 mb-8 relative overflow-hidden group border-l-4 border-primary">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-bold mb-1">Total Songs</h3>
                        <p className="text-gray-400">{songs.length} tracks stored locally</p>
                    </div>
                    <Music size={40} className="text-primary opacity-50" />
                </div>
            </GlassCard>

            {/* Songs List */}
            <div className="mb-8">
                <div className="flex justify-between items-end mb-4">
                    <h3 className="text-lg font-semibold">Your Songs</h3>
                    <div className="flex gap-2 bg-white/5 p-1 rounded-lg">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1 text-xs rounded-md transition-all ${filter === 'all' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('favorites')}
                            className={`px-3 py-1 text-xs rounded-md transition-all ${filter === 'favorites' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
                        >
                            Favorites
                        </button>
                    </div>
                </div>

                {songs.length === 0 ? (
                    <div className="text-center py-10 opacity-50">
                        <Music size={48} className="mx-auto mb-3 text-secondary" />
                        <p>No songs found. Drag & drop or tap Upload.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {songs.map((song) => {
                            const isCurrent = currentSong?.id === song.id;
                            return (
                                <GlassCard
                                    key={song.id}
                                    onClick={() => playSong(song)}
                                    className={`p-3 flex items-center gap-4 group cursor-pointer transition-all ${isCurrent ? 'border-primary bg-primary/10' : 'hover:bg-white/5'}`}
                                >
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center shadow-lg relative overflow-hidden">
                                        {isCurrent && isPlaying ? (
                                            <div className="flex gap-1 items-end h-4">
                                                <span className="w-1 bg-primary h-2 animate-bounce" style={{ animationDelay: '0ms' }} />
                                                <span className="w-1 bg-primary h-4 animate-bounce" style={{ animationDelay: '100ms' }} />
                                                <span className="w-1 bg-primary h-2 animate-bounce" style={{ animationDelay: '200ms' }} />
                                            </div>
                                        ) : (
                                            <Music size={20} className="text-gray-500" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className={`font-medium truncate ${isCurrent ? 'text-primary' : ''}`}>{song.title}</h4>
                                        <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
                                    </div>
                                    <div className="flex gap-3 pr-2 items-center">
                                        <button
                                            className="p-1.5 hover:bg-white/10 rounded-full"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setAddToPlaylistSongId(song.id);
                                            }}
                                        >
                                            <Plus size={16} className="text-gray-400 group-hover:text-white" />
                                        </button>
                                    </div>
                                </GlassCard>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Playlists */}
            <div className="mb-12">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Your Playlists</h3>
                    <button onClick={() => setShowNewPlaylistModal(true)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><Plus size={18} /></button>
                </div>
                <div className="space-y-3">
                    {playlists.length === 0 && <p className="text-xs text-gray-500 italic">No playlists yet. Tap + to create one.</p>}
                    {playlists.map((list) => (
                        <GlassCard
                            key={list.id}
                            className="p-3 flex items-center gap-4 cursor-pointer hover:bg-white/5 active:scale-95 transition-all"
                            onClick={() => navigate(`/playlist/${list.id}`)}
                        >
                            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center border border-secondary/30">
                                <Music size={20} className="text-secondary" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-medium">{list.name}</h4>
                                <p className="text-xs text-muted-foreground">{list.songs.length} Songs</p>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Library;
