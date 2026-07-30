import React from 'react';

import { Brain, Sparkles, HelpCircle, Activity, Globe, Flame, Volume2, VolumeX, Dna } from 'lucide-react';

interface HeaderProps {
  onOpenGuide: () => void;
  onOpenGeneLab: () => void;
  onToggleAudio: () => void;
  isAudioMuted: boolean;
  population: number;
  generation: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenGuide,
  onOpenGeneLab,
  onToggleAudio,
  isAudioMuted,
  population,
  generation
}) => {
  return (
    <header className="w-full bg-slate-900/90 border-b border-slate-800 backdrop-blur-md px-4 py-2.5 text-slate-100 flex items-center justify-between dir-rtl z-20 shadow-lg">
      {/* Title & Logo */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-400 shadow-md">
          <Brain className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-base sm:text-lg bg-clip-text text-transparent bg-gradient-to-l from-slate-100 via-cyan-200 to-emerald-300">
            عالم الظلام: محاكاة الحياة الاصطناعية (Artificial Life)
          </h1>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            نظام بيئي ذكي يربط بين الجينات الوراثية، الشبكات العصبية، والقرارات الحركية للتطور.
          </p>
        </div>
      </div>

      {/* Stats, Sound Controls & Actions */}
      <div className="flex items-center gap-2.5">
        <div className="hidden md:flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-slate-300">
          <span className="flex items-center gap-1 text-cyan-400 font-bold">
            <Globe className="w-3.5 h-3.5" /> الجيل {generation}
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <Activity className="w-3.5 h-3.5" /> {population} كائن حي
          </span>
        </div>

        {/* Ambient Sound Button */}
        <button
          onClick={onToggleAudio}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border shadow-sm ${
            !isAudioMuted
              ? 'bg-purple-950/80 border-purple-500/60 text-purple-300 animate-pulse'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title={isAudioMuted ? 'تشغيل الأصوات الحيوية البيئية (Ambient Sounds)' : 'كتم أصوات البيئة'}
        >
          {!isAudioMuted ? <Volume2 className="w-4 h-4 text-purple-400" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{!isAudioMuted ? 'صوت البيئة 🔊' : 'الأصوات 🔇'}</span>
        </button>

        {/* Gene Lab Button */}
        <button
          onClick={onOpenGeneLab}
          className="px-3 py-1.5 rounded-xl bg-purple-900/40 hover:bg-purple-900/60 text-purple-200 border border-purple-700/60 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
        >
          <Dna className="w-4 h-4 text-purple-400 animate-bounce" />
          <span className="hidden sm:inline">مختبر الجينات 🧬</span>
        </button>

        {/* Guide Modal Button */}
        <button
          onClick={onOpenGuide}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-cyan-400" />
          <span className="hidden sm:inline">الدليل</span>
        </button>
      </div>
    </header>
  );
};

