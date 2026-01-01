import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AudioWaveform } from 'lucide-react';

const Splash = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/library');
    }, 2800);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-background relative overflow-hidden">
      {/* Background animated gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(192,38,211,0.15),transparent_70%)] animate-pulse" />
      
      <div className="z-10 flex flex-col items-center">
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-secondary blur-xl opacity-50 animate-pulse" />
          <div className="w-24 h-24 bg-black/40 backdrop-blur-md border border-white/10 rounded-3xl flex items-center justify-center relative shadow-custom">
            <AudioWaveform size={48} className="text-secondary animate-pulse-glow" />
          </div>
        </div>
        
        <h1 className="text-3xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-secondary via-white to-primary animate-[fadeIn_1s_ease-out]">
          PULSE<span className="font-light">WAVE</span>
        </h1>
        <p className="text-muted-foreground text-xs tracking-[0.3em] mt-2 uppercase">Future Sound</p>
      </div>

      <div className="absolute bottom-12 w-32 h-1 bg-muted rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary to-secondary animate-[slideRight_2s_ease-in-out_infinite]" style={{ width: '50%' }} />
      </div>
    </div>
  );
};

export default Splash;