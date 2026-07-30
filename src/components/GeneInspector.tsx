import React from 'react';

import { Dna, FastForward, Eye, Shield, Flame, Activity, Crosshair, Sparkles, Heart, HeartPulse, UserCheck, Zap } from 'lucide-react';

import { EntityData } from '../types';

interface GeneInspectorProps {
  entity: EntityData | null;
  cameraFollow: boolean;
  onToggleCameraFollow: () => void;
  onBoostEnergy: (id: string) => void;
  onCloneEntity: (id: string) => void;
  onDeselect: () => void;
}

export const GeneInspector: React.FC<GeneInspectorProps> = ({
  entity,
  cameraFollow,
  onToggleCameraFollow,
  onBoostEnergy,
  onCloneEntity,
  onDeselect
}) => {
  if (!entity) return null;

  const { genome } = entity;

  const getStateLabel = (state: string) => {
    switch (state) {
      case 'searching': return { label: 'استكشاف وحس', color: 'text-sky-400 bg-sky-950/40 border-sky-800/40' };
      case 'eating': return { label: 'يتغذى الآن 🥦', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40' };
      case 'fleeing': return { label: 'هروب من خطر! ⚠️', color: 'text-rose-400 bg-rose-950/40 border-rose-800/40' };
      case 'mating': return { label: 'تزاوج وانقسام ❤️', color: 'text-pink-400 bg-pink-950/40 border-pink-800/40' };
      case 'sleeping': return { label: 'نوم وراحة عميقة 💤', color: 'text-indigo-400 bg-indigo-950/40 border-indigo-800/40' };
      case 'resting': return { label: 'استراحة وتجديد 💤', color: 'text-indigo-300 bg-indigo-950/50 border-indigo-700/50' };
      case 'exploring': return { label: 'استكشاف الجغرافيا 🗺️', color: 'text-cyan-300 bg-cyan-950/50 border-cyan-700/50' };
      case 'attacking': return { label: 'قتال وافتراس ⚔️', color: 'text-red-400 bg-red-950/60 border-red-700/60 animate-pulse' };
      case 'defending': return { label: 'دفاع وتكتل 🛡️', color: 'text-amber-400 bg-amber-950/60 border-amber-700/60' };
      case 'sharing': return { label: 'تشارك طاقة ⚡', color: 'text-teal-300 bg-teal-950/60 border-teal-700/60' };
      case 'hiding': return { label: 'اختباء وتحصن خلف صخرة 🥷', color: 'text-sky-300 bg-sky-950/70 border-sky-600/60' };
      case 'ambushing': return { label: 'تربص وكمين محكم 🗡️', color: 'text-purple-300 bg-purple-950/70 border-purple-600/60 animate-pulse' };
      case 'rallying': return { label: 'تجمع واستجابة لإشارة الاستغاثة 📢', color: 'text-amber-300 bg-amber-950/70 border-amber-600/60 animate-bounce' };
      case 'aging': return { label: 'مرحلة الشيخوخة ⌛', color: 'text-amber-200 bg-stone-900/80 border-amber-800/50' };
      default: return { label: 'حالة نشطة', color: 'text-slate-400 bg-slate-800 border-slate-700' };
    }
  };

  const status = getStateLabel(entity.state);
  const agePercent = Math.min(100, Math.round((entity.age / genome.lifespan) * 100));

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-4 backdrop-blur-xl shadow-2xl text-slate-100 dir-rtl flex flex-col gap-3.5 w-full max-w-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-lg border"
            style={{
              backgroundColor: `hsl(${genome.hue}, 70%, 45%)`,
              borderColor: `hsl(${genome.hue}, 90%, 65%)`
            }}
          >
            {entity.isLeader ? '👑' : '🧬'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-100 text-sm">{entity.name}</h3>
              {entity.isLeader && (
                <span className="bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.5 rounded border border-amber-500/30">
                  قائد السلالة
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">الجيل {entity.generation} • العمر: {entity.age} / {genome.lifespan}</p>
          </div>
        </div>

        <button
          onClick={onDeselect}
          className="text-slate-400 hover:text-slate-200 text-xs px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800"
        >
          إغلاق
        </button>
      </div>

      {/* Clan Alliance & Combat Power Badge */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl px-2.5 py-1.5 flex items-center justify-between text-xs">
          <span className="text-slate-400 text-[10px]">القبيلة:</span>
          <span
            className="font-semibold text-[10px] px-1.5 py-0.5 rounded-md border"
            style={{
              color: `hsl(${entity.clanHue}, 90%, 75%)`,
              backgroundColor: `hsla(${entity.clanHue}, 70%, 20%, 0.4)`,
              borderColor: `hsla(${entity.clanHue}, 80%, 40%, 0.4)`
            }}
          >
            {entity.clanName}
          </span>
        </div>

        <div className="bg-slate-950/70 border border-amber-900/40 rounded-xl px-2.5 py-1.5 flex items-center justify-between text-xs">
          <span className="text-slate-400 text-[10px]">قوة القتال (CP):</span>
          <span className="font-bold text-amber-400 font-mono text-xs">
            ⚔️ {entity.combatPower || 50}
          </span>
        </div>
      </div>

      {/* Injury Banner (If injured) */}
      {entity.injury && entity.injury !== 'none' && (
        <div className="bg-rose-950/60 border border-rose-700/60 text-rose-200 rounded-xl px-3 py-1.5 flex items-center justify-between text-xs animate-pulse">
          <span className="font-semibold text-[11px] flex items-center gap-1.5">
            🩸 إشعار إصابة بدنية:
          </span>
          <span className="font-bold text-[11px] bg-rose-900/80 px-2 py-0.5 rounded border border-rose-600/50">
            {entity.injury === 'limp' ? '🩹 عرج وتباطؤ (Limp)' : entity.injury === 'blind' ? '👁️‍🗨️ عمى مؤقت (Blind)' : '🩸 نزيف مستمر (Bleeding)'}
          </span>
        </div>
      )}

      {/* Evolutionary Achievements Badges */}
      {entity.achievements && entity.achievements.length > 0 && (
        <div className="bg-slate-950/80 border border-amber-500/40 rounded-xl p-2.5">
          <span className="font-bold text-[11px] text-amber-400 block mb-1.5 flex items-center gap-1">
            🏅 الأوسمة والإنجازات التطورية ({entity.achievements.length}):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {entity.achievements.map((ach, idx) => (
              <div
                key={idx}
                className="bg-amber-950/40 border border-amber-500/50 text-amber-200 text-[10px] px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm"
                title={ach.description}
              >
                <span>{ach.icon}</span>
                <span className="font-semibold">{ach.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* State & Vital Bars */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">الحالة الحيوية:</span>
          <span className={`px-2 py-0.5 rounded-full text-[11px] border font-medium ${status.color}`}>
            {status.label}
          </span>
        </div>

        {/* Energy Bar */}
        <div>
          <div className="flex justify-between text-[11px] text-slate-300 mb-1">
            <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-sky-400" /> الطاقة</span>
            <span className="font-mono">{Math.round(entity.energy)} / {Math.round(entity.maxEnergy)}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-400 transition-all duration-200"
              style={{ width: `${Math.max(0, Math.min(100, (entity.energy / entity.maxEnergy) * 100))}%` }}
            />
          </div>
        </div>

        {/* Health Bar */}
        <div>
          <div className="flex justify-between text-[11px] text-slate-300 mb-1">
            <span className="flex items-center gap-1"><HeartPulse className="w-3 h-3 text-rose-400" /> الصحة</span>
            <span className="font-mono">{Math.round(entity.health)}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-200"
              style={{ width: `${Math.max(0, Math.min(100, entity.health))}%` }}
            />
          </div>
        </div>

        {/* Aging Bar */}
        <div>
          <div className="flex justify-between text-[11px] text-slate-300 mb-1">
            <span className="flex items-center gap-1 text-amber-300">⌛ مؤشر العمر والشيخوخة</span>
            <span className="font-mono">{agePercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${agePercent > 75 ? 'bg-amber-500' : 'bg-slate-400'}`}
              style={{ width: `${agePercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Genome Traits Grid */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-2 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-slate-200 text-[11px] border-b border-slate-800 pb-1.5">
          <Dna className="w-3.5 h-3.5 text-cyan-400" /> الخصائص الجينية (Genome)
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div>
            <span className="text-slate-400 block">النظام الغذائي:</span>
            <span className={`font-bold ${genome.diet === 'herbivore' ? 'text-emerald-400' : 'text-red-400'}`}>
              {genome.diet === 'herbivore' ? '🌱 نباتي (Herbivore)' : '🥩 لاحم (Carnivore)'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">السرعة القصوى:</span>
            <span className="font-mono text-cyan-300">{genome.speed.toFixed(2)} م/ث</span>
          </div>
          <div>
            <span className="text-slate-400 block">مدى الاستشعار:</span>
            <span className="font-mono text-cyan-300">{Math.round(genome.senseRadius)} بكسل</span>
          </div>
          <div>
            <span className="text-slate-400 block">معدل الأيض:</span>
            <span className="font-mono text-cyan-300">{genome.metabolism.toFixed(3)} طاقة/ث</span>
          </div>
          <div>
            <span className="text-slate-400 block">الحجم البدني:</span>
            <span className="font-mono text-cyan-300">{genome.size.toFixed(1)} unit</span>
          </div>
          <div>
            <span className="text-slate-400 block">العدوانية والافتراس:</span>
            <span className="font-mono text-cyan-300">{(genome.aggression * 100).toFixed(0)}%</span>
          </div>
          <div>
            <span className="text-slate-400 block">التكيف التضاريسي المفضل:</span>
            <span className="font-bold text-amber-300">
              {genome.preferredBiome === 'swamp' ? '🌫️ المستنقع (Swamp)' :
               genome.preferredBiome === 'mountain' ? '🏔️ الجبال (Mountain)' :
               genome.preferredBiome === 'river' ? '🌊 النهر (River)' : '🌿 الوادي الخصيب (Valley)'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">حساسية إشارات التواصل:</span>
            <span className="font-mono text-cyan-300">{((genome.signalSensitivity || 1.0) * 100).toFixed(0)}%</span>
          </div>
          <div>
            <span className="text-slate-400 block">معدل الطفرات:</span>
            <span className="font-mono text-cyan-300">{(genome.mutationRate * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* Accomplishments */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-slate-950/40 border border-slate-800 p-2 rounded-lg">
          <span className="text-slate-400 text-[10px] block">طعام مستهلك</span>
          <span className="font-bold text-emerald-400 font-mono text-sm">{entity.foodEaten}</span>
        </div>
        <div className="bg-slate-950/40 border border-slate-800 p-2 rounded-lg">
          <span className="text-slate-400 text-[10px] block">عدد الأبناء</span>
          <span className="font-bold text-pink-400 font-mono text-sm">{entity.childrenCount}</span>
        </div>
        <div className="bg-slate-950/40 border border-slate-800 p-2 rounded-lg">
          <span className="text-slate-400 text-[10px] block">افتراس أعداء</span>
          <span className="font-bold text-rose-400 font-mono text-sm">{entity.killCount}</span>
        </div>
      </div>

      {/* Control Actions */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={onToggleCameraFollow}
          className={`py-2 px-1 rounded-xl text-xs font-medium flex items-center justify-center gap-1 border transition-all ${
            cameraFollow
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-lg shadow-cyan-500/10'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
          }`}
        >
          <Crosshair className="w-3.5 h-3.5" />
          <span>تتبع</span>
        </button>

        <button
          onClick={() => onBoostEnergy(entity.id)}
          className="py-2 px-1 rounded-xl text-xs font-medium bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-all flex items-center justify-center gap-1"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>شحن طاقة</span>
        </button>

        <button
          onClick={() => onCloneEntity(entity.id)}
          className="py-2 px-1 rounded-xl text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-500/40 hover:bg-purple-500/30 transition-all flex items-center justify-center gap-1"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>تفريخ طفرة</span>
        </button>
      </div>
    </div>
  );
};
