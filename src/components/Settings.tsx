import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, Smartphone, Languages, Bell, Download, Upload, 
  BookOpen, FileText, Check, ShieldAlert
} from 'lucide-react';
import { getTranslation } from '../utils/i18n';
import type { LanguageType } from '../utils/i18n';
import { db } from '../utils/db';
import type { AppSettings, ChantSession } from '../utils/db';

interface SettingsProps {
  settings: AppSettings;
  updateSettings: (s: AppSettings) => void;
  handleExport: () => void;
  handleImport: (file: File) => Promise<boolean>;
  todayCount: number;
}

const DEVOTIONAL_QUOTES = [
  {
    en: "Wherever the holy name of Radha is chanted, Lord Krishna is always present, listening with ultimate joy.",
    hi: "जहाँ भी श्री राधा का पावन नाम कीर्तित होता है, वहाँ भगवान श्री कृष्ण परम आनंद से सुनते हुए सदैव विराजमान रहते हैं।"
  },
  {
    en: "Chant Radha Radha and let the divine sweetness of Vrindavan fill your heart with pure devotion.",
    hi: "राधा राधा जपें और वृंदावन की दिव्य मधुरता को अपने हृदय में विशुद्ध भक्ति के रूप में समाहित होने दें।"
  },
  {
    en: "The name of Radha is the key that unlocks the door to the highest spiritual realms of Prema Bhakti.",
    hi: "श्री राधा नाम वह चाबी है जो प्रेम भक्ति के सर्वोच्च आध्यात्मिक लोकों के द्वार खोलती है।"
  },
  {
    en: "Every single chant that repeats 'Radha' washes away the dust of lifetimes and aligns you with divine grace.",
    hi: "हर एक 'राधा' नाम का जप जन्म-जन्मांतर के मैल को धो देता है और आपको भगवत्कृपा से जोड़ता है।"
  },
  {
    en: "The Yamuna river, the peacock feathers, the dust of Vrindavan—all sing the glory of Sri Radha.",
    hi: "यमुना की लहरें, मयूर पंख और वृंदावन की पावन रज—सब मिलकर श्री राधा जी की कीर्ति गाते हैं।"
  }
];

