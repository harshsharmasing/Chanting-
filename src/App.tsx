import React, { useState, useEffect, useRef } from 'react';
import { Splash } from './components/Splash';
import { Navbar } from './components/Navbar';
import type { AppTab } from './components/Navbar';
import { ChantScreen } from './components/ChantScreen';
import { MalaMode } from './components/MalaMode';
import { StatsDashboard } from './components/StatsDashboard';
import { Achievements } from './components/Achievements';
import { Settings } from './components/Settings';
import { MeditationMode } from './components/MeditationMode';
import { useChantState } from './hooks/useChantState';
import { Compass } from 'lucide-react';

export const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('chant');
  const [showMeditation, setShowMeditation] = useState(false);
  const wakeLockRef = useRef<any>(null);

  const {
    loading,
    lifetimeCount,
    todayCount,
    sessionCount,
    completedMalas,
    malaBeadIndex,
    streak,
    settings,
    unlockedBadges,
    hoursSpent,
    dailyCounts,
    incrementChant,
    undoLastChant,
    resetSession,
    updateSettings,
    handleExport,
    handleImport,
    getSpiritualLevel
  } = useChantState();

  // 1. Theme Management (Morning/Evening Auto Theme or manual light/dark override)
  useEffect(() => {
    if (!settings) return;
    const root = document.documentElement;

    const applyTheme = (isDark: boolean) => {
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (settings.themeMode === 'auto') {
      const hour = new Date().getHours();
      // Evening theme after 6:00 PM and before 6:00 AM
      const isNight = hour >= 18 || hour < 6;
      applyTheme(isNight);
    } else {
      applyTheme(settings.themeMode === 'dark');
    }
  }, [settings?.themeMode]);

  // 2. Wake Lock API (Prevent screen sleeping during active chanting screen/meditation)
  useEffect(() => {
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator && !loading) {
          wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
          console.log('Wake Lock acquired successfully.');
        }
      } catch (err) {
        console.warn('Wake Lock request failed:', err);
      }
    };

    if (!loading && (activeTab === 'chant' || showMeditation)) {
      requestWakeLock();
    } else {
      if (wakeLockRef.current) {
        wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    }

    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    };
  }, [activeTab, showMeditation, loading]);

  // Generate 15 persistent background floating particles
  const [particles] = useState(() => {
    const list = [];
    for (let i = 0; i < 15; i++) {
      list.push({
        id: i,
        size: Math.random() * 6 + 3,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 10}s`,
        duration: `${Math.random() * 12 + 10}s`
      });
    }
    return list;
  });

  if (loading || !settings) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-cream-50 dark:bg-cream-900">
        <div className="w-10 h-10 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-xs tracking-wider opacity-60">Initializing Devotional Grace...</p>
      </div>
    );
  }

  if (showSplash) {
    return <Splash onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className="relative flex flex-col w-full h-[100vh] overflow-hidden bg-gradient-to-b from-cream-100 via-rosepink-50/20 to-saffron-100/30 dark:from-[#1b150f] dark:via-[#231a11]/40 dark:to-[#1a140f] safe-pt">
      {/* Live wallpaper particle overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {particles.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              bottom: '-20px'
            }}
          />
        ))}
      </div>

      {/* Floating Meditation Quick Toggle Icon on Top-Right */}
      {activeTab === 'chant' && (
        <button
          onClick={() => setShowMeditation(true)}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full glass-panel flex items-center justify-center shadow-md active:scale-95 transition-transform"
        >
          <Compass className="w-5 h-5 text-saffron-600 dark:text-gold-400" />
        </button>
      )}

      {/* Screen Routing Content */}
      <main className="flex-1 w-full overflow-hidden relative z-10">
        {activeTab === 'chant' && (
          <ChantScreen
            lifetimeCount={lifetimeCount}
            todayCount={todayCount}
            sessionCount={sessionCount}
            completedMalas={completedMalas}
            malaBeadIndex={malaBeadIndex}
            settings={settings}
            incrementChant={incrementChant}
            undoLastChant={undoLastChant}
            resetSession={resetSession}
            getSpiritualLevel={getSpiritualLevel}
          />
        )}

        {activeTab === 'mala' && (
          <MalaMode
            todayCount={todayCount}
            completedMalas={completedMalas}
            malaBeadIndex={malaBeadIndex}
            settings={settings}
            incrementChant={incrementChant}
          />
        )}

        {activeTab === 'stats' && (
          <StatsDashboard
            todayCount={todayCount}
            completedMalas={completedMalas}
            streak={streak}
            hoursSpent={hoursSpent}
            dailyCounts={dailyCounts}
            settings={settings}
            updateSettings={updateSettings}
          />
        )}

        {activeTab === 'badges' && (
          <Achievements
            unlockedBadges={unlockedBadges}
            settings={settings}
          />
        )}

        {activeTab === 'settings' && (
          <Settings
            settings={settings}
            updateSettings={updateSettings}
            handleExport={handleExport}
            handleImport={handleImport}
            todayCount={todayCount}
          />
        )}
      </main>

      {/* Meditation mode overlay (completely fullscreen distraction-free) */}
      {showMeditation && (
        <MeditationMode
          sessionCount={sessionCount}
          incrementChant={incrementChant}
          settings={settings}
          onClose={() => setShowMeditation(false)}
        />
      )}

      {/* Bottom Safe Navigation bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={settings.language}
      />
    </div>
  );
};
export default App;
