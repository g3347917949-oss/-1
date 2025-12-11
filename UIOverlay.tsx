import React from 'react';
import { AnimationState } from '../types';

interface UIOverlayProps {
  animState: AnimationState;
  onIgnite: () => void;
  onReset: () => void;
  intensity: number;
  setIntensity: (val: number) => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ animState, onIgnite, onReset, intensity, setIntensity }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10 select-none">
      {/* Header */}
      <header className="flex justify-between items-start animate-fade-in-down">
        <div>
          <h1 className="text-arix-gold font-display text-3xl md:text-5xl tracking-widest uppercase shadow-black drop-shadow-lg">
            Arix Signature
          </h1>
          <p className="text-arix-gold/60 font-serif italic text-sm md:text-lg mt-1 tracking-wide">
            The Essence of Golden Holidays
          </p>
        </div>
        <div className="hidden md:block text-right">
          <p className="text-arix-gold/40 text-xs font-mono tracking-widest">
            COLLECTION 2024
          </p>
          <p className="text-arix-gold/40 text-xs font-mono tracking-widest">
            LIMITED EDITION
          </p>
        </div>
      </header>

      {/* Center Action */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto transition-opacity duration-1000"
           style={{ opacity: animState === AnimationState.IDLE ? 1 : 0, pointerEvents: animState === AnimationState.IDLE ? 'auto' : 'none' }}>
          <button
            onClick={onIgnite}
            className="group relative px-12 py-5 bg-transparent overflow-hidden border border-arix-gold/30 transition-all duration-700 hover:border-arix-gold hover:bg-arix-gold/10 hover:shadow-[0_0_30px_rgba(207,181,59,0.3)]"
          >
            <span className="absolute inset-0 w-0 bg-arix-gold transition-all duration-[400ms] ease-out group-hover:w-full opacity-10"></span>
            <span className="relative text-arix-gold font-display text-xl tracking-[0.3em] group-hover:text-white transition-colors duration-300">
              IGNITE EXPERIENCE
            </span>
          </button>
      </div>

      {/* Reset Button (Visible only when finished) */}
      <div className="absolute bottom-32 left-1/2 -translate-x-1/2 pointer-events-auto transition-opacity duration-1000"
           style={{ opacity: animState === AnimationState.GLOWING ? 1 : 0, pointerEvents: animState === AnimationState.GLOWING ? 'auto' : 'none' }}>
         <button onClick={onReset} className="text-arix-gold/40 hover:text-arix-gold text-xs tracking-[0.2em] font-display uppercase transition-colors">
            Disassemble
         </button>
      </div>

      {/* Footer Controls */}
      <footer className="flex flex-col md:flex-row justify-between items-end gap-6 pointer-events-auto">
        <div className="flex flex-col gap-2 w-full md:w-64">
          <label className="text-arix-gold/50 text-xs font-display tracking-widest uppercase flex justify-between">
            <span>Luminance Intensity</span>
            <span>{(intensity * 100).toFixed(0)}%</span>
          </label>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.1"
            value={intensity}
            onChange={(e) => setIntensity(parseFloat(e.target.value))}
            className="w-full h-0.5 bg-arix-green appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-arix-gold [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:scale-150 transition-all shadow-[0_0_10px_rgba(207,181,59,0.5)]"
          />
        </div>

        <div className="text-arix-gold/40 text-xs font-serif italic text-center md:text-right max-w-md">
          {animState === AnimationState.IDLE 
            ? "\"Anticipation is the purest form of pleasure.\""
            : "\"Elegance is the only beauty that never fades.\""}
        </div>
      </footer>
    </div>
  );
};

export default UIOverlay;