export const Settings: React.FC<SettingsProps> = ({
  settings,
  updateSettings,
  handleExport,
  handleImport,
  todayCount
}) => {
  const lang = settings.language;
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Local state
  const [sessions, setSessions] = useState<ChantSession[]>([]);
  const [sessionNote, setSessionNote] = useState('');
  const [isNoteSaving, setIsNoteSaving] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [randomQuote, setRandomQuote] = useState({ en: '', hi: '' });

  // Load random quote and sessions log
  useEffect(() => {
    // Quote of the day selection
    const index = Math.floor(Math.random() * DEVOTIONAL_QUOTES.length);
    setRandomQuote(DEVOTIONAL_QUOTES[index]);
    
    // Load session logs from DB
    loadSessionLogs();
  }, []);

  const loadSessionLogs = async () => {
    const logs = await db.getSessions(15); // Get last 15 sessions
    setSessions(logs);
  };

  const handleToggleVibration = () => {
    updateSettings({
      ...settings,
      vibrationEnabled: !settings.vibrationEnabled
    });
  };

  const handleVibeIntensityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({
      ...settings,
      vibrationIntensity: Number(e.target.value)
    });
  };

  const handleToggleSound = () => {
    updateSettings({
      ...settings,
      soundEnabled: !settings.soundEnabled
    });
  };

  const handleToggleVoice = () => {
    updateSettings({
      ...settings,
      voiceFeedbackEnabled: !settings.voiceFeedbackEnabled
    });
  };

  const handleVoiceLangChange = (langSelect: string) => {
    updateSettings({
      ...settings,
      voiceLanguage: langSelect
    });
  };

  const handleLanguageChange = (newLang: LanguageType) => {
    updateSettings({
      ...settings,
      language: newLang
    });
  };

  const handleAudioTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateSettings({
      ...settings,
      selectedBackgroundAudio: e.target.value
    });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({
      ...settings,
      bgVolume: Number(e.target.value)
    });
  };

  // Import JSON trigger
  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const success = await handleImport(files[0]);
    if (success) {
      setImportStatus('success');
      loadSessionLogs();
    } else {
      setImportStatus('failed');
    }

    setTimeout(() => setImportStatus('idle'), 4000);
  };

  const triggerImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Add notes/log current daily session
  const handleSaveSessionNotes = async () => {
    if (todayCount === 0) return;
    setIsNoteSaving(true);
    
    try {
      const newSession: ChantSession = {
        timestamp: Date.now(),
        count: todayCount,
        notes: sessionNote.trim() || undefined
      };
      await db.addSession(newSession);
      setSessionNote('');
      loadSessionLogs();
    } catch (e) {
      console.error(e);
    } finally {
      setIsNoteSaving(false);
    }
  };

  return (
    <div className="flex flex-col w-full h-full pb-24 overflow-y-auto px-5 select-none animate-fadeIn">
      <h2 className="mt-4 font-display text-2xl font-bold text-saffron-800 dark:text-gold-500">
        {getTranslation(lang, 'settings')}
      </h2>

      {/* Inspirational Devotional Quote */}
      <div className="mt-4 p-4 rounded-2xl bg-gradient-to-tr from-saffron-500/10 to-rosepink-500/10 dark:from-saffron-950/20 dark:to-rosepink-950/20 border border-saffron-100/40 dark:border-saffron-900/10 flex flex-col gap-2 italic text-center">
        <BookOpen className="w-4.5 h-4.5 text-saffron-500 mx-auto" />
        <p className="text-xs font-semibold leading-relaxed text-cream-950 dark:text-cream-50">
          "{lang === 'hi' || lang === 'sa' ? randomQuote.hi : randomQuote.en}"
        </p>
        <span className="text-[9px] uppercase tracking-widest text-rosepink-500 dark:text-rosepink-400 font-bold not-italic">
          Vrindavan Nitya Prerana
        </span>
      </div>

      {/* Language Selector */}
      <div className="mt-4 p-4 rounded-2xl glass-panel flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-gold-500">
          <Languages className="w-4 h-4" />
          <span>{getTranslation(lang, 'languageSelect')}</span>
        </div>
        
        <div className="grid grid-cols-4 gap-2">
          {[
            { code: 'en', label: 'English' },
            { code: 'hi', label: 'हिंदी' },
            { code: 'pa', label: 'ਪੰਜਾਬੀ' },
            { code: 'sa', label: 'संस्कृतम्' }
          ].map(opt => (
            <button
              key={opt.code}
              onClick={() => handleLanguageChange(opt.code as LanguageType)}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                lang === opt.code
                  ? 'bg-saffron-500 text-white shadow-sm'
                  : 'bg-white/40 dark:bg-black/25'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Vibration Setting */}
      <div className="mt-4 p-4 rounded-2xl glass-panel flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-gold-500">
            <Smartphone className="w-4 h-4" />
            <span>{getTranslation(lang, 'vibrationSetting')}</span>
          </div>
          <button
            onClick={handleToggleVibration}
            className={`w-12 h-6 rounded-full transition-all duration-300 relative ${
              settings.vibrationEnabled ? 'bg-saffron-500' : 'bg-cream-300 dark:bg-cream-800'
            }`}
          >
            <div 
              className={`w-4.5 h-4.5 rounded-full bg-white absolute top-[3px] transition-all ${
                settings.vibrationEnabled ? 'left-[26px]' : 'left-[4px]'
              }`}
            />
          </button>
        </div>

        {settings.vibrationEnabled && (
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-[10px] opacity-75 font-semibold">
              <span>{getTranslation(lang, 'vibeStrength')}</span>
              <span>{settings.vibrationIntensity}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={settings.vibrationIntensity}
              onChange={handleVibeIntensityChange}
              className="w-full h-1 bg-cream-200 dark:bg-cream-900 rounded-lg appearance-none cursor-pointer accent-saffron-500"
            />
          </div>
        )}
      </div>

      {/* Sound Settings */}
      <div className="mt-4 p-4 rounded-2xl glass-panel flex flex-col gap-4.5">
        {/* Play click sound toggler */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-gold-500">
            <Volume2 className="w-4 h-4" />
            <span>{getTranslation(lang, 'soundSetting')}</span>
          </div>
          <button
            onClick={handleToggleSound}
            className={`w-12 h-6 rounded-full transition-all duration-300 relative ${
              settings.soundEnabled ? 'bg-saffron-500' : 'bg-cream-300 dark:bg-cream-800'
            }`}
          >
            <div 
              className={`w-4.5 h-4.5 rounded-full bg-white absolute top-[3px] transition-all ${
                settings.soundEnabled ? 'left-[26px]' : 'left-[4px]'
              }`}
            />
          </button>
        </div>

        {/* Voice Feedback Toggler */}
        <div className="flex items-center justify-between border-t border-cream-100 dark:border-cream-950/20 pt-3.5">
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-gold-500">
              {getTranslation(lang, 'voiceFeedback')}
            </span>
            <span className="text-[10px] opacity-60 mt-0.5">Calls Speech Synth saying "Radha"</span>
          </div>
          <button
            onClick={handleToggleVoice}
            className={`w-12 h-6 rounded-full transition-all duration-300 relative ${
              settings.voiceFeedbackEnabled ? 'bg-saffron-500' : 'bg-cream-300 dark:bg-cream-800'
            }`}
          >
            <div 
              className={`w-4.5 h-4.5 rounded-full bg-white absolute top-[3px] transition-all ${
                settings.voiceFeedbackEnabled ? 'left-[26px]' : 'left-[4px]'
              }`}
            />
          </button>
        </div>

        {settings.voiceFeedbackEnabled && (
          <div className="flex items-center justify-between bg-white/20 dark:bg-black/10 p-2.5 rounded-xl border border-cream-200/40 dark:border-cream-800/10">
            <span className="text-[10px] font-semibold opacity-70">Voice Pitch Language</span>
            <div className="flex gap-2">
              <button
                onClick={() => handleVoiceLangChange('hi')}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold ${
                  settings.voiceLanguage === 'hi' ? 'bg-saffron-500 text-white' : 'bg-white/40 dark:bg-black/20'
                }`}
              >
                Hindi Vocal
              </button>
              <button
                onClick={() => handleVoiceLangChange('en')}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold ${
                  settings.voiceLanguage === 'en' ? 'bg-saffron-500 text-white' : 'bg-white/40 dark:bg-black/20'
                }`}
              >
                English Vocal
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Background Ambience controls */}
      <div className="mt-4 p-4 rounded-2xl glass-panel flex flex-col gap-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-gold-500">
          <Volume2 className="w-4 h-4" />
          <span>{getTranslation(lang, 'bgMantra')}</span>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-semibold opacity-70 mb-0.5">{getTranslation(lang, 'selectAudio')}</label>
          <select
            value={settings.selectedBackgroundAudio}
            onChange={handleAudioTypeChange}
            className="w-full p-2.5 rounded-xl bg-white/50 dark:bg-[#1a140f] border border-cream-200 dark:border-cream-800 text-xs font-bold outline-none cursor-pointer"
          >
            <option value="none">{getTranslation(lang, 'none')}</option>
            <option value="flute">{getTranslation(lang, 'flute')}</option>
            <option value="bells">{getTranslation(lang, 'bells')}</option>
            <option value="birds">{getTranslation(lang, 'birds')}</option>
            <option value="yamuna">{getTranslation(lang, 'yamuna')}</option>
            <option value="mantra">{getTranslation(lang, 'mantra')}</option>
          </select>
        </div>

        {settings.selectedBackgroundAudio !== 'none' && (
          <div className="flex flex-col gap-2 border-t border-cream-100 dark:border-cream-950/20 pt-3">
            <div className="flex justify-between text-[10px] opacity-75 font-semibold">
              <span>{getTranslation(lang, 'volume')}</span>
              <span>{settings.bgVolume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.bgVolume}
              onChange={handleVolumeChange}
              className="w-full h-1 bg-cream-200 dark:bg-cream-900 rounded-lg appearance-none cursor-pointer accent-saffron-500"
            />
          </div>
        )}
      </div>

      {/* Daily Reminders */}
      <div className="mt-4 p-4 rounded-2xl glass-panel flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-gold-500">
          <Bell className="w-4 h-4" />
          <span>{getTranslation(lang, 'reminderSetting')}</span>
        </div>
        <p className="text-[10px] opacity-60 leading-relaxed">
          PWA local notifications will alert you daily to complete your Radha Radha Jap.
        </p>
        
        <div className="flex items-center justify-between border-t border-cream-100 dark:border-cream-950/20 pt-3">
          <span className="text-xs font-semibold opacity-70">Daily Alert Reminder</span>
          <button
            onClick={() => {
              // Toggle or prompt notification permissions
              if ('Notification' in window) {
                Notification.requestPermission().then(permission => {
                  if (permission === 'granted') {
                    console.log('Notification permission granted.');
                  }
                });
              }
            }}
            className="px-3.5 py-1.5 rounded-xl bg-saffron-500 text-white font-bold text-[10px] shadow-sm shadow-saffron-500/10 active:scale-98 transition-transform"
          >
            Authorize Alerts
          </button>
        </div>
      </div>

      {/* Session History & Notes Logger */}
      <div className="mt-4 p-4 rounded-2xl glass-panel flex flex-col gap-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-gold-500">
          <FileText className="w-4 h-4" />
          <span>Session Log Notes</span>
        </div>
        
        {todayCount > 0 ? (
          <div className="flex flex-col gap-2.5">
            <textarea
              placeholder="Record any spiritual thoughts, realizations, or meditation notes from today's chanting..."
              value={sessionNote}
              onChange={(e) => setSessionNote(e.target.value)}
              className="w-full p-2.5 h-16 rounded-xl bg-white/40 dark:bg-black/10 border border-cream-200 dark:border-cream-800 text-xs font-medium outline-none resize-none focus:border-saffron-400"
            />
            <button
              onClick={handleSaveSessionNotes}
              disabled={isNoteSaving}
              className="w-full bg-saffron-500 text-white py-2 rounded-xl text-xs font-bold shadow-md shadow-saffron-500/20 disabled:opacity-50 active:scale-98"
            >
              {isNoteSaving ? 'Saving Notes...' : 'Log Current Session Notes'}
            </button>
          </div>
        ) : (
          <div className="text-center py-2 text-[10px] opacity-60 bg-white/20 dark:bg-black/10 rounded-xl">
            Complete chants today to write a session note log.
          </div>
        )}

        {/* History Listing */}
        {sessions.length > 0 && (
          <div className="flex flex-col gap-2 mt-2">
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-65">Recent Logs</span>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
              {sessions.map((sess, idx) => (
                <div key={sess.id || idx} className="bg-white/30 dark:bg-black/20 p-2.5 rounded-xl border border-cream-200/50 dark:border-cream-950/20 flex flex-col gap-1">
                  <div className="flex justify-between text-[9px] opacity-60">
                    <span className="font-semibold">{new Date(sess.timestamp).toLocaleDateString()}</span>
                    <span className="font-bold text-saffron-600 dark:text-gold-500">{sess.count} Chants</span>
                  </div>
                  {sess.notes && (
                    <p className="text-[10px] font-medium leading-relaxed italic opacity-85">
                      "{sess.notes}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Backup and Restore */}
      <div className="mt-4 p-4 rounded-2xl glass-panel flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-gold-500">
          <Download className="w-4 h-4" />
          <span>{getTranslation(lang, 'dataBackup')}</span>
        </div>
        
        {importStatus === 'success' && (
          <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-700 dark:text-green-400 p-2.5 rounded-xl text-[10px] font-bold">
            <Check className="w-4 h-4" />
            <span>{getTranslation(lang, 'restoreSuccess')}</span>
          </div>
        )}

        {importStatus === 'failed' && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 p-2.5 rounded-xl text-[10px] font-bold">
            <ShieldAlert className="w-4 h-4" />
            <span>{getTranslation(lang, 'restoreFailed')}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 mt-1">
          <button
            onClick={handleExport}
            className="bg-white/40 dark:bg-black/25 hover:bg-white/60 p-3 rounded-xl flex items-center justify-center gap-2 font-bold text-xs shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-saffron-500" />
            <span>{getTranslation(lang, 'exportBackup')}</span>
          </button>

          <button
            onClick={triggerImportClick}
            className="bg-white/40 dark:bg-black/25 hover:bg-white/60 p-3 rounded-xl flex items-center justify-center gap-2 font-bold text-xs shadow-sm transition-colors"
          >
            <Upload className="w-4 h-4 text-rosepink-500" />
            <span>Import backup</span>
          </button>
        </div>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImportFileChange}
          accept=".json"
          className="hidden"
        />
      </div>
    </div>
  );
};
export default Settings;
