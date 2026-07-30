import React from 'react';
import { Dna, Zap, Shield, Sparkles, Flame, Eye, Skull, Award, X } from 'lucide-react';
import { World } from '../simulation/World';

interface GeneLabModalProps {
  world: World;
  onClose: () => void;
  onRefreshStats: () => void;
}

export const GeneLabModal: React.FC<GeneLabModalProps> = ({ world, onClose, onRefreshStats }) => {

  const applyGigantismSerum = () => {
    world.entities.forEach(ent => {
      ent.genome.size = Math.min(18, ent.genome.size * 1.45);
      ent.genome.speed = Math.max(1.0, ent.genome.speed * 0.9);
      ent.health = 100;
      ent.unlockAchievement('giant_growth', 'عمالقة الظلام 🐘', '🐘', 'تأثر بمصل الجينات العملاقة وتضخم حجمه!');
    });
    world.addLog('mutation', 'تطبيق مصل العمالقة 🧬', 'تضخم حجم جميع الكائنات الحية في العالم واكتسبت مقاومة عالية.', '🧬', '#a855f7');
    onRefreshStats();
  };

  const applyHyperSpeedSpore = () => {
    world.entities.forEach(ent => {
      ent.genome.speed = Math.min(5.5, ent.genome.speed * 1.55);
      ent.energy = Math.min(ent.maxEnergy, ent.energy + 35);
      ent.unlockAchievement('hyper_speed', 'طفرة البرق ⚡', '⚡', 'اكتسب سرعة فائقة من عدوى الأبواغ الجينية.');
    });
    world.addLog('mutation', 'أبواغ السرعة الفائقة ⚡', 'تسارعت حركة جميع الكائنات الحية بشكل استثنائي عبر خريطة العالم.', '⚡', '#06b6d4');
    onRefreshStats();
  };

  const applyHyperIntelligenceVirus = () => {
    world.entities.forEach(ent => {
      ent.genome.senseRadius = Math.min(300, ent.genome.senseRadius * 1.4);
      ent.brain.randomizeWeights();
      ent.curiosity = 100;
      ent.unlockAchievement('hyper_intellect', 'عقل فائق 🧠', '🧠', 'تطورت شبكته العصبية مع حواس استشعار بعيدة المدى!');
    });
    world.addLog('mutation', 'طفرة الذكاء الفائق 🧠', 'تحسنت حواس الكائنات وإدراكها العصبي وإدراك البيئة.', '🧠', '#10b981');
    onRefreshStats();
  };

  const applyBioluminescenceWave = () => {
    world.entities.forEach(ent => {
      ent.genome.bioluminescencePower = Math.min(3.5, (ent.genome.bioluminescencePower || 1.2) * 1.8);
      ent.genome.senseRadius = Math.min(320, ent.genome.senseRadius * 1.3);
      ent.energy = Math.min(ent.maxEnergy, ent.energy + 40);
      ent.unlockAchievement('bioluminescence_master', 'التوهج الفائق 🔮', '🔮', 'اكتسب توهجاً حيوياً مشعاً ينير الظلام.');
    });
    world.addLog('milestone', 'موجة الضياء الحيوي 🔮', 'توسعت الرؤية الاستشعارية وأضاءت السلالات الظلام بتوهج جيني مشع.', '🔮', '#d946ef');
    onRefreshStats();
  };

  const triggerMassMigration = () => {
    world.entities.forEach(ent => {
      ent.isMigrating = true;
      ent.migrationTargetX = 200 + Math.random() * (world.config.worldWidth - 400);
      ent.migrationTargetY = 200 + Math.random() * (world.config.worldHeight - 400);
      ent.unlockAchievement('migration_leader', 'قائد الهجرة العظمى 🧭', '🧭', 'قاد هجرة جماعية عبر العالم واسقرار بوطن جديد.');
    });
    world.addLog('milestone', 'انطلاق الهجرة الجماعية 🧭', 'بدأت قطعان السلالات رحلة الهجرة الجماعية عبر البيئات المختلفة.', '🧭', '#f59e0b');
    onRefreshStats();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 dir-rtl animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-purple-500/30 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        
        {/* Header */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/20 border border-purple-500/40 text-purple-400 rounded-xl">
              <Dna className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                مختبر الهندسة الجينية والطفرات الفائقة 🧬
              </h2>
              <p className="text-xs text-slate-400">
                حقن مصل الجينات والتعديل المباشر على الشفرة الوراثية لكائنات عالم الظلام
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            
            {/* Action Card 1: Gigantism */}
            <div className="p-4 bg-slate-950/60 border border-slate-800 hover:border-purple-500/50 rounded-xl flex flex-col justify-between gap-3 group transition-all">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-lg shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-200 group-hover:text-amber-300">مصل تضخم الحجم (Gigantism) 🐘</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    يزيد من حجم جميع الكائنات الحية وطاقتها ومقاومتها للأضرار بنسبة 45%.
                  </p>
                </div>
              </div>
              <button
                onClick={applyGigantismSerum}
                className="w-full py-2 bg-amber-600/20 hover:bg-amber-600/40 border border-amber-500/40 text-amber-300 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Zap className="w-4 h-4" />
                حقن مصل العمالقة
              </button>
            </div>

            {/* Action Card 2: Speed */}
            <div className="p-4 bg-slate-950/60 border border-slate-800 hover:border-cyan-500/50 rounded-xl flex flex-col justify-between gap-3 group transition-all">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-lg shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-200 group-hover:text-cyan-300">أبواغ السرعة الفائقة ⚡</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    يمنح الكائنات سرعة خاطفة وحركة ديناميكية سريعة للتنقل واقتنص الفريسة.
                  </p>
                </div>
              </div>
              <button
                onClick={applyHyperSpeedSpore}
                className="w-full py-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-500/40 text-cyan-300 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Zap className="w-4 h-4" />
                إطلاق أبواغ السرعة
              </button>
            </div>

            {/* Action Card 3: Hyper-Intelligence */}
            <div className="p-4 bg-slate-950/60 border border-slate-800 hover:border-emerald-500/50 rounded-xl flex flex-col justify-between gap-3 group transition-all">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-200 group-hover:text-emerald-300">طفرة الذكاء الفائق 🧠</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    إعادة ضبط العقد العصبية وتوسيع مدى الاستشعار البصري للحيوانات.
                  </p>
                </div>
              </div>
              <button
                onClick={applyHyperIntelligenceVirus}
                className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/40 text-emerald-300 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Zap className="w-4 h-4" />
                تنشيط الذكاء الجيني
              </button>
            </div>

            {/* Action Card 4: Bioluminescence Wave */}
            <div className="p-4 bg-slate-950/60 border border-slate-800 hover:border-fuchsia-500/50 rounded-xl flex flex-col justify-between gap-3 group transition-all">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-400 rounded-lg shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-200 group-hover:text-fuchsia-300">موجة الضياء الحيوي 🔮</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    تزيد من توهج الجينات المشعة في الظلام وتمنح السلالات حواس استشعارية أوسع.
                  </p>
                </div>
              </div>
              <button
                onClick={applyBioluminescenceWave}
                className="w-full py-2 bg-fuchsia-600/20 hover:bg-fuchsia-600/40 border border-fuchsia-500/40 text-fuchsia-300 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Zap className="w-4 h-4" />
                تنشيط التوهج الحيوي
              </button>
            </div>

            {/* Action Card 5: Mass Migration */}
            <div className="p-4 bg-slate-950/60 border border-slate-800 hover:border-amber-500/50 rounded-xl flex flex-col justify-between gap-3 group transition-all md:col-span-2">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-lg shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-200 group-hover:text-amber-300">تحفيز الهجرة العظمى الجماعية 🧭</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    إرسال إشارات استشعارية تحث الكائنات على التجمع والهجرة الجماعية إلى مناطق جديدة غنية بالموارد على الخريطة.
                  </p>
                </div>
              </div>
              <button
                onClick={triggerMassMigration}
                className="w-full py-2 bg-amber-600/20 hover:bg-amber-600/40 border border-amber-500/40 text-amber-300 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Zap className="w-4 h-4" />
                إطلاق إشارة الهجرة العظمى
              </button>
            </div>

          </div>

          {/* Gene Population Summary */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
            <h4 className="font-bold text-slate-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> ملخص الطفرات الحالية في المحاكاة:
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-400 text-[11px]">
              <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                إجمالي الكائنات: <span className="font-bold text-cyan-400">{world.entities.length}</span>
              </div>
              <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                المفترسات: <span className="font-bold text-rose-400">{world.entities.filter(e => e.genome.diet === 'carnivore').length}</span>
              </div>
              <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                العاشبة: <span className="font-bold text-emerald-400">{world.entities.filter(e => e.genome.diet === 'herbivore').length}</span>
              </div>
              <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                القادة العظام: <span className="font-bold text-amber-400">{world.entities.filter(e => e.isLeader).length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            إغلاق المختبر
          </button>
        </div>

      </div>
    </div>
  );
};
