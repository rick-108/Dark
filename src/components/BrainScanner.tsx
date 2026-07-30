import React from 'react';

import { Activity, Brain, Eye, Compass, Zap, ShieldAlert, Heart, Cpu, ArrowLeftRight, Flame } from 'lucide-react';

import { EntityData } from '../types';

interface BrainScannerProps {
  entity: EntityData | null;
  onClose?: () => void;
}

export const BrainScanner: React.FC<BrainScannerProps> = ({ entity, onClose }) => {
  if (!entity) {
    return (
      <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl backdrop-blur-xl text-center text-slate-400 dir-rtl">
        <Brain className="w-12 h-12 mx-auto mb-3 text-slate-600 animate-pulse" />
        <h3 className="text-base font-bold text-slate-200 mb-1">ماسح العقل غير نشط</h3>
        <p className="text-xs text-slate-400">حدد كائناً حياً من العالم لمراقبة معالجة شبكته العصبية والقرارات الفورية.</p>
      </div>
    );
  }

  const ns = entity.neuralState;

  // Decision interpretation text in Arabic
  const getDecisionText = () => {
    const steer = ns.outputActivations[0] || 0;
    const speed = ns.outputActivations[1] || 0;
    const action = ns.outputActivations[2] || 0;

    const foodDist = ns.inputActivations[0] || 1;
    const threatDist = ns.inputActivations[2] || 1;
    const energy = ns.inputActivations[5] || 0.5;

    if (threatDist < 0.4) {
      return `⚠️ استشعار خطر قريب! الشبكة العصبية تُطلق أقصى رد فعل للهروب (توجيه: ${(steer * 100).toFixed(0)}%، تسارع: ${(speed * 100).toFixed(0)}%).`;
    }
    if (foodDist < 0.4) {
      return `🥦 رصد طعام بالقرب! اتخاذ قرار بالاندفاع للغذاء (توجيه: ${(steer * 100).toFixed(0)}%، تسارع: ${(speed * 100).toFixed(0)}%).`;
    }
    if (action > 0.6 && energy > 0.7) {
      return `🧬 عتبة التكاثر مكتملة! إشارة الانقسام الخلوي وتوليد جين جديد نشطة الآن.`;
    }
    if (energy < 0.25) {
      return `🔋 انخفاض الطاقة! العقل يرسل إشارات خفض الأيض للحفاظ على البقاء.`;
    }
    return `🧭 حركة استكشافية متكيفة. العقل يحلل الإشارات البيئية بمرونة.`;
  };

  return (
    <div className="bg-slate-900/95 border border-cyan-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl text-slate-100 dir-rtl flex flex-col gap-4 max-w-xl w-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <Brain className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-100 text-sm">ماسح العقل والشبكة العصبية</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
                {entity.name}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">الجيل {entity.generation} • اللياقة: {entity.fitness} نقطة</p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-slate-200 bg-slate-800/60 px-2.5 py-1 rounded-lg border border-slate-700"
          >
            إغلاق
          </button>
        )}
      </div>

      {/* Decision Summary Banner */}
      <div className="bg-cyan-950/40 border border-cyan-500/20 rounded-xl p-3 flex items-start gap-3 text-xs text-cyan-200">
        <Activity className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block text-cyan-300 mb-0.5">القرار العصبي الفوري:</span>
          <p className="text-[11px] leading-relaxed text-cyan-100/90">{getDecisionText()}</p>
        </div>
      </div>

      {/* Neural Layers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Input Neurons */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-300 font-bold mb-1 border-b border-slate-800/80 pb-1.5">
            <span>المدخلات (7)</span>
            <Eye className="w-3.5 h-3.5 text-slate-400" />
          </div>

          {ns.inputLabels.map((label, idx) => {
            const val = ns.inputActivations[idx] || 0;
            const pct = Math.round(Math.min(100, Math.max(0, val * 100)));
            return (
              <div key={idx} className="space-y-0.5">
                <div className="flex justify-between text-[10px] text-slate-300">
                  <span>{label}</span>
                  <span className="font-mono text-cyan-400">{(val).toFixed(2)}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-150"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Hidden Neurons */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-300 font-bold mb-1 border-b border-slate-800/80 pb-1.5">
            <span>الطبقة الخفية (6)</span>
            <Cpu className="w-3.5 h-3.5 text-slate-400" />
          </div>

          <div className="grid grid-cols-2 gap-2 my-auto py-2">
            {ns.hiddenActivations.map((act, idx) => {
              const intensity = Math.abs(act);
              const isPositive = act >= 0;
              return (
                <div
                  key={idx}
                  className={`p-2 rounded-lg border text-center transition-all duration-200 flex flex-col items-center justify-center gap-1 ${
                    isPositive
                      ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-950/30 border-rose-500/30 text-rose-300'
                  }`}
                  style={{
                    boxShadow: intensity > 0.4 ? `0 0 10px ${isPositive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.2)'}` : 'none'
                  }}
                >
                  <span className="text-[10px] text-slate-400">عصبون {idx + 1}</span>
                  <span className="font-mono text-xs font-bold">{act.toFixed(2)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Output Neurons */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-300 font-bold mb-1 border-b border-slate-800/80 pb-1.5">
            <span>المخرجات الحركية (3)</span>
            <Zap className="w-3.5 h-3.5 text-slate-400" />
          </div>

          {/* Steer Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-300">
              <span>التوجيه (يمين/يسار)</span>
              <span className="font-mono text-amber-400">{((ns.outputActivations[0] || 0)).toFixed(2)}</span>
            </div>
            <div className="relative w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="absolute top-0 bottom-0 bg-amber-400 transition-all duration-150"
                style={{
                  left: ns.outputActivations[0] < 0 ? `${50 + (ns.outputActivations[0] * 50)}%` : '50%',
                  width: `${Math.abs(ns.outputActivations[0] || 0) * 50}%`
                }}
              />
            </div>
          </div>

          {/* Speed Bar */}
          <div className="space-y-1 mt-1">
            <div className="flex justify-between text-[10px] text-slate-300">
              <span>التسارع والسرعة</span>
              <span className="font-mono text-emerald-400">{((ns.outputActivations[1] || 0)).toFixed(2)}</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-150"
                style={{ width: `${Math.max(0, Math.min(100, (ns.outputActivations[1] || 0) * 100))}%` }}
              />
            </div>
          </div>

          {/* Reproduce / Action Pulse */}
          <div className="space-y-1 mt-1">
            <div className="flex justify-between text-[10px] text-slate-300">
              <span>إشارة التكاثر والعمل</span>
              <span className="font-mono text-rose-400">{((ns.outputActivations[2] || 0)).toFixed(2)}</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-400 transition-all duration-150"
                style={{ width: `${Math.max(0, Math.min(100, (ns.outputActivations[2] || 0) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
