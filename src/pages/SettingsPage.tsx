import { useState, useEffect } from 'react';
import GlassCard from '@/components/GlassCard';
import { Trash2, HardDrive, RefreshCw } from 'lucide-react';
import { storageService } from '@/services/storageService';
import { ConfirmModal } from '@/components/Modals';

const SettingsPage = () => {
    const [stats, setStats] = useState({ songs: 0, playlists: 0, storage: '0 MB' });

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        const songs = await storageService.getAllSongs();
        const playlists = await storageService.getPlaylists();

        let bytes = 0;
        songs.forEach(s => {
            if (s.fileBlob) bytes += s.fileBlob.size;
        });

        setStats({
            songs: songs.length,
            playlists: playlists.length,
            storage: (bytes / (1024 * 1024)).toFixed(2) + ' MB'
        });
    };

    const [showConfirmClear, setShowConfirmClear] = useState(false);

    const clearLibrary = async () => {
        const songs = await storageService.getAllSongs();
        for (const s of songs) await storageService.deleteSong(s.id);

        const playlists = await storageService.getPlaylists();
        for (const p of playlists) await storageService.deletePlaylist(p.id);

        loadStats();
        setShowConfirmClear(false);
    };

    return (
        <div className="pt-14 px-5 h-full overflow-y-auto pb-32">
            <ConfirmModal
                isOpen={showConfirmClear}
                onClose={() => setShowConfirmClear(false)}
                onConfirm={clearLibrary}
                title="Clear Library"
                description="Are you sure you want to delete all songs and playlists? This action cannot be undone."
                isDestructive
                confirmText="Delete Everything"
            />
            <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>

            <section className="mb-8">
                <h2 className="text-lg font-semibold mb-4 text-secondary">Storage & Data</h2>
                <GlassCard className="p-4 flex flex-col gap-4">
                    <div className="flex justify-between items-center border-b border-white/10 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                                <HardDrive size={20} className="text-primary" />
                            </div>
                            <div>
                                <p className="font-medium">Local Storage Used</p>
                                <p className="text-xs text-muted-foreground">{stats.songs} songs • {stats.storage}</p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => setShowConfirmClear(true)}
                        className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors w-full"
                    >
                        <Trash2 size={18} />
                        <span className="font-medium">Clear All Music Data</span>
                    </button>

                    <button
                        onClick={() => window.location.reload()}
                        className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors w-full"
                    >
                        <RefreshCw size={18} />
                        <span className="font-medium">Force Reload App</span>
                    </button>
                </GlassCard>
            </section>
        </div>
    );
};

export default SettingsPage;
