import React from 'react';

import { X, Dna, Brain, Cpu, Globe, Activity, Eye, Shield, Sparkles } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md dir-rtl">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 text-slate-100 space-y-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">دليل نظام المحاكاة الحيوية (Artificial Life)</h2>
              <p className="text-xs text-slate-400">كيف تفكر وتتطور الكائنات في عالم الظلام؟</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 bg-slate-800/80 hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modules Explanation Grid */}
        <div className="space-y-4 text-xs leading-relaxed text-slate-300">
          {/* Genome */}
          <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
              <Dna className="w-4 h-4 text-cyan-400" />
              <span>الخصائص الجينية (Genome.ts)</span>
            </div>
            <p>
              تحمل الكائنات صفات وراثية ومحددات أساسية مثل (السرعة القصوى، مدى الاستشعار، الحجم، معدل الأيض، واللون). تنتقل هذه الجينات عبر الأجيال مع احتمال حدوث <strong>طفرات جينية (Mutations)</strong> تمنح الكائنات صفات جديدة للبقاء.
            </p>
          </div>

          {/* Neural Network */}
          <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
              <Brain className="w-4 h-4 text-purple-400" />
              <span>الشبكة العصبية (NeuralNetwork.ts)</span>
            </div>
            <p>
              تُمثل "عقل" الكائن والشبكة الموجهة. تستقبل 7 مدخلات بيئية فورية (مواقع الطعام، الأخطار، الرفقاء، مستوى الطاقة، والسرعة) وتمررها عبر عصبونات خفية لحساب قرارات الحركة (التوجيه والتسارع والتكاثر).
            </p>
          </div>

          {/* Entity Management */}
          <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>إدارة الكيان (Entity.ts)</span>
            </div>
            <p>
              يمثل الكائن الفردي الحية في العالم. يحتوي على حالته الديناميكية (مستوى الطاقة، الصحة، العمر، والسرعة) ويُظهر علامات حالية مثل (الانقسام والتكاثر، النوم Zzz عند انخفاض الطاقة، والهروب من المفترسين).
            </p>
          </div>

          {/* World Engine */}
          <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <Globe className="w-4 h-4 text-amber-400" />
              <span>محرك العالم والبيئة (World.ts)</span>
            </div>
            <p>
              يدير دورة الحياة الدائمة (Update Loop) حيث تنمو النباتات المضيئة وتتجدد الموارد، ويتم منح تاج الملك 👑 لأقدم وأقوى كائن في السلالة، مع آلية حماية من الانقراض بتوليد طفرات رواد جديدة.
            </p>
          </div>

          {/* Brain Scanner */}
          <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-sky-300 font-bold text-sm">
              <Cpu className="w-4 h-4 text-sky-400" />
              <span>أبراج العقل والتتبع (BrainScanner.tsx)</span>
            </div>
            <p>
              تسمح بمسح القشرة العصبية لكائن محدد لمراقبة الإشارات المدخلة والتغيرات الفورية في أوزان الشبكة العصبية وكيفية اتخاذه لقرار الحركة في التو واللحظة.
            </p>
          </div>
        </div>

        {/* Footer Button */}
        <div className="border-t border-slate-800 pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-cyan-500/20"
          >
            فهمت، البدء بالمحاكاة 🚀
          </button>
        </div>
      </div>
    </div>
  );
};
