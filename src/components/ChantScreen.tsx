import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, RotateCcw, RefreshCw } from 'lucide-react';
import { getTranslation } from '../utils/i18n';
import type { AppSettings } from '../utils/db';

interface ChantScreenProps {
  lifetimeCount: number;
  todayCount: number;
  sessionCount: number;
  completedMalas: number;
  malaBeadIndex: number;
  settings: AppSettings;
  incrementChant: () => void;
  undoLastChant: () => void;
  resetSession: () => void;
  getSpiritualLevel: () => string;
}

interface FloatingItem {
  id: number;
  text: string;
  x: number;
  y: number;
  type: 'text' | 'petal' | 'sparkle';
  rotation: number;
}

export const ChantScreen: React.FC<ChantScreenProps> = ({
  lifetimeCount,
  todayCount,
  sessionCount,
  settings,
  incrementChant,
  undoLastChant,
  resetSession,
  getSpiritualLevel
}) => {
  const [floaters, setFloaters] = useState<FloatingItem[]>([]);
  const [isAutoChanting, setIsAutoChanting] = useState(false);
  const [autoChantSpeed, setAutoChantSpeed] = useState(1500); // ms per chant
  const [isFocusLocked, setIsFocusLocked] = useState(false);
  
  const autoChantTimerRef = useRef<any>(null);
  const floatersCounterRef = useRef(0);
  const lastTapRef = useRef<number>(0);
  const unlockTimeoutRef = useRef<any>(null);
  const [unlockProgress, setUnlockProgress] = useState(0);

  // Handle Auto Chant Mode
  useEffect(() => {
    if (isAutoChanting) {
      autoChantTimerRef.current = setInterval(() => {
        // Trigger chant
        triggerChantWithFloaters(null);
      }, autoChantSpeed);
    } else {
      if (autoChantTimerRef.current) {
        clearInterval(autoChantTimerRef.current);
      }
    }

    return () => {
      if (autoChantTimerRef.current) {
        clearInterval(autoChantTimerRef.current);
      }
    };
  }, [isAutoChanting, autoChantSpeed]);

  const triggerChantWithFloaters = (e: React.MouseEvent<HTMLDivElement> | null) => {
    incrementChant();

    // Determine floater coordinates
    let clickX = window.innerWidth / 2;
    let clickY = window.innerHeight / 2 - 50;

    if (e) {
      clickX = e.clientX;
      clickY = e.clientY;
    } else {
      // Random position slightly offset from center
      clickX += (Math.random() - 0.5) * 160;
      clickY += (Math.random() - 0.5) * 160;
    }

    // Add floaters
    const newId1 = floatersCounterRef.current++;
    const newId2 = floatersCounterRef.current++;
    const newId3 = floatersCounterRef.current++;

    const textOptions = ['राधा', 'Radha', 'श्री राधा', 'राधे'];
    const selectedText = textOptions[Math.floor(Math.random() * textOptions.length)];

    const textFloater: FloatingItem = {
      id: newId1,
      text: selectedText,
      x: clickX,
      y: clickY,
      type: 'text',
      rotation: (Math.random() - 0.5) * 30
    };

    const petalFloater: FloatingItem = {
      id: newId2,
      text: '🌸',
      x: clickX + (Math.random() - 0.5) * 80,
      y: clickY + (Math.random() - 0.5) * 80,
      type: 'petal',
      rotation: Math.random() * 360
    };

    const sparkleFloater: FloatingItem = {
      id: newId3,
      text: '✨',
      x: clickX + (Math.random() - 0.5) * 120,
      y: clickY + (Math.random() - 0.5) * 120,
      type: 'sparkle',
      rotation: 0
    };

    setFloaters(prev => [...prev, textFloater, petalFloater, sparkleFloater]);

    // Cleanup floaters after animation ends (1.8s)
    setTimeout(() => {
      setFloaters(prev => prev.filter(f => f.id !== newId1 && f.id !== newId2 && f.id !== newId3));
    }, 1800);
  };

  // Handle touch interactions for Focus Lock Fullscreen chanting
  const handleFullscreenTap = (e: React.MouseEvent<HTMLDivElement>) => {
    // Prevent double taps from registers
    const now = Date.now();
    if (now - lastTapRef.current < 200) return;
    lastTapRef.current = now;

    if (isFocusLocked) {
      triggerChantWithFloaters(e);
    }
  };

  // Lock unlocking gesture: hold down button for 1.5 seconds
  const startUnlocking = () => {
    setUnlockProgress(1);
    let current = 0;
    unlockTimeoutRef.current = setInterval(() => {
      current += 10;
      setUnlockProgress(current);
      if (current >= 100) {
        clearInterval(unlockTimeoutRef.current!);
        setIsFocusLocked(false);
        setUnlockProgress(0);
      }
    }, 150);
  };

  const cancelUnlocking = () => {
    if (unlockTimeoutRef.current) {
      clearInterval(unlockTimeoutRef.current);
    }
    setUnlockProgress(0);
  };

  // Swipe gesture detection to undo (swipe down)
  const touchStartY = useRef<number>(0);
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isFocusLocked) return;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isFocusLocked) return;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchEndY - touchStartY.current;
    
    // Swipe down gesture (more than 150px) triggers Undo last chant
    if (deltaY > 150) {
      undoLastChant();
    }
  };

  const lang = settings.language;

  return (
    <div 
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={isFocusLocked ? handleFullscreenTap : undefined}
      className={`relative flex flex-col items-center justify-between w-full h-full pb-20 select-none ${
        isFocusLocked ? 'bg-gradient-to-b from-cream-950/80 to-saffron-950/90 text-gold-100 z-40' : ''
      }`}
    >
      {/* Floating Elements layer */}
      <AnimatePresence>
        {floaters.map(item => (
          <motion.div
            key={item.id}
            initial={{ opacity: 1, y: item.y, x: item.x - 20, scale: 0.8 }}
            animate={{ 
              opacity: 0, 
              y: item.y - 180 - (item.type === 'text' ? 40 : 20), 
              x: item.x - 20 + (item.type === 'petal' ? (Math.random() - 0.5) * 60 : 0),
              scale: item.type === 'text' ? 1.4 : 1.0,
              rotate: item.rotation + (item.type === 'petal' ? 180 : 0)
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            className={`absolute pointer-events-none z-30 font-semibold font-display ${
              item.type === 'text' 
                ? 'text-rosepink-600 dark:text-rosepink-400 text-xl font-bold bg-white/20 dark:bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm border border-white/20' 
                : item.type === 'petal' 
                  ? 'text-2xl' 
                  : 'text-gold-400 text-lg'
            }`}
          >
            {item.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Focus locked full screen overlay message */}
      {isFocusLocked && (
        <div className="absolute top-24 left-6 right-6 p-4 rounded-2xl glass-card flex flex-col items-center justify-center text-center z-10">
          <Lock className="w-6 h-6 text-gold-500 animate-bounce mb-2" />
          <p className="text-xs uppercase tracking-widest text-rosepink-300 font-semibold mb-1">
            {getTranslation(lang, 'focusMode')}
          </p>
          <p className="text-[11px] opacity-75 leading-relaxed">
            {getTranslation(lang, 'focusModeDesc')}
          </p>
        </div>
      )}

      {/* Top dashboard values */}
      {!isFocusLocked && (
        <div className="w-full px-5 mt-4 flex flex-col gap-3">
          {/* Spiritual level container */}
          <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl glass-panel">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-saffron-600 dark:text-gold-500 font-semibold">
                {getTranslation(lang, 'level')}
              </span>
              <span className="text-sm font-bold font-display text-rosepink-700 dark:text-rosepink-300">
                {getTranslation(lang, getSpiritualLevel())}
              </span>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-saffron-500 to-rosepink-500 flex items-center justify-center text-white font-bold text-xs shadow-md">
              Jap
            </div>
          </div>

          {/* Counts Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="glass-card rounded-2xl p-3 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] uppercase tracking-wider opacity-60 font-semibold mb-1">
                {getTranslation(lang, 'todayCount')}
              </span>
              <span className="text-xl font-extrabold text-saffron-600 dark:text-gold-400">
                {todayCount}
              </span>
            </div>
            <div className="glass-card rounded-2xl p-3 flex flex-col items-center justify-center text-center border-b-2 border-rosepink-500/20">
              <span className="text-[10px] uppercase tracking-wider opacity-60 font-semibold mb-1">
                {getTranslation(lang, 'sessionCount')}
              </span>
              <span className="text-xl font-extrabold text-rosepink-600 dark:text-rosepink-400">
                {sessionCount}
              </span>
            </div>
            <div className="glass-card rounded-2xl p-3 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] uppercase tracking-wider opacity-60 font-semibold mb-1">
                {getTranslation(lang, 'lifetimeCount')}
              </span>
              <span className="text-xl font-extrabold text-gold-600 dark:text-gold-400">
                {lifetimeCount}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Focus Locked Counter (Large) */}
      {isFocusLocked && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <motion.span 
            key={sessionCount}
            initial={{ scale: 0.8, opacity: 0.8 }}
            animate={{ scale: 1.1, opacity: 1 }}
            className="text-8xl font-black font-display text-gold-400 tracking-wider drop-shadow-[0_0_20px_rgba(234,179,8,0.4)]"
          >
            {sessionCount}
          </motion.span>
          <span className="text-xs uppercase tracking-widest opacity-60 mt-3">
            {getTranslation(lang, 'sessionCount')}
          </span>
          <span className="text-xs opacity-50 mt-1">
            {getTranslation(lang, 'todayCount')}: {todayCount}
          </span>
        </div>
      )}

      {/* Central Chanting Button (not focus locked) */}
      {!isFocusLocked && (
        <div className="flex-1 flex flex-col items-center justify-center relative w-full px-6">
          {/* Animated Background Lotus watermarks */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 dark:opacity-[0.03]">
            <svg width="300" height="300" viewBox="0 0 100 100" fill="currentColor">
              <path d="M50 0 C40 20 20 40 50 100 C80 40 60 20 50 0" />
            </svg>
          </div>

          <div className="relative flex items-center justify-center w-64 h-64">
            {/* Pulsing ring */}
            <motion.div 
              animate={{ scale: [1, 1.1, 1] }} 
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-full bg-gradient-to-tr from-saffron-500/10 via-rosepink-500/10 to-gold-500/10 dark:from-saffron-500/5 dark:to-gold-500/5 blur-md"
            ></motion.div>

            {/* Giant Chanting circle */}
            <motion.div
              whileTap={{ scale: 0.94 }}
              onClick={(e) => triggerChantWithFloaters(e)}
              className="absolute w-56 h-56 rounded-full cursor-pointer flex flex-col items-center justify-center text-center shadow-[0_15px_35px_rgba(249,115,22,0.15)] dark:shadow-[0_15px_35px_rgba(0,0,0,0.4)] glass-panel border border-saffron-200/50 dark:border-saffron-900/30 select-none overflow-hidden active:bg-saffron-50/20 dark:active:bg-saffron-950/20 transition-colors"
            >
              {/* Internal SVG Lotus graphic */}
              <svg viewBox="0 0 100 100" className="absolute w-44 h-44 opacity-20 dark:opacity-10 pointer-events-none text-rosepink-500">
                <path d="M50 10 C35 30 20 50 50 90 C80 50 65 30 50 10 Z" fill="currentColor"/>
              </svg>

              <span className="font-display text-4xl font-extrabold text-saffron-700 dark:text-gold-400 z-10 drop-shadow-sm">
                राधा राधा
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-rosepink-500 dark:text-rosepink-400 mt-2 z-10">
                {getTranslation(lang, 'tapToChant')}
              </span>
            </motion.div>
          </div>

          <p className="text-[11px] opacity-60 text-center italic mt-3 max-w-[250px]">
            {getTranslation(lang, 'gestureUndo')}
          </p>
        </div>
      )}

      {/* Focus Unlock bottom button */}
      {isFocusLocked && (
        <div className="w-full flex flex-col items-center justify-center px-6">
          <motion.div
            onMouseDown={startUnlocking}
            onMouseUp={cancelUnlocking}
            onTouchStart={startUnlocking}
            onTouchEnd={cancelUnlocking}
            className="w-16 h-16 rounded-full bg-white/10 dark:bg-black/30 border border-white/20 flex items-center justify-center cursor-pointer shadow-lg relative overflow-hidden"
          >
            {/* Unlock Radial Fill Progress */}
            <div 
              className="absolute bottom-0 left-0 right-0 bg-gold-500/40 transition-all duration-100 pointer-events-none"
              style={{ height: `${unlockProgress}%` }}
            ></div>
            <Unlock className="w-6 h-6 text-gold-400 z-10" />
          </motion.div>
          <span className="text-[9px] uppercase tracking-widest opacity-60 mt-2">
            Hold to Unlock
          </span>
        </div>
      )}

      {/* Bottom control panel (not focus locked) */}
      {!isFocusLocked && (
        <div className="w-full px-5 flex flex-col gap-4">
          {/* Auto Chant speed slider & toggler */}
          <div className="glass-card rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className={`w-4 h-4 text-saffron-500 ${isAutoChanting ? 'animate-spin' : ''}`} />
                <span className="text-xs font-semibold">
                  {getTranslation(lang, 'autoChant')}
                </span>
              </div>
              <button
                onClick={() => setIsAutoChanting(!isAutoChanting)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${
                  isAutoChanting 
                    ? 'bg-rosepink-500 text-white shadow-rosepink-500/20' 
                    : 'bg-saffron-500 text-white shadow-saffron-500/20'
                }`}
              >
                {isAutoChanting ? getTranslation(lang, 'none') : getTranslation(lang, 'chant')}
              </button>
            </div>
            
            {isAutoChanting && (
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[10px] opacity-75 font-semibold">
                  <span>{getTranslation(lang, 'speed')}: {(autoChantSpeed / 1000).toFixed(1)}s</span>
                  <span>Fast</span>
                </div>
                <input
                  type="range"
                  min="800"
                  max="3500"
                  step="100"
                  value={autoChantSpeed}
                  onChange={(e) => setAutoChantSpeed(Number(e.target.value))}
                  className="w-full h-1 bg-cream-200 dark:bg-cream-900 rounded-lg appearance-none cursor-pointer accent-saffron-500"
                />
              </div>
            )}
          </div>

          {/* Action buttons (Focus Lock, Reset Session, Undo last) */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsFocusLocked(true)}
              className="flex-1 glass-card active:bg-saffron-50 dark:active:bg-saffron-950/20 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold text-xs transition-colors"
            >
              <Lock className="w-4 h-4 text-saffron-500" />
              <span>{getTranslation(lang, 'focusMode')}</span>
            </button>

            <button
              onClick={resetSession}
              disabled={sessionCount === 0}
              className="flex-1 glass-card active:bg-saffron-50 dark:active:bg-saffron-950/20 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold text-xs disabled:opacity-40 transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-rosepink-500" />
              <span>Reset Session</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default ChantScreen;
