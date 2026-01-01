import { useState, useRef, useEffect } from 'react';
import { Sliders } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import { audioService } from '@/services/audioService';

const EqualizerPage = () => {
  const [presets] = useState(['Custom', 'Bass Boost', 'Electronic', 'Vocal', 'Cyber']);
  const [activePreset, setActivePreset] = useState('Cyber');
  const [bands, setBands] = useState([75, 40, 60, 85, 50, 65, 30]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    // Start Visualizer Loop
    const render = () => {
      const canvas = canvasRef.current;
      const analyser = audioService.getAnalyser();

      if (canvas && analyser) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          analyser.getByteFrequencyData(dataArray);

          const width = canvas.width;
          const height = canvas.height;

          ctx.clearRect(0, 0, width, height);

          // Draw Bars
          const barWidth = (width / bufferLength) * 2.5;
          let barHeight;
          let x = 0;

          for (let i = 0; i < bufferLength; i++) {
            barHeight = (dataArray[i] / 255) * height;

            // Gradient color based on height/frequency
            const gradient = ctx.createLinearGradient(0, height - barHeight, 0, height);
            gradient.addColorStop(0, '#c026d3'); // Primary
            gradient.addColorStop(1, '#0891b2'); // Secondary

            ctx.fillStyle = gradient;
            // Rounded top by drawing rect starting lower? No simple rect for now.
            ctx.fillRect(x, height - barHeight, barWidth, barHeight);

            x += barWidth + 1;
          }
        }
      } else if (canvas) {
        // Idle animation if no audio context active
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Clear
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
          ctx.font = "12px sans-serif";
          ctx.fillText("Play music to start visualizer", 20, canvas.height / 2);
        }
      }
      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);


  useEffect(() => {
    // Sync initial specific Custom or default state
    bands.forEach((val, i) => audioService.setFilterGain(i, val));
  }, []); // Run on mount (assuming service is singleton)

  const handleBandChange = (index: number, value: number) => {
    const newBands = [...bands];
    newBands[index] = value;
    setBands(newBands);
    setActivePreset('Custom');

    // Apply to audio
    audioService.setFilterGain(index, value);
  };

  const applyPreset = (name: string, values: number[]) => {
    setActivePreset(name);
    setBands(values);
    values.forEach((v, i) => audioService.setFilterGain(i, v));
  };

  return (
    <div className="pt-14 px-5 h-full flex flex-col pb-24">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Equalizer</h1>
        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
          <Sliders size={20} className="text-secondary" />
        </div>
      </div>

      {/* Visualizer Area */}
      <GlassCard className="h-48 mb-8 flex items-center justify-center p-0 overflow-hidden relative">
        <canvas ref={canvasRef} width={320} height={192} className="w-full h-full" />
      </GlassCard>

      {/* Sliders */}
      <div className="flex justify-between gap-3 px-2 mb-8 h-48">
        {bands.map((val, i) => (
          <div key={`slider-${i}`} className="h-full flex flex-col items-center gap-4">
            <div className="relative flex-1 w-2 bg-white/10 rounded-full">
              <input
                type="range"
                min="0"
                max="100"
                value={val}
                onChange={(e) => handleBandChange(i, parseInt(e.target.value))}
                className="absolute w-40 h-8 -rotate-90 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 cursor-pointer z-20"
              />
              <div
                className="absolute bottom-0 left-0 w-full bg-secondary rounded-full pointer-events-none"
                style={{ height: `${val}%` }}
              />
              <div
                className="absolute left-1/2 -translate-x-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none z-10 transition-all border-2 border-primary"
                style={{ bottom: `calc(${val}% - 8px)` }}
              />
            </div>
            <span className="text-xs text-muted-foreground font-mono">
              {['60', '170', '310', '600', '1k', '3k', '14k'][i]}
            </span>
          </div>
        ))}
      </div>

      {/* Presets */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Presets</h3>
        <div className="flex gap-3 flex-wrap pb-4">
          <button
            key="Custom"
            onClick={() => applyPreset('Custom', [50, 50, 50, 50, 50, 50, 50])} // Reset
            className={`px-6 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap border ${activePreset === 'Custom'
              ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_rgba(192,38,211,0.3)]'
              : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
              }`}
          >
            Custom
          </button>
          <button
            key="Bass Boost"
            onClick={() => applyPreset('Bass Boost', [85, 80, 70, 50, 40, 50, 50])}
            className={`px-6 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap border ${activePreset === 'Bass Boost'
              ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_rgba(192,38,211,0.3)]'
              : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
              }`}
          >
            Bass Boost
          </button>
          <button
            key="Electronic"
            onClick={() => applyPreset('Electronic', [80, 70, 50, 60, 75, 85, 90])}
            className={`px-6 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap border ${activePreset === 'Electronic'
              ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_rgba(192,38,211,0.3)]'
              : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
              }`}
          >
            Electronic
          </button>
          <button
            key="Vocal"
            onClick={() => applyPreset('Vocal', [40, 40, 50, 75, 85, 75, 50])}
            className={`px-6 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap border ${activePreset === 'Vocal'
              ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_rgba(192,38,211,0.3)]'
              : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
              }`}
          >
            Vocal
          </button>
          <button
            key="Cyber"
            onClick={() => applyPreset('Cyber', [90, 30, 80, 30, 90, 30, 90])}
            className={`px-6 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap border ${activePreset === 'Cyber'
              ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_rgba(192,38,211,0.3)]'
              : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
              }`}
          >
            Cyber
          </button>
        </div>
      </div>
    </div>
  );
};

export default EqualizerPage;