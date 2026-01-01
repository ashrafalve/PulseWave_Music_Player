import { Play, Pause } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { useNavigate, useLocation } from 'react-router-dom';
import GlassCard from './GlassCard';

const MiniPlayer = () => {
    const { currentSong, isPlaying, togglePlay } = useAudioPlayer();
    const navigate = useNavigate();
    const location = useLocation();

    // Don't show if no song or already on player page
    if (!currentSong || location.pathname === '/player') return null;

    return (
        <div className="absolute bottom-24 left-4 right-4 z-40">
            <GlassCard
                className="p-2 flex items-center gap-3 pr-4 cursor-pointer hover:bg-white/10 transition-colors backdrop-blur-md bg-black/40 border-white/10"
                onClick={() => navigate('/player')}
            >
                <div className={`w-10 h-10 rounded-full bg-gray-800 overflow-hidden relative ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`}>
                    {currentSong.coverUrl ? (
                        <img src={currentSong.coverUrl} alt="Art" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-tr from-primary to-secondary" />
                    )}
                    <div className="absolute inset-0 border-2 border-white/10 rounded-full" />
                </div>

                <div className="flex-1 overflow-hidden">
                    <h4 className="text-sm font-bold text-white truncate">{currentSong.title}</h4>
                    <p className="text-xs text-secondary truncate">{currentSong.artist}</p>
                </div>

                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        togglePlay();
                    }}
                    className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                >
                    {isPlaying ? <Pause size={16} fill="black" /> : <Play size={16} fill="black" />}
                </div>
            </GlassCard>
        </div>
    );
};

export default MiniPlayer;
