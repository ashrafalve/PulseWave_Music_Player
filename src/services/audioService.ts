export class AudioService {
    private audio: HTMLAudioElement;
    private audioContext: AudioContext | null = null;
    private sourceNode: MediaElementAudioSourceNode | null = null;
    private analyser: AnalyserNode | null = null;

    private filters: BiquadFilterNode[] = [];
    private frequencies = [60, 170, 310, 600, 1000, 3000, 14000];

    constructor() {
        this.audio = new Audio();
        this.audio.crossOrigin = "anonymous";
    }

    initAudioContext() {
        if (!this.audioContext) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            this.audioContext = new AudioContextClass();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;

            this.sourceNode = this.audioContext.createMediaElementSource(this.audio);

            // Create Filters
            this.filters = this.frequencies.map((freq, i) => {
                const filter = this.audioContext!.createBiquadFilter();
                filter.frequency.value = freq;

                // Determine filter type based on frequency range
                if (i === 0) filter.type = 'lowshelf';
                else if (i === this.frequencies.length - 1) filter.type = 'highshelf';
                else filter.type = 'peaking';

                return filter;
            });

            // Connect: Source -> Filter 0 -> Filter 1 ... -> Analyser -> Destination
            let prevNode: AudioNode = this.sourceNode;
            this.filters.forEach(filter => {
                prevNode.connect(filter);
                prevNode = filter;
            });
            prevNode.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);
        }
    }

    setFilterGain(index: number, value: number) {
        // Value: -12 to 12 dB (UI sends 0-100, normalize to -12..12 or -10..10)
        // Center is 50. 
        if (this.filters[index]) {
            const gain = ((value - 50) / 50) * 12; // +/- 12dB range
            this.filters[index].gain.value = gain;
        }
    }

    getAnalyser(): AnalyserNode | null {
        return this.analyser;
    }

    load(src: string) {
        this.audio.src = src;
        this.audio.load();
    }

    play(src?: string) {
        if (src) {
            this.audio.src = src;
        }
        // Resume context if suspended (browser autoplay policy)
        if (this.audioContext?.state === 'suspended') {
            this.audioContext.resume();
        }
        return this.audio.play();
    }

    pause() {
        this.audio.pause();
    }

    stop() {
        this.audio.pause();
        this.audio.currentTime = 0;
    }

    setVolume(volume: number) {
        this.audio.volume = Math.max(0, Math.min(1, volume));
    }

    seek(time: number) {
        if (isFinite(time)) {
            this.audio.currentTime = time;
        }
    }

    getCurrentTime(): number {
        return this.audio.currentTime;
    }

    getDuration(): number {
        return this.audio.duration;
    }

    cleanup() {
        this.audio.pause();
        this.audio.src = '';
        if (this.audioContext) {
            this.audioContext.close();
        }
    }

    // Event listeners
    on(event: string, callback: EventListener) {
        this.audio.addEventListener(event, callback);
    }

    off(event: string, callback: EventListener) {
        this.audio.removeEventListener(event, callback);
    }
}

export const audioService = new AudioService();
