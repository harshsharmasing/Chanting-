import { useState, useEffect, useRef } from 'react';
import { db } from '../utils/db';
import type { AppSettings, DailyCount } from '../utils/db';
import { audioManager } from '../utils/audio';
import confetti from 'canvas-confetti';

export interface StreakInfo {
  current: number;
  best: number;
  lastDate: string; // YYYY-MM-DD
}

export const getTodayDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const useChantState = () => {
  const [loading, setLoading] = useState(true);
  const [lifetimeCount, setLifetimeCount] = useState(0);
  const [todayCount, setTodayCount] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [completedMalas, setCompletedMalas] = useState(0);
  const [malaBeadIndex, setMalaBeadIndex] = useState(0); // 0 to 107
  const [streak, setStreak] = useState<StreakInfo>({ current: 0, best: 0, lastDate: '' });
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [hoursSpent, setHoursSpent] = useState(0);
  const [dailyCounts, setDailyCounts] = useState<DailyCount[]>([]);
  
  // Session tracking timer
  const sessionStartTime = useRef<number>(Date.now());
  const saveTimeoutRef = useRef<any>(null);

  // Load initial data from IndexedDB
  useEffect(() => {
    const loadData = async () => {
      try {
        await db.init();
        const loadedSettings = await db.getSettings();
        setSettings(loadedSettings);

        const loadedLifetime = await db.getValue<number>('lifetime_count', 0);
        setLifetimeCount(loadedLifetime);

        const todayStr = getTodayDateString();
        const loadedToday = await db.getDailyCount(todayStr);
        setTodayCount(loadedToday);

        const loadedMalas = await db.getValue<number>('completed_malas', 0);
        setCompletedMalas(loadedMalas);

        // Mala bead index is based on today's count modulo 108
        setMalaBeadIndex(loadedToday % 108);

        const loadedStreak = await db.getValue<StreakInfo>('streak_info', { current: 0, best: 0, lastDate: '' });
        setStreak(loadedStreak);

        const loadedBadges = await db.getValue<string[]>('unlocked_badges', []);
        setUnlockedBadges(loadedBadges);

        const loadedHours = await db.getValue<number>('hours_spent', 0);
        setHoursSpent(loadedHours);

        const allCounts = await db.getAllDailyCounts();
        setDailyCounts(allCounts);

        // Manage daily streak reset / initialization
        checkAndUpdateStreak(loadedStreak);
      } catch (err) {
        console.error('Error loading data from IndexedDB:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();

    // Start session timer
    sessionStartTime.current = Date.now();
    
    // Save session duration on unmount
    return () => {
      saveSessionDuration();
    };
  }, []);

  // Update background audio when settings change
  useEffect(() => {
    if (settings) {
      audioManager.setBackgroundAudio(settings.selectedBackgroundAudio, settings.bgVolume);
    }
  }, [settings?.selectedBackgroundAudio, settings?.bgVolume]);

  const saveSessionDuration = async () => {
    const durationMs = Date.now() - sessionStartTime.current;
    const durationHours = durationMs / (1000 * 60 * 60);
    if (durationHours > 0.001) {
      try {
        const loadedHours = await db.getValue<number>('hours_spent', 0);
        const newHours = loadedHours + durationHours;
        setHoursSpent(newHours);
        await db.setValue('hours_spent', newHours);
      } catch (e) {
        console.error('Error saving session duration:', e);
      }
    }
    sessionStartTime.current = Date.now(); // Reset timer
  };

  const checkAndUpdateStreak = async (currentStreak: StreakInfo) => {
    const todayStr = getTodayDateString();
    if (currentStreak.lastDate === todayStr) {
      return; // Already chanted today, streak remains same
    }

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const year = yesterday.getFullYear();
    const month = String(yesterday.getMonth() + 1).padStart(2, '0');
    const day = String(yesterday.getDate()).padStart(2, '0');
    const yesterdayStr = `${year}-${month}-${day}`;

    let newStreak = { ...currentStreak };

    if (currentStreak.lastDate === yesterdayStr) {
      // Last chanted yesterday, keep current streak but don't increment yet (will increment on first chant today)
    } else if (currentStreak.lastDate !== '') {
      // Missed a day, reset current streak
      newStreak.current = 0;
    }

    setStreak(newStreak);
    await db.setValue('streak_info', newStreak);
  };

  // Perform advanced haptic feedback based on custom intensity settings
  const triggerHaptic = (type: 'chant' | 'mala' | 'celebration') => {
    if (!settings || !settings.vibrationEnabled || !navigator.vibrate) return;

    const intensity = settings.vibrationIntensity; // 0 to 100
    let durationPattern: number | number[] = 50; // standard chant

    if (type === 'mala') {
      durationPattern = [200, 100, 200];
    } else if (type === 'celebration') {
      durationPattern = [400, 100, 200, 100, 400];
    }

    // Simulate intensity by pulsing the vibration
    if (intensity < 100) {
      if (typeof durationPattern === 'number') {
        const pulse = Math.max(1, Math.round((durationPattern * intensity) / 100));
        navigator.vibrate(pulse);
      } else {
        const adjustedPattern = durationPattern.map((v, i) => {
          if (i % 2 === 0) {
            // vibration
            return Math.max(1, Math.round((v * intensity) / 100));
          }
          return v; // pause remains same
        });
        navigator.vibrate(adjustedPattern);
      }
    } else {
      navigator.vibrate(durationPattern);
    }
  };

  // Check and unlock badges based on progress
  const checkBadges = (newLifetime: number, newToday: number, newStreakVal: number) => {
    const badgesToUnlock = [...unlockedBadges];
    let newlyUnlocked = false;

    const addBadge = (id: string) => {
      if (!badgesToUnlock.includes(id)) {
        badgesToUnlock.push(id);
        newlyUnlocked = true;

        // Custom badge celebration confetti!
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#ffd700', '#ff8c1a', '#ff4d88'],
        });
      }
    };

    // 1. First Chant
    if (newLifetime >= 1) addBadge('first_chant');
    // 2. 108 Club
    if (newToday >= 108) addBadge('club_108');
    // 3. 1008 Club
    if (newToday >= 1008) addBadge('club_1008');
    // 4. One Lakh
    if (newLifetime >= 100000) addBadge('one_lakh');
    // 5. Daily Devotee (7 day streak)
    if (newStreakVal >= 7) addBadge('daily_devotee');
    // 6. Streak Master (40 day streak)
    if (newStreakVal >= 40) addBadge('streak_master');

    // 7. Morning Bhakta (chanted in Brahma Muhurta 4am - 6am)
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 6) addBadge('morning_bhakta');

    // 8. Night Meditation (chanted after 9pm)
    if (hour >= 21 || hour < 4) addBadge('night_meditation');

    if (newlyUnlocked) {
      setUnlockedBadges(badgesToUnlock);
      db.setValue('unlocked_badges', badgesToUnlock);
    }
  };

  // Perform Chant increment by 1
  const incrementChant = async () => {
    const todayStr = getTodayDateString();
    
    // Update local React state instantly for 60fps responsiveness
    const nextLifetime = lifetimeCount + 1;
    const nextToday = todayCount + 1;
    const nextSession = sessionCount + 1;
    const nextBeadIndex = (malaBeadIndex + 1) % 108;

    setLifetimeCount(nextLifetime);
    setTodayCount(nextToday);
    setSessionCount(nextSession);
    setMalaBeadIndex(nextBeadIndex);

    // 1. Haptics
    let isMalaComplete = false;
    let isCelebration = false;

    if (nextBeadIndex === 0 && nextToday > 0) {
      isMalaComplete = true;
      setCompletedMalas(prev => {
        const nextM = prev + 1;
        db.setValue('completed_malas', nextM);
        return nextM;
      });
    }

    if (nextToday > 0 && nextToday % 1008 === 0) {
      isCelebration = true;
    }

    if (isCelebration) {
      triggerHaptic('celebration');
      // Major Celebration Confetti
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ff8c1a', '#eab308', '#ff4d88', '#fffdf9'],
      });
      if (settings?.soundEnabled) {
        audioManager.playTempleBell(440); // Deep resonant bell
        setTimeout(() => audioManager.playTempleBell(554), 150);
        setTimeout(() => audioManager.playTempleBell(659), 300);
      }
    } else if (isMalaComplete) {
      triggerHaptic('mala');
      // Completed Mala Confetti
      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#eab308', '#ff8c1a'],
      });
      if (settings?.soundEnabled) {
        audioManager.playTempleBell(880); // Clear temple bell
      }
    } else {
      triggerHaptic('chant');
      if (settings?.soundEnabled) {
        // Standard chant click synth bell (high pitch)
        audioManager.playTempleBell(1760); 
      }
    }

    // 2. Voice Feedback
    if (settings?.voiceFeedbackEnabled) {
      audioManager.playVoiceFeedback(settings.voiceLanguage);
    }

    // 3. Streak Checking and updating
    let nextStreak = { ...streak };
    if (streak.lastDate !== todayStr) {
      nextStreak.current = streak.current + 1;
      nextStreak.lastDate = todayStr;
      if (nextStreak.current > streak.best) {
        nextStreak.best = nextStreak.current;
      }
      setStreak(nextStreak);
      db.setValue('streak_info', nextStreak);
    }

    // Check Badges Unlocked
    checkBadges(nextLifetime, nextToday, nextStreak.current);

    // 4. Asynchronously update IndexedDB (non-blocking)
    try {
      db.updateDailyCount(todayStr, 1);
      db.setValue('lifetime_count', nextLifetime);
    } catch (e) {
      console.error('Error saving chant to IndexedDB:', e);
    }

    // Debounce updating daily activity state to avoid frequent state refreshes
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      const allCounts = await db.getAllDailyCounts();
      setDailyCounts(allCounts);
    }, 2000);
  };

  // Undo last chant
  const undoLastChant = async () => {
    if (sessionCount <= 0) return;

    const todayStr = getTodayDateString();
    const nextLifetime = Math.max(0, lifetimeCount - 1);
    const nextToday = Math.max(0, todayCount - 1);
    const nextSession = Math.max(0, sessionCount - 1);
    
    // Calculate bead index. If it goes below 0, it wraps back to 107
    let nextBeadIndex = malaBeadIndex - 1;
    if (nextBeadIndex < 0) nextBeadIndex = 107;

    setLifetimeCount(nextLifetime);
    setTodayCount(nextToday);
    setSessionCount(nextSession);
    setMalaBeadIndex(nextBeadIndex);

    // If we just undone a completed mala boundary
    if (malaBeadIndex === 0 && completedMalas > 0) {
      setCompletedMalas(prev => {
        const nextM = Math.max(0, prev - 1);
        db.setValue('completed_malas', nextM);
        return nextM;
      });
    }

    try {
      await db.updateDailyCount(todayStr, -1);
      await db.setValue('lifetime_count', nextLifetime);
      const allCounts = await db.getAllDailyCounts();
      setDailyCounts(allCounts);
    } catch (e) {
      console.error('Error undoing chant in IndexedDB:', e);
    }
  };

  // Reset Session Count
  const resetSession = () => {
    saveSessionDuration();
    setSessionCount(0);
  };

  // Save modified settings
  const updateSettings = async (newSettings: AppSettings) => {
    setSettings(newSettings);
    await db.saveSettings(newSettings);
  };

  // Export progress
  const handleExport = async () => {
    try {
      const dataStr = await db.exportData();
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `radha_radha_jap_backup_${getTodayDateString()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Backup export failed:', e);
    }
  };

  // Import progress
  const handleImport = async (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const content = e.target?.result as string;
          await db.importData(content);
          
          // Reload everything
          const loadedSettings = await db.getSettings();
          setSettings(loadedSettings);
          
          const loadedLifetime = await db.getValue<number>('lifetime_count', 0);
          setLifetimeCount(loadedLifetime);
          
          const todayStr = getTodayDateString();
          const loadedToday = await db.getDailyCount(todayStr);
          setTodayCount(loadedToday);
          
          const loadedMalas = await db.getValue<number>('completed_malas', 0);
          setCompletedMalas(loadedMalas);
          setMalaBeadIndex(loadedToday % 108);
          
          const loadedStreak = await db.getValue<StreakInfo>('streak_info', { current: 0, best: 0, lastDate: '' });
          setStreak(loadedStreak);
          
          const loadedBadges = await db.getValue<string[]>('unlocked_badges', []);
          setUnlockedBadges(loadedBadges);

          const loadedHours = await db.getValue<number>('hours_spent', 0);
          setHoursSpent(loadedHours);

          const allCounts = await db.getAllDailyCounts();
          setDailyCounts(allCounts);

          resolve(true);
        } catch (err) {
          console.error('Import failed:', err);
          resolve(false);
        }
      };
      reader.readAsText(file);
    });
  };

  // Spiritual Level naming based on lifetime count
  const getSpiritualLevel = () => {
    if (lifetimeCount < 108) return 'levels.beginner';
    if (lifetimeCount < 1008) return 'levels.devotee';
    if (lifetimeCount < 10008) return 'levels.seavak';
    if (lifetimeCount < 50000) return 'levels.premBhakta';
    if (lifetimeCount < 100000) return 'levels.rasikBhakta';
    return 'levels.paramBhakta';
  };

  return {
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
    getSpiritualLevel,
    todayDateString: getTodayDateString()
  };
};
export default useChantState;
