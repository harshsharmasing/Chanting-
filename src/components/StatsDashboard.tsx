import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, TrendingUp, Flame, Clock, Layers, Star } from 'lucide-react';
import { getTranslation } from '../utils/i18n';
import type { AppSettings, DailyCount } from '../utils/db';
import type { StreakInfo } from '../hooks/useChantState';

// Helper to format date in local YYYY-MM-DD format (prevents UTC timezone shift mismatch)
const formatLocalDate = (d: Date) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper for multilingual short day labels
const getDayLabel = (d: Date, lang: string) => {
  const day = d.getDay();
  const labels: Record<string, string[]> = {
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    pa: ['ਐਤ', 'ਸੋਮ', 'ਮੰਗਲ', 'ਬੁੱਧ', 'ਵੀਰ', 'ਸ਼ੁੱਕਰ', 'ਸ਼ਨੀ'],
    sa: ['रवि', 'सोम', 'भौम', 'बुध', 'गुरु', 'शुक्र', 'शनि']
  };
  const langLabels = labels[lang] || labels['en'];
  return langLabels[day];
};

interface StatsDashboardProps {
  todayCount: number;
  completedMalas: number;
  streak: StreakInfo;
  hoursSpent: number;
  dailyCounts: DailyCount[];
  settings: AppSettings;
  updateSettings: (s: AppSettings) => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  todayCount,
  completedMalas,
  streak,
  hoursSpent,
  dailyCounts,
  settings,
  updateSettings
}) => {
  const lang = settings.language;
  const goal = settings.customGoal;

  // 1. Calculate stats
  const activeStreak = streak.current;
  const bestStreak = streak.best;

  // Average per day (based on active days in IndexedDB, or last 30 days)
  const calculateAverage = () => {
    if (dailyCounts.length === 0) return 0;
    const total = dailyCounts.reduce((acc, curr) => acc + curr.count, 0);
    return Math.round(total / dailyCounts.length);
  };
  const avgChants = calculateAverage();

  // 2. Goal Ring calculations
  const goalPercent = Math.min(100, Math.round((todayCount / goal) * 100));
  const ringRadius = 50;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference - (goalPercent / 100) * ringCircumference;

  // 3. 7-Day Weekly Chart Calculation (SVG Polyline)
  const getWeeklyData = () => {
    const data = [];
    const today = new Date();
    const countMap = new Map(dailyCounts.map(d => [d.date, d.count]));

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = formatLocalDate(d);
      const count = countMap.get(dateStr) || 0;
      const dayLabel = getDayLabel(d, lang);
      data.push({ day: dayLabel, count });
    }
    return data;
  };
  const weeklyData = getWeeklyData();
  const maxCount = Math.max(...weeklyData.map(d => d.count), 108); // scale factor

  // 4. Generate GitHub-style 52-week heatmap cells
  const getHeatmapCells = () => {
    const cells = [];
    const countMap = new Map(dailyCounts.map(d => [d.date, d.count]));
    const today = new Date();
    
    // We display 53 columns (weeks), each column has 7 days.
    const totalDays = 53 * 7;
    const startDate = new Date();
    startDate.setDate(today.getDate() - totalDays + 1);
    
    // Align starting date to Sunday
    const startDay = startDate.getDay();
    startDate.setDate(startDate.getDate() - startDay);

    for (let i = 0; i < totalDays; i++) {
      const curDate = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = formatLocalDate(curDate);
      const count = countMap.get(dateStr) || 0;
      cells.push({ date: dateStr, count, dayOfWeek: curDate.getDay() });
    }
    return cells;
  };
  const heatmapCells = getHeatmapCells();

  // Color categories for heatmap cells
  const getCellColor = (count: number) => {
    if (count === 0) return 'bg-cream-200 dark:bg-cream-800';
    if (count < 108) return 'bg-saffron-100 dark:bg-saffron-950/40 text-saffron-800';
    if (count < 500) return 'bg-saffron-300 dark:bg-saffron-700/60 text-saffron-900';
    if (count < 1008) return 'bg-saffron-500 text-white';
    return 'bg-gold-500 text-white';
  };

  const handleGoalChange = (newGoal: number) => {
    updateSettings({
      ...settings,
      customGoal: newGoal
    });
  };

  return (
    <div className="flex flex-col w-full h-full pb-24 overflow-y-auto px-5 select-none">
      <h2 className="mt-4 font-display text-2xl font-bold text-saffron-800 dark:text-gold-500">
        {getTranslation(lang, 'stats')}
      </h2>

      {/* Goal Ring & Goal Selection Card */}
      <div className="mt-4 p-4 rounded-2xl glass-panel flex items-center justify-between gap-4">
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="56"
              cy="56"
              r={ringRadius}
              fill="transparent"
              className="stroke-cream-200 dark:stroke-cream-800"
              strokeWidth="7"
            />
            {/* Progress ring */}
            <motion.circle
              cx="56"
              cy="56"
              r={ringRadius}
              fill="transparent"
              className="stroke-saffron-500"
              strokeWidth="7"
              strokeDasharray={ringCircumference}
              initial={{ strokeDashoffset: ringCircumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>
          {/* Central percentage text */}
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-xl font-black text-saffron-600 dark:text-gold-400">
              {goalPercent}%
            </span>
            <span className="text-[9px] uppercase tracking-wider opacity-60 font-semibold">
              Goal
            </span>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-2">
          <span className="text-xs font-semibold text-rosepink-700 dark:text-rosepink-400 uppercase tracking-widest">
            {getTranslation(lang, 'dailyGoal')}
          </span>
          
          {/* Quick goal chips */}
          <div className="flex flex-wrap gap-1.5">
            {[108, 216, 500, 1008, 5000].map(val => (
              <button
                key={val}
                onClick={() => handleGoalChange(val)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                  goal === val
                    ? 'bg-saffron-500 text-white'
                    : 'bg-white/40 dark:bg-black/20 text-cream-900 dark:text-cream-50'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
          <span className="text-[10px] opacity-75 mt-1 font-medium">
            Today: {todayCount} / {goal}
          </span>
        </div>
      </div>

      {/* Key-Value stats Grid */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="glass-card rounded-2xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <Flame className="w-5 h-5 text-orange-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider opacity-60 font-bold">
              {getTranslation(lang, 'streak')}
            </span>
            <span className="text-sm font-black text-orange-600 dark:text-orange-400">
              {activeStreak} Days ({bestStreak} max)
            </span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
            <Layers className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider opacity-60 font-bold">
              {getTranslation(lang, 'completedMalas')}
            </span>
            <span className="text-sm font-black text-yellow-600 dark:text-yellow-400">
              {completedMalas} Malas
            </span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <Clock className="w-5 h-5 text-blue-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider opacity-60 font-bold">
              {getTranslation(lang, 'hoursSpent')}
            </span>
            <span className="text-sm font-black text-blue-600 dark:text-blue-400">
              {hoursSpent.toFixed(1)} Hrs
            </span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
            <Star className="w-5 h-5 text-rose-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider opacity-60 font-bold">
              {getTranslation(lang, 'avgPerDay')}
            </span>
            <span className="text-sm font-black text-rose-600 dark:text-rose-400">
              {avgChants} / Day
            </span>
          </div>
        </div>
      </div>

      {/* 7-Day Weekly Chart (SVG Line Chart) */}
      <div className="mt-4 p-4 rounded-2xl glass-panel">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-rosepink-500" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Weekly Trend (Last 7 Days)
          </span>
        </div>
        
        {/* Draw Custom SVG Graph */}
        <div className="w-full h-32 mt-2">
          <svg className="w-full h-full" viewBox="0 0 350 120" preserveAspectRatio="none">
            <defs>
              <linearGradient id="gradientLine" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ec4899" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ec4899" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            <line x1="0" y1="20" x2="350" y2="20" stroke="rgba(0,0,0,0.05)" strokeWidth="0.5" />
            <line x1="0" y1="60" x2="350" y2="60" stroke="rgba(0,0,0,0.05)" strokeWidth="0.5" />
            <line x1="0" y1="100" x2="350" y2="100" stroke="rgba(0,0,0,0.05)" strokeWidth="0.5" />

            {/* Plot Path */}
            {(() => {
              const points = weeklyData.map((d, index) => {
                const x = (index * 350) / 6;
                // invert y: 0 is at top, 100 is at bottom (height = 100, leaving 20px padding)
                const y = 100 - (d.count / maxCount) * 80;
                return { x, y, count: d.count };
              });

              // Create polyline path string
              const pathString = points.map(p => `${p.x},${p.y}`).join(' ');
              const fillPathString = `0,100 ${pathString} 350,100`;

              return (
                <>
                  {/* Fill Area */}
                  <polygon points={fillPathString} fill="url(#chartFill)" />

                  {/* Line */}
                  <polyline
                    points={pathString}
                    fill="none"
                    stroke="url(#gradientLine)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Points */}
                  {points.map((p, i) => (
                    <g key={i}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="4"
                        fill="#fff"
                        stroke="#ec4899"
                        strokeWidth="2.5"
                      />
                      {/* Count value tags on top of circles */}
                      {p.count > 0 && (
                        <text
                          x={p.x}
                          y={p.y - 10}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="bold"
                          fill="#f97316"
                        >
                          {p.count}
                        </text>
                      )}
                    </g>
                  ))}
                </>
              );
            })()}
          </svg>

          {/* Labels */}
          <div className="flex justify-between mt-1 px-1">
            {weeklyData.map((d, i) => (
              <span key={i} className="text-[10px] opacity-75 font-semibold">
                {d.day}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* GitHub-style Heatmap calendar */}
      <div className="mt-4 p-4 rounded-2xl glass-panel">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-saffron-500" />
          <span className="text-xs font-bold uppercase tracking-wider">
            {getTranslation(lang, 'calendarActivity')}
          </span>
        </div>

        {/* Heatmap Grid in Horizontal Scroll wrapper */}
        <div className="w-full overflow-x-auto pb-2 scrollbar-none">
          <div className="flex flex-col flex-wrap h-[68px] gap-[2px] w-[540px]">
            {heatmapCells.map((cell, index) => (
              <div
                key={index}
                title={`${cell.date}: ${cell.count} chants`}
                className={`w-[8px] h-[8px] rounded-[1.5px] transition-colors ${getCellColor(
                  cell.count
                )}`}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between text-[9px] opacity-60 mt-2 font-semibold">
          <span>Less Chants</span>
          <div className="flex gap-[3px] items-center">
            <div className="w-[7px] h-[7px] rounded-[1px] bg-cream-200 dark:bg-cream-800" />
            <div className="w-[7px] h-[7px] rounded-[1px] bg-saffron-100" />
            <div className="w-[7px] h-[7px] rounded-[1px] bg-saffron-300" />
            <div className="w-[7px] h-[7px] rounded-[1px] bg-saffron-500" />
            <div className="w-[7px] h-[7px] rounded-[1px] bg-gold-500" />
          </div>
          <span>More Chants</span>
        </div>
      </div>
    </div>
  );
};
export default StatsDashboard;
