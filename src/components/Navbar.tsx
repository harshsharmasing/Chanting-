import React from 'react';
import { Sparkles, Disc, BarChart2, Award, Settings } from 'lucide-react';
import { getTranslation } from '../utils/i18n';
import type { LanguageType } from '../utils/i18n';

export type AppTab = 'chant' | 'mala' | 'stats' | 'badges' | 'settings';

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  language: LanguageType;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, language }) => {
  const tabs = [
    { id: 'chant', icon: <Sparkles className="w-5 h-5" />, labelKey: 'chant' },
    { id: 'mala', icon: <Disc className="w-5 h-5" />, labelKey: 'mala' },
    { id: 'stats', icon: <BarChart2 className="w-5 h-5" />, labelKey: 'stats' },
    { id: 'badges', icon: <Award className="w-5 h-5" />, labelKey: 'badges' },
    { id: 'settings', icon: <Settings className="w-5 h-5" />, labelKey: 'settings' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 glass-nav safe-pb shadow-lg border-t border-cream-200/50 dark:border-cream-950/20 select-none">
      <div className="flex items-center justify-around py-2.5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AppTab)}
              className={`flex flex-col items-center gap-1.5 px-3 py-1 cursor-pointer transition-all ${
                isActive 
                  ? 'text-saffron-600 dark:text-gold-400 font-extrabold scale-110' 
                  : 'text-cream-900/50 dark:text-cream-50/40 hover:text-cream-900/70'
              }`}
            >
              <div className={`transition-transform duration-200 ${isActive ? 'translate-y-[-2px]' : ''}`}>
                {tab.icon}
              </div>
              <span className="text-[9px] uppercase tracking-widest font-semibold">
                {getTranslation(language, tab.labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
export default Navbar;
