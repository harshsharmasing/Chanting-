import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Compass } from 'lucide-react';
import { getTranslation } from '../utils/i18n';
import type { AppSettings } from '../utils/db';

interface MeditationModeProps {
  sessionCount: number;
  incrementChant: () => void;
  settings: AppSettings;
  onClose: () => void;
}

export const MeditationMode: React.FC<MeditationModeProps> = ({
  sessionCount,
  incrementChant,
  settings,
  onClose
}) => {
  const lang = settings.language;
  const [breatheState, setBreatheState] = useState<'in' | 'out'>('in');
  
  // Timer State
  const [timerMinutes, setTimerMinutes] = useState<number | 'infinite'>('infinite');
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isTimerActive, setIsTimerActive] = useState(false);
  
  const timerIntervalRef = useRef<any>(null);
  const lastTapRef = useRef<number>(0);

  // Synchronize Breathing Guide (5s inhale, 5s exhale cycle)
  useEffect(() => {
    const breatheInterval = setInterval(() => {
      setBreatheState(prev => (prev === 'in' ? 'out' : 'in'));
    }, 5000);
    
    return () => clearInterval(breatheInterval);
  }, []);

  // Manage Countdown Timer
  useEffect(() => {
    if (isTimerActive && timeLeft !== null && timeLeft > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev !== null && prev > 1) {
            return prev - 1;
          } else {
            // Timer expired, play bell!
            setIsTimerActive(false);
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            return 0;
          }
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isTimerActive, timeLeft]);

  // Start Timer helper
  const startTimer = (minutes: number) => {
    setTimerMinutes(minutes);
    setTimeLeft(minutes * 60);
    setIsTimerActive(true);
  };

  const stopTimer = () => {
    setIsTimerActive(false);
    setTimeLeft(null);
    setTimerMinutes('infinite');
  };

  const handleScreenTap = (e: React.MouseEvent) => {
    // Prevent buttons/headers from registers
    if ((e.target as HTMLElement).closest('.meditation-control')) return;
    
    const now = Date.now();
    if (now - lastTapRef.current < 200) return; // prevent double taps
    lastTapRef.current = now;

    incrementChant();
  };

  // Format Time Left: MM:SS
  const formatTime = () => {
    if (timeLeft === null) return '';
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div 
      onClick={handleScreenTap}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between pb-12 pt-8 bg-[#0a0704] text-[#fffdf9] select-none"
    >
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute top-[20%] w-[300px] h-[300px] bg-saffron-600/5 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] w-[300px] h-[300px] bg-rosepink-600/5 rounded-full blur-[80px] pointer-events-none"></div>

      {/* Header controls */}
      <div className="w-full px-6 flex items-center justify-between z-10 meditation-control">
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center cursor-pointer active:bg-white/15"
        >
          <X className="w-5 h-5 text-cream-200" />
        </button>

        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-gold-500 animate-spin-slow" />
          <span className="text-[10px] tracking-widest uppercase text-gold-500 font-semibold">
            {getTranslation(lang, 'meditationMode')}
          </span>
        </div>

        {/* Timer selector / display */}
        {timerMinutes === 'infinite' ? (
          <div className="flex gap-1">
            {[5, 10, 20].map(mins => (
              <button
                key={mins}
                onClick={() => startTimer(mins)}
                className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-bold text-cream-300 hover:bg-white/10"
              >
                {mins}M
              </button>
            ))}
          </div>
        ) : (
          <button
            onClick={stopTimer}
            className="px-3 py-1 rounded-full bg-rosepink-500/20 border border-rosepink-500/30 text-[10px] font-bold text-rosepink-300 animate-pulse"
          >
            {formatTime()} ({getTranslation(lang, 'none')})
          </button>
        )}
      </div>

      {/* Main Meditation Arena */}
      <div className="flex-1 flex flex-col items-center justify-center relative w-full">
        {/* Breathing Guide Ring */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          {/* Animated pulsing breath ring */}
          <motion.div
            animate={{ 
              scale: breatheState === 'in' ? 1.35 : 0.9,
              opacity: breatheState === 'in' ? 0.35 : 0.15,
            }}
            transition={{ duration: 5, ease: 'easeInOut' }}
            className="absolute w-48 h-48 rounded-full border-[1.5px] border-gold-500"
          ></motion.div>

          <motion.div
            animate={{ 
              scale: breatheState === 'in' ? 1.2 : 0.95,
              opacity: breatheState === 'in' ? 0.2 : 0.08,
            }}
            transition={{ duration: 5, ease: 'easeInOut' }}
            className="absolute w-48 h-48 rounded-full bg-gradient-to-tr from-saffron-500 to-rosepink-500"
          ></motion.div>

          {/* Central Counter Display */}
          <div className="absolute flex flex-col items-center justify-center z-10 text-center">
            <motion.span 
              key={sessionCount}
              initial={{ scale: 0.8, opacity: 0.7 }}
              animate={{ scale: 1.1, opacity: 1 }}
              className="text-6xl font-black font-display text-gold-400 drop-shadow-[0_0_15px_rgba(234,179,8,0.3)]"
            >
              {sessionCount}
            </motion.span>
            <span className="text-[10px] uppercase tracking-widest text-cream-300 opacity-60 mt-1">
              {getTranslation(lang, 'sessionCount')}
            </span>
          </div>
        </div>

        {/* Breathing text prompt */}
        <div className="mt-8 text-center h-6">
          <AnimatePresence mode="wait">
            <motion.p
              key={breatheState}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 0.7, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="text-xs uppercase tracking-widest text-gold-500 font-semibold"
            >
              {breatheState === 'in' ? getTranslation(lang, 'breathIn') : getTranslation(lang, 'breathOut')}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Touch helper label at bottom */}
      <div className="text-center px-6 opacity-30 text-[10px] uppercase tracking-widest">
        Tap anywhere to chant silently
      </div>
    </div>
  );
};
export default MeditationMode;
