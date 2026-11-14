import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";

export default function AudioAtmosphere() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => { });
      }
    };
  }, []);

  const toggleSound = () => {
    if (!isPlaying) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        // Master Gain
        const master = ctx.createGain();
        master.gain.setValueAtTime(0, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 2); // Soft, non-intrusive volume
        masterGainRef.current = master;

        // Lowpass Filter (Warm Analog Feel)
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(380, ctx.currentTime);
        filter.Q.setValueAtTime(2.5, ctx.currentTime);
        filterRef.current = filter;

        // Ethereal Drone Oscillator 1 (A2 - 108Hz)
        const osc1 = ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(108, ctx.currentTime);

        // Ethereal Drone Oscillator 2 (E3 - 162Hz Harmonious 5th)
        const osc2 = ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(162, ctx.currentTime);

        // Soft Sub Oscillator (54Hz Deep warmth)
        const sub = ctx.createOscillator();
        sub.type = "sine";
        sub.frequency.setValueAtTime(54, ctx.currentTime);

        // Sub gain
        const subGain = ctx.createGain();
        subGain.gain.setValueAtTime(0.4, ctx.currentTime);
        sub.connect(subGain);
        subGain.connect(filter);

        // LFO for organic gentle breath
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // very slow 8-second cycle
        lfoGain.gain.setValueAtTime(90, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(master);
        master.connect(ctx.destination);

        osc1.start();
        osc2.start();
        sub.start();
        lfo.start();

        setIsPlaying(true);
      } catch (err) {
        console.error("Audio atmosphere init error:", err);
      }
    } else {
      if (audioCtxRef.current && masterGainRef.current) {
        masterGainRef.current.gain.linearRampToValueAtTime(0, audioCtxRef.current.currentTime + 0.8);
        setTimeout(() => {
          audioCtxRef.current?.close().catch(() => { });
          audioCtxRef.current = null;
          setIsPlaying(false);
        }, 800);
      } else {
        setIsPlaying(false);
      }
    }
  };

  return (
    <motion.button
      onClick={toggleSound}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-full border transition-all duration-300 font-mono text-[11px] tracking-wider shadow-sm backdrop-blur-md ${isPlaying
          ? "bg-ember/15 border-ember/50 text-ember"
          : "bg-paper/70 border-ink/15 text-ash hover:text-ink hover:border-ink/30"
        }`}
      title={isPlaying ? "Mute ambient atmosphere" : "Activate analog ambient sound"}
    >
      {isPlaying ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-ember animate-pulse" />
          <span className="font-semibold">ATMOSPHERE: ON</span>
          <div className="flex items-end gap-0.5 h-3 ml-0.5">
            <span className="w-0.5 bg-ember rounded-full animate-bounce h-2" style={{ animationDelay: "0ms" }} />
            <span className="w-0.5 bg-ember rounded-full animate-bounce h-3" style={{ animationDelay: "150ms" }} />
            <span className="w-0.5 bg-ember rounded-full animate-bounce h-1.5" style={{ animationDelay: "300ms" }} />
          </div>
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
          <span>ATMOSPHERE: OFF</span>
        </>
      )}
    </motion.button>
  );
}
