import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Award } from 'lucide-react';
import { getTranslation } from '../utils/i18n';
import type { AppSettings } from '../utils/db';

interface AchievementsProps {
  unlockedBadges: string[];
  settings: AppSettings;
}

interface BadgeItem {
  id: string;
  keyName: string;
  keyDesc: string;
  icon: React.ReactNode;
  colorClass: string;
  glowClass: string;
}

export const Achievements: React.FC<AchievementsProps> = ({ unlockedBadges, settings }) => {
  const lang = settings.language;

  const badgeItems: BadgeItem[] = [
    {
      id: 'first_chant',
      keyName: 'firstChant',
      keyDesc: 'firstChantDesc',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      ),
      colorClass: 'from-orange-400 to-saffron-500 text-white',
      glowClass: 'shadow-saffron-500/30'
    },
    {
      id: 'club_108',
      keyName: 'club108',
      keyDesc: 'club108Desc',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6a6 6 0 1 0 6 6" />
        </svg>
      ),
      colorClass: 'from-yellow-400 to-gold-600 text-white',
      glowClass: 'shadow-gold-500/30'
    },
    {
      id: 'club_1008',
      keyName: 'club1008',
      keyDesc: 'club1008Desc',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      ),
      colorClass: 'from-pink-500 to-rosepink-600 text-white',
      glowClass: 'shadow-rosepink-500/30'
    },
    {
      id: 'one_lakh',
      keyName: 'oneLakh',
      keyDesc: 'oneLakhDesc',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ),
      colorClass: 'from-purple-500 to-indigo-600 text-white',
      glowClass: 'shadow-indigo-500/30'
    },
    {
      id: 'daily_devotee',
      keyName: 'dailyDevotee',
      keyDesc: 'dailyDevoteeDesc',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
      ),
      colorClass: 'from-red-500 to-orange-600 text-white',
      glowClass: 'shadow-red-500/30'
    },
    {
      id: 'streak_master',
      keyName: 'streakMaster',
      keyDesc: 'streakMasterDesc',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
          <path d="M5 20h14" />
        </svg>
      ),
      colorClass: 'from-amber-400 to-yellow-600 text-white',
      glowClass: 'shadow-yellow-500/30'
    },
    {
      id: 'morning_bhakta',
      keyName: 'morningBhakta',
      keyDesc: 'morningBhaktaDesc',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      ),
      colorClass: 'from-sky-400 to-blue-500 text-white',
      glowClass: 'shadow-sky-500/30'
    },
    {
      id: 'night_meditation',
      keyName: 'nightMeditation',
      keyDesc: 'nightMeditationDesc',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ),
      colorClass: 'from-slate-700 to-indigo-950 text-white',
      glowClass: 'shadow-indigo-950/40'
    }
  ];

  return (
    <div className="flex flex-col w-full h-full pb-24 overflow-y-auto px-5 select-none animate-fadeIn">
      <div className="mt-4 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-saffron-800 dark:text-gold-500">
          {getTranslation(lang, 'achievementBadges')}
        </h2>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 text-xs font-bold text-gold-700 dark:text-gold-400">
          <Award className="w-3.5 h-3.5" />
          <span>{unlockedBadges.length} / {badgeItems.length}</span>
        </div>
      </div>

      <p className="text-[11px] opacity-75 mt-1 leading-relaxed">
        Earn divine achievements by building daily chanting habits and reaching spiritual milestones.
      </p>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 gap-3.5 mt-5">
        {badgeItems.map((badge) => {
          const isUnlocked = unlockedBadges.includes(badge.id);

          return (
            <motion.div
              key={badge.id}
              whileHover={isUnlocked ? { scale: 1.03 } : {}}
              whileTap={isUnlocked ? { scale: 0.98 } : {}}
              className={`relative rounded-3xl p-4 flex flex-col items-center justify-center text-center border transition-all ${
                isUnlocked
                  ? 'glass-panel border-white/60 dark:border-white/10 shadow-lg ' + badge.glowClass
                  : 'glass-card opacity-50 border-dashed border-cream-300 dark:border-cream-800'
              }`}
            >
              {/* Lock overlay */}
              {!isUnlocked && (
                <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-cream-100 dark:bg-cream-900/60 flex items-center justify-center border border-cream-200 dark:border-cream-800">
                  <Lock className="w-3 h-3 text-cream-400" />
                </div>
              )}

              {/* Badge Icon graphic */}
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 bg-gradient-to-tr ${
                  isUnlocked ? badge.colorClass : 'from-cream-200 to-cream-300 dark:from-cream-900 dark:to-cream-950 text-cream-400'
                }`}
              >
                {badge.icon}
              </div>

              {/* Badge name */}
              <span className={`text-xs font-extrabold ${isUnlocked ? 'text-cream-900 dark:text-cream-50' : 'text-cream-400'}`}>
                {getTranslation(lang, badge.keyName)}
              </span>

              {/* Description */}
              <span className="text-[9px] opacity-60 mt-1 leading-relaxed max-w-[120px]">
                {getTranslation(lang, badge.keyDesc)}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
export default Achievements;
