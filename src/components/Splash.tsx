import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

interface SplashProps {
  onComplete: () => void;
}

export const Splash: React.FC<SplashProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-cream-100 to-saffron-100 dark:from-cream-900 dark:to-saffron-950/20">
      {/* Background radial glow */}
      <div className="absolute w-[400px] h-[400px] bg-gold-100/40 dark:bg-gold-700/10 rounded-full blur-3xl pointer-events-none animate-pulse"></div>

      {/* Decorative Vrindavan Peacock feathers background motif */}
      <div className="absolute top-10 opacity-10 pointer-events-none">
        <svg width="200" height="200" viewBox="0 0 100 100" fill="currentColor" className="text-saffron-600 dark:text-gold-500">
          <path d="M50 0 C40 20 20 40 50 100 C80 40 60 20 50 0 Z" />
          <path d="M50 20 C45 35 35 45 50 80 C65 45 55 35 50 20 Z" opacity="0.5" />
        </svg>
      </div>

      <div className="relative flex flex-col items-center justify-center">
        {/* Animated Lotus SVG */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: [0.7, 1.1, 1], opacity: 1 }}
          transition={{ duration: 2.2, ease: 'easeOut' }}
          className="relative w-48 h-48 flex items-center justify-center"
        >
          {/* Outer glowing ring */}
          <div className="absolute w-36 h-36 border border-gold-500/30 rounded-full animate-ping"></div>

          {/* SVG Lotus Bloom */}
          <svg viewBox="0 0 100 100" className="w-40 h-40 drop-shadow-[0_0_20px_rgba(255,77,136,0.6)]">
            {/* Center Yellow receptacle */}
            <circle cx="50" cy="50" r="10" fill="#eab308" />

            {/* Back petals */}
            <motion.path
              d="M50 50 Q30 20 50 10 Q70 20 50 50"
              fill="#ff4d88"
              opacity="0.8"
              initial={{ rotate: 0, scale: 0.2 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.2, duration: 1.5, type: 'spring' }}
            />
            <motion.path
              d="M50 50 Q20 30 10 50 Q20 70 50 50"
              fill="#ff4d88"
              opacity="0.8"
              initial={{ rotate: 0, scale: 0.2 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.4, duration: 1.5, type: 'spring' }}
            />
            <motion.path
              d="M50 50 Q70 30 90 50 Q70 70 50 50"
              fill="#ff4d88"
              opacity="0.8"
              initial={{ rotate: 0, scale: 0.2 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.4, duration: 1.5, type: 'spring' }}
            />
            <motion.path
              d="M50 50 Q30 80 50 90 Q70 80 50 50"
              fill="#ff4d88"
              opacity="0.8"
              initial={{ rotate: 0, scale: 0.2 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.6, duration: 1.5, type: 'spring' }}
            />

            {/* Diagonal Petals */}
            <motion.path
              d="M50 50 Q20 20 22 22 Q50 50 50 50"
              fill="#ffc7d9"
              opacity="0.9"
              initial={{ scale: 0.2 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.8, duration: 1.2 }}
            />
            <motion.path
              d="M50 50 Q80 20 78 22 Q50 50 50 50"
              fill="#ffc7d9"
              opacity="0.9"
              initial={{ scale: 0.2 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.8, duration: 1.2 }}
            />
            <motion.path
              d="M50 50 Q20 80 22 78 Q50 50 50 50"
              fill="#ffc7d9"
              opacity="0.9"
              initial={{ scale: 0.2 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.0, duration: 1.2 }}
            />
            <motion.path
              d="M50 50 Q80 80 78 78 Q50 50 50 50"
              fill="#ffc7d9"
              opacity="0.9"
              initial={{ scale: 0.2 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.0, duration: 1.2 }}
            />

            {/* Front golden accent petals */}
            <motion.path
              d="M50 50 Q35 30 50 20 Q65 30 50 50"
              fill="#eab308"
              opacity="0.95"
              initial={{ scale: 0.1 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.2, duration: 1.5 }}
            />
          </svg>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="mt-6 font-display text-4xl font-bold tracking-wider text-saffron-700 dark:text-gold-500 text-center"
        >
          राधा राधा जप
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.7, duration: 0.8 }}
          className="mt-2 text-sm tracking-widest text-rosepink-600 dark:text-rosepink-400 font-medium text-center uppercase"
        >
          Radha Radha Jap
        </motion.p>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 2.2, duration: 0.8 }}
          className="mt-1 text-xs tracking-wider text-saffron-600 dark:text-gold-600 text-center italic"
        >
          Entering Vrindavan Dham Bhava...
        </motion.p>
      </div>

      {/* Subtle loader bar at bottom */}
      <div className="absolute bottom-12 w-48 h-[2px] bg-saffron-100 dark:bg-cream-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ left: '-100%' }}
          animate={{ left: '100%' }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          className="absolute w-24 h-full bg-gradient-to-r from-rosepink-500 to-gold-500"
        />
      </div>
    </div>
  );
};
