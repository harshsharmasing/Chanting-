import React from 'react';
import { motion } from 'framer-motion';
import { Award, Zap } from 'lucide-react';
import { getTranslation } from '../utils/i18n';
import type { AppSettings } from '../utils/db';

interface MalaModeProps {
  todayCount: number;
  completedMalas: number;
  malaBeadIndex: number; // 0 to 107
  settings: AppSettings;
  incrementChant: () => void;
}

export const MalaMode: React.FC<MalaModeProps> = ({
  todayCount,
  completedMalas,
  malaBeadIndex,
  settings,
  incrementChant
}) => {
  const lang = settings.language;
  const totalBeads = 108;

  // Generate coordinates for 108 beads arranged in an elegant circle
  const generateBeadCoords = () => {
    const coords = [];
    const centerX = 150;
    const centerY = 150;
    const radiusX = 120;
    const radiusY = 120;

    for (let i = 0; i < totalBeads; i++) {
      // 0 is at top center: theta starts at -pi/2
      const angle = (i * 2 * Math.PI) / totalBeads - Math.PI / 2;
      const x = centerX + radiusX * Math.cos(angle);
      const y = centerY + radiusY * Math.sin(angle);
      coords.push({ x, y });
    }
    return coords;
  };

  const beadCoords = generateBeadCoords();

  return (
    <div className="flex flex-col items-center justify-between w-full h-full pb-20 px-5 select-none">
      {/* Top statistics summary */}
      <div className="w-full mt-4 flex items-center justify-between px-4 py-3 rounded-2xl glass-panel">
        <div className="flex items-center gap-2.5">
          <Award className="w-5 h-5 text-gold-500" />
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider opacity-60 font-semibold">
              {getTranslation(lang, 'completedMalas')}
            </span>
            <span className="text-base font-extrabold text-saffron-600 dark:text-gold-400">
              {completedMalas}
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] uppercase tracking-wider opacity-60 font-semibold block">
            Current Mala Bead
          </span>
          <span className="text-base font-extrabold text-rosepink-600 dark:text-rosepink-400">
            {malaBeadIndex} / 108
          </span>
        </div>
      </div>

      {/* Main Virtual Mala Visualizer */}
      <div className="flex-1 flex items-center justify-center relative w-full">
        {/* SVG Container for the 108 beads */}
        <div className="relative w-80 h-80 flex items-center justify-center">
          {/* Inner chanting trigger zone (center of circular mala) */}
          <motion.div
            whileTap={{ scale: 0.95 }}
            onClick={incrementChant}
            className="absolute w-44 h-44 rounded-full glass-panel cursor-pointer flex flex-col items-center justify-center text-center shadow-lg border border-saffron-100/50 dark:border-saffron-950/20 z-10"
          >
            {/* Soft decorative flower in center */}
            <div className="absolute opacity-10 pointer-events-none text-rosepink-500">
              <svg width="100" height="100" viewBox="0 0 100 100" fill="currentColor">
                <circle cx="50" cy="50" r="15"/>
                <path d="M50 0 C40 20 20 40 50 100 C80 40 60 20 50 0 Z"/>
                <path d="M50 0 C40 20 20 40 50 100 C80 40 60 20 50 0 Z" transform="rotate(90 50 50)"/>
              </svg>
            </div>

            <span className="text-xs uppercase tracking-widest text-saffron-600 dark:text-gold-500 font-semibold mb-1">
              Today's Jap
            </span>
            <span className="text-3xl font-black text-rosepink-600 dark:text-rosepink-400 font-display">
              {todayCount}
            </span>
            <span className="text-[9px] uppercase tracking-wider opacity-50 mt-2">
              Tap Center to Bead
            </span>
          </motion.div>

          {/* SVG Thread line */}
          <svg viewBox="0 0 300 300" className="w-full h-full absolute top-0 left-0 pointer-events-none">
            {/* Draw a subtle path connecting all beads */}
            <ellipse 
              cx="150" 
              cy="150" 
              rx="120" 
              ry="120" 
              fill="none" 
              stroke="rgba(234, 179, 8, 0.15)" 
              strokeWidth="1.5" 
            />

            {/* Render 108 beads */}
            {beadCoords.map((coord, index) => {
              const isActive = index === malaBeadIndex;
              const isPassed = index < malaBeadIndex;
              
              let beadColor = 'rgba(245, 240, 230, 0.8)'; // default cream
              let beadRadius = 3.5;
              let isGlow = false;

              if (isActive) {
                beadColor = '#eab308'; // active gold
                beadRadius = 6.5;
                isGlow = true;
              } else if (isPassed) {
                beadColor = '#ff8c1a'; // passed saffron
                beadRadius = 4.5;
              }

              return (
                <g key={index}>
                  {/* Subtle outer glow for active bead */}
                  {isGlow && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="12"
                      fill="rgba(234, 179, 8, 0.25)"
                      className="animate-ping"
                    />
                  )}
                  {/* Actual Bead */}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={beadRadius}
                    fill={beadColor}
                    stroke={isActive ? '#fff' : 'rgba(212, 163, 89, 0.3)'}
                    strokeWidth={isActive ? '1.5' : '0.5'}
                    style={{ transition: 'all 0.3s ease-out' }}
                  />
                  {/* Bead index marker on top (every 9 beads) */}
                  {index % 9 === 0 && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="1.5"
                      fill="#fff"
                      opacity="0.7"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Decorative text banner at bottom */}
      <div className="w-full text-center px-4 mb-2">
        <div className="flex items-center justify-center gap-1.5 text-xs text-saffron-600 dark:text-gold-500 font-semibold">
          <Zap className="w-4 h-4" />
          <span>Every 108 chants automatically completes a Mala</span>
        </div>
      </div>
    </div>
  );
};
export default MalaMode;
