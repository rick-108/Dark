import React, { useState } from 'react';

import { Play, Pause, FastForward, RotateCcw, Plus, Sparkles, Sprout, AlertTriangle, Shield, Sliders, Activity, Users, Flame, Eye, Compass, Dna, Brain, ChevronDown, ChevronUp, ScrollText, Swords, Sun, Snowflake } from 'lucide-react';

import { ToolType, WorldConfig, WorldStats, DisasterType } from '../types';

interface DashboardProps {
  stats: WorldStats;
  config: WorldConfig;
  onUpdateConfig: (newConfig: Partial<WorldConfig>) => void;
  isRunning: boolean;
  onTogglePlay: () => void;
  onStepFrame: () => void;
  onResetWorld: () => void;
  activeTool: ToolType;
  onChangeTool: (tool: ToolType) => void;
  fogOfWar: boolean;
  onToggleFogOfWar: () => void;
  showSenseRadius: boolean;
  onToggleSenseRadius: () => void;
  onOpenBrainScanner: () => void;
  onOpenPhyloTree: () => void;
  onOpenArena: () => void;
  onTriggerDisaster: (type?: DisasterType) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  config,
  onUpdateConfig,
  isRunning,
  onTogglePlay,
  onStepFrame,
  onResetWorld,
  activeTool,
  onChangeTool,
  fogOfWar,
  onToggleFogOfWar,
  showSenseRadius,
  onToggleSenseRadius,
  onOpenBrainScanner,
  onOpenPhyloTree,
  onOpenArena,
  onTriggerDisaster
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  return (
    <div className="bg-slate-900/95 border border-slate-800 backdrop-blur-xl rounded-2xl p-3 sm:p-4 shadow-2xl text-slate-100 dir-rtl flex flex-col gap-3 w-full max-h-[75vh] overflow-y-auto transition-all">
      {/* Active Disaster HUD Banner */}
      {stats.activeDisaster && (
        <div className="bg-gradient-to-r from-red-950/90 via-amber-950/80 to-purple-950/90 border border-amber-500/50 rounded-xl p-3 flex flex-col gap-1.5 animate-pulse shadow-lg shadow-amber-500/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{stats.activeDisaster.icon}</span>
              <span className="font-bold text-amber-300 text-xs sm:text-sm">{stats.activeDisaster.name}</span>
            </div>
            <span className="text-[11px] font-mono text-amber-200 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-800">
              متبقي: {Math.ceil(stats.activeDisaster.remainingFrames / 60)}s
            </span>
          </div>
          <p className="text-[11px] text-slate-200">{stats.activeDisaster.description}</p>
          <div className="w-full bg-slate-900/80 h-1 rounded-full overflow-hidden">
            <div
              className="bg-amber-400 h-full transition-all duration-300"
              style={{
                width: `${(stats.activeDisaster.remainingFrames / stats.activeDisaster.totalDuration) * 100}%`
              }}
            />
          </div>
        </div>
      )}

      {/* Latest Major Event Live Ticker Bar */}
      {stats.logs && stats.logs.length > 0 && (
        <div
          onClick={onOpenPhyloTree}
          className="bg-slate-950/80 border border-slate-800/90 hover:border-amber-500/50 rounded-xl px-3 py-1.5 flex items-center justify-between cursor-pointer transition-all text-xs group"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="text-sm">{stats.logs[0].icon}</span>
            <span className="font-bold text-amber-300 text-[11px] flex-shrink-0">{stats.logs[0].title}:</span>
            <span className="text-slate-300 text-[11px] truncate">{stats.logs[0].description}</span>
          </div>
          <span className="text-[10px] text-amber-400 font-medium group-hover:underline flex-shrink-0 mr-2">
            عرض السجل الكامل 📜 ←
          </span>
        </div>
      )}

      {/* Top Header Bar with Collapse Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePlay}
            className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
              isRunning
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-emerald-400" />}
            <span>{isRunning ? 'إيقاف' : 'تشغيل'}</span>
          </button>

          <button
            onClick={onStepFrame}
            disabled={isRunning}
            className="p-1.5 sm:p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-750 disabled:opacity-40 text-xs flex items-center gap-1"
            title="إطار واحد (Step Frame)"
          >
            <FastForward className="w-4 h-4" />
          </button>

          <button
            onClick={onResetWorld}
            className="p-1.5 sm:p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 text-xs flex items-center gap-1"
            title="إعادة بناء العالم"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Multipliers */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {[1, 2, 5, 10].map(speed => (
            <button
              key={speed}
              onClick={() => onUpdateConfig({ gameSpeed: speed })}
              className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                config.gameSpeed === speed
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>

        {/* BrainScanner, PhyloTree & Collapse Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPhyloTree}
            className="px-2.5 py-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 hover:bg-indigo-500/30 text-xs font-bold flex items-center gap-1 transition-all"
          >
            <Dna className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span className="hidden sm:inline">الأنساب</span>
          </button>

          <button
            onClick={onOpenBrainScanner}
            className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 text-xs font-bold flex items-center gap-1 transition-all"
          >
            <Brain className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span className="hidden sm:inline">العقل</span>
          </button>

          <button
            onClick={onOpenArena}
            className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/50 hover:bg-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
          >
            <Swords className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
            <span>ساحة العمالقة ⚔️</span>
          </button>

          <button
            onClick={() => setIsCollapsed(prev => !prev)}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 text-xs flex items-center gap-1"
            title={isCollapsed ? 'توسيع اللوحة' : 'طي اللوحة'}
          >
            {isCollapsed ? <ChevronUp className="w-4 h-4 text-cyan-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* Expanded Controls Body */}
      {!isCollapsed && (
        <>
          {/* Main Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] sm:text-[11px] text-slate-400 block">الكائنات الحية</span>
                <span className="text-base sm:text-xl font-bold font-mono text-cyan-400">{stats.population}</span>
              </div>
              <Users className="w-5 h-5 text-cyan-500/40" />
            </div>

            <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] sm:text-[11px] text-slate-400 block">أعلى جيل</span>
                <span className="text-base sm:text-xl font-bold font-mono text-purple-400">الجيل {stats.generation}</span>
              </div>
              <Dna className="w-5 h-5 text-purple-500/40" />
            </div>

            <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] sm:text-[11px] text-slate-400 block">النباتات المضيئة</span>
                <span className="text-base sm:text-xl font-bold font-mono text-emerald-400">{stats.foodCount}</span>
              </div>
              <Sprout className="w-5 h-5 text-emerald-500/40" />
            </div>

            <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] sm:text-[11px] text-slate-400 block">متوسط الطاقة</span>
                <span className="text-base sm:text-xl font-bold font-mono text-amber-400">{stats.avgEnergy}</span>
              </div>
              <Flame className="w-5 h-5 text-amber-500/40" />
            </div>
          </div>

          {/* Dynamic Climate & Seasons HUD Card */}
          {stats.seasonState && (
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 flex flex-col gap-1.5 shadow-inner">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{stats.seasonState.icon}</span>
                  <div>
                    <span className="font-bold text-slate-200" style={{ color: stats.seasonState.color }}>
                      {stats.seasonState.name}
                    </span>
                    <span className="text-[10px] text-slate-400 block">{stats.seasonState.description}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-amber-300">
                    الأيض: x{stats.seasonState.energyMetabolismMultiplier.toFixed(2)}
                  </span>
                  <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-emerald-300">
                    الطعام: x{stats.seasonState.foodGrowthMultiplier.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Season Progress Bar */}
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${stats.seasonState.seasonProgress * 100}%`,
                    backgroundColor: stats.seasonState.color
                  }}
                />
              </div>
            </div>
          )}
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-300 block">أدوات التحكم واللمس (God Tools):</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'select', label: '🎯 تحديد وتتبع', icon: Compass },
                { id: 'spawn_entity', label: '🧬 تفريخ كائن', icon: Plus },
                { id: 'spawn_plant', label: '🌱 زراعة نبتة', icon: Sprout },
                { id: 'spawn_meat', label: '⚡ طاقة مكثفة', icon: Sparkles },
                { id: 'hazard', label: '⚠️ منطقة خطر', icon: AlertTriangle }
              ].map(tool => {
                const Icon = tool.icon;
                const isSelected = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    onClick={() => onChangeTool(tool.id as ToolType)}
                    className={`py-1 px-2.5 rounded-xl text-[11px] font-medium flex items-center gap-1 border transition-all ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-md shadow-cyan-500/10'
                        : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Disaster Trigger Bar */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>إطلاق الكوارث الطبيعية والأحداث البيئية:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { type: 'energy_storm', label: '⚡ عاصفة طاقة', color: 'bg-cyan-950/60 border-cyan-700/60 text-cyan-300 hover:bg-cyan-900/80' },
                { type: 'famine', label: '🍂 مجاعة وجفاف', color: 'bg-amber-950/60 border-amber-700/60 text-amber-300 hover:bg-amber-900/80' },
                { type: 'viral_epidemic', label: '☣️ وباء طفرات', color: 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/80' },
                { type: 'heat_wave', label: '☀️ موجة حرارة', color: 'bg-rose-950/60 border-rose-700/60 text-rose-300 hover:bg-rose-900/80' }
              ].map(d => (
                <button
                  key={d.type}
                  onClick={() => onTriggerDisaster(d.type as DisasterType)}
                  className={`py-1 px-2.5 rounded-xl text-[11px] font-bold border transition-all ${d.color}`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders & Visual Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-800 pt-2.5">
            {/* Sliders */}
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-0.5">
                  <span>كثافة تجدد الطعام:</span>
                  <span className="font-mono text-emerald-400">{config.foodRespawnRate.toFixed(1)}/ثانية</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="5.0"
                  step="0.2"
                  value={config.foodRespawnRate}
                  onChange={e => onUpdateConfig({ foodRespawnRate: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-0.5">
                  <span>مضاعف الطفرات الجينية:</span>
                  <span className="font-mono text-purple-400">{config.mutationRateMultiplier.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="3.0"
                  step="0.1"
                  value={config.mutationRateMultiplier}
                  onChange={e => onUpdateConfig({ mutationRateMultiplier: parseFloat(e.target.value) })}
                  className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Visual Toggles */}
            <div className="flex flex-col justify-center gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/80">
              <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                <span>عرض مدى استشعار الكائنات ⭕</span>
                <input
                  type="checkbox"
                  checked={showSenseRadius}
                  onChange={onToggleSenseRadius}
                  className="accent-cyan-500 w-3.5 h-3.5 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                <span>تفعيل ضباب الحرب (Fog of War) 🌌</span>
                <input
                  type="checkbox"
                  checked={fogOfWar}
                  onChange={onToggleFogOfWar}
                  className="accent-cyan-500 w-3.5 h-3.5 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
