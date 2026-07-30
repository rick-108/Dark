import React, { useState, useMemo } from 'react';
import { X, GitCommit, Dna, Shield, Flame, Activity, Search, Filter, Sparkles, UserCheck, Heart, ScrollText, AlertTriangle, Zap, Skull, Swords } from 'lucide-react';
import { PhylogeneticNode, DietType, MorphType, EventLog } from '../types';

interface EvolutionaryTreeProps {
  nodes: PhylogeneticNode[];
  logs?: EventLog[];
  onClose: () => void;
  onSelectEntity?: (id: string) => void;
}

export const EvolutionaryTree: React.FC<EvolutionaryTreeProps> = ({
  nodes,
  logs = [],
  onClose,
  onSelectEntity
}) => {
  const [activeTab, setActiveTab] = useState<'tree' | 'logs'>('tree');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDiet, setSelectedDiet] = useState<'all' | DietType>('all');
  const [onlyLiving, setOnlyLiving] = useState<boolean>(false);
  const [selectedGen, setSelectedGen] = useState<number | 'all'>('all');
  const [logTypeFilter, setLogTypeFilter] = useState<string>('all');

  // Calculate lineage statistics
  const stats = useMemo(() => {
    const total = nodes.length;
    const living = nodes.filter(n => n.isAlive).length;
    const extinct = total - living;
    const herbivores = nodes.filter(n => n.diet === 'herbivore').length;
    const carnivores = nodes.filter(n => n.diet === 'carnivore').length;
    const maxGen = nodes.reduce((max, n) => Math.max(max, n.generation), 1);
    return { total, living, extinct, herbivores, carnivores, maxGen };
  }, [nodes]);

  // Available unique generations
  const uniqueGenerations = useMemo(() => {
    const gens = Array.from(new Set(nodes.map(n => n.generation))).sort((a: number, b: number) => a - b);
    return gens;
  }, [nodes]);

  // Filtered nodes
  const filteredNodes = useMemo(() => {
    return nodes.filter(node => {
      if (onlyLiving && !node.isAlive) return false;
      if (selectedDiet !== 'all' && node.diet !== selectedDiet) return false;
      if (selectedGen !== 'all' && node.generation !== selectedGen) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = node.name.toLowerCase().includes(q);
        const matchesClan = node.clanName.toLowerCase().includes(q);
        if (!matchesName && !matchesClan) return false;
      }
      return true;
    });
  }, [nodes, searchQuery, selectedDiet, onlyLiving, selectedGen]);

  // Group filtered nodes by generation
  const nodesByGeneration = useMemo(() => {
    const map = new Map<number, PhylogeneticNode[]>();
    for (const node of filteredNodes) {
      if (!map.has(node.generation)) {
        map.set(node.generation, []);
      }
      map.get(node.generation)!.push(node);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredNodes]);

  // Filtered Event Logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      if (logTypeFilter !== 'all' && log.type !== logTypeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = log.title.toLowerCase().includes(q);
        const matchesDesc = log.description.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc) return false;
      }
      return true;
    });
  }, [logs, logTypeFilter, searchQuery]);

  const getMorphLabel = (morph: MorphType) => {
    switch (morph) {
      case 'speedster': return { label: 'نفاث سريح', icon: '🚀', color: 'text-cyan-400' };
      case 'predator': return { label: 'مفترس مسنن', icon: '⚔️', color: 'text-red-400' };
      case 'behemoth': return { label: 'عملاق مدرع', icon: '🛡️', color: 'text-amber-400' };
      case 'scout': return { label: 'كشاف مستشعر', icon: '📡', color: 'text-purple-400' };
      default: return { label: 'كائن نباتي', icon: '🍃', color: 'text-emerald-400' };
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 dir-rtl animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden text-slate-100">
        
        {/* Header Bar with Tabs */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl border border-indigo-500/30 text-indigo-400">
              <Dna className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>لوحة الأنساب وسجل الأحداث الكبرى</span>
              </h2>
              <p className="text-xs text-slate-400">توثيق الطفرات، الانقراض، الصراعات، وشجرة العوائل التطورية</p>
            </div>
          </div>

          {/* Tab Navigation Controls */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveTab('tree')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'tree'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Dna className="w-4 h-4" />
              <span>شجرة الأنساب 🧬</span>
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'logs'
                  ? 'bg-gradient-to-r from-amber-600 to-rose-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ScrollText className="w-4 h-4" />
              <span>سجل الأحداث 📜 ({logs.length})</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700 mr-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats Summary Bar (Tree mode) */}
        {activeTab === 'tree' && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3 sm:p-4 bg-slate-950/40 border-b border-slate-800/80 text-xs">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between">
              <span className="text-slate-400">إجمالي السلالات:</span>
              <span className="font-bold text-slate-100 font-mono text-sm">{stats.total}</span>
            </div>
            <div className="bg-slate-900/80 border border-emerald-900/50 rounded-xl p-2.5 flex items-center justify-between">
              <span className="text-emerald-400">أحياء حالياً:</span>
              <span className="font-bold text-emerald-300 font-mono text-sm">{stats.living} 🟢</span>
            </div>
            <div className="bg-slate-900/80 border border-rose-900/50 rounded-xl p-2.5 flex items-center justify-between">
              <span className="text-rose-400">منقرضين:</span>
              <span className="font-bold text-rose-300 font-mono text-sm">{stats.extinct} 💀</span>
            </div>
            <div className="bg-slate-900/80 border border-emerald-950 rounded-xl p-2.5 flex items-center justify-between">
              <span className="text-emerald-300">نباتيون 🌱:</span>
              <span className="font-bold text-emerald-200 font-mono text-sm">{stats.herbivores}</span>
            </div>
            <div className="bg-slate-900/80 border border-red-950 rounded-xl p-2.5 flex items-center justify-between">
              <span className="text-red-300">لاحمون 🥩:</span>
              <span className="font-bold text-red-200 font-mono text-sm">{stats.carnivores}</span>
            </div>
          </div>
        )}

        {/* Filter Controls Bar */}
        <div className="p-3 sm:p-4 border-b border-slate-800 bg-slate-900/60 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={activeTab === 'tree' ? 'بحث باسم الكائن أو التحالف...' : 'بحث في الأحداث والسجلات...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-9 pl-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          {activeTab === 'tree' ? (
            <>
              {/* Diet Filter Buttons */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setSelectedDiet('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${selectedDiet === 'all' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  الكل
                </button>
                <button
                  onClick={() => setSelectedDiet('herbivore')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${selectedDiet === 'herbivore' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  🌱 نباتي
                </button>
                <button
                  onClick={() => setSelectedDiet('carnivore')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${selectedDiet === 'carnivore' ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  🥩 لاحم
                </button>
              </div>

              {/* Generation Filter Select */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 text-[11px]">الجيل:</span>
                <select
                  value={selectedGen}
                  onChange={(e) => setSelectedGen(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">جميع الأجيال ({stats.maxGen})</option>
                  {uniqueGenerations.map(gen => (
                    <option key={gen} value={gen}>الجيل {gen}</option>
                  ))}
                </select>
              </div>

              {/* Living Only Toggle */}
              <label className="flex items-center gap-2 cursor-pointer bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 hover:border-slate-700 transition-all">
                <input
                  type="checkbox"
                  checked={onlyLiving}
                  onChange={(e) => setOnlyLiving(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-500 focus:ring-0"
                />
                <span className="text-slate-300 text-[11px]">الأحياء فقط</span>
              </label>
            </>
          ) : (
            /* Event Logs Type Filter */
            <div className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {[
                { id: 'all', label: 'الكل' },
                { id: 'extinction', label: '💀 انقراض' },
                { id: 'mutation', label: '🚀 طفرات' },
                { id: 'predation', label: '⚔️ افتراس' },
                { id: 'disaster', label: '⚡ كوارث' },
                { id: 'milestone', label: '🧬 محطات' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setLogTypeFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    logTypeFilter === f.id ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Body */}
        {activeTab === 'tree' ? (
          /* Phylogenetic Tree Content View */
          <div className="flex-1 overflow-x-auto overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
            {nodesByGeneration.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
                <Dna className="w-10 h-10 stroke-1 opacity-50" />
                <p className="text-xs">لا توجد سلالات تطابق معايير التصفية الحالية.</p>
              </div>
            ) : (
              nodesByGeneration.map(([gen, genNodes]) => (
                <div key={gen} className="space-y-3">
                  {/* Generation Tier Header */}
                  <div className="flex items-center gap-3">
                    <span className="bg-gradient-to-r from-indigo-900/80 to-purple-900/80 text-indigo-300 border border-indigo-700/50 px-3 py-1 rounded-xl text-xs font-bold font-mono">
                      الجيل {gen}
                    </span>
                    <div className="h-px bg-slate-800 flex-1" />
                    <span className="text-[11px] text-slate-500">{genNodes.length} كائنات</span>
                  </div>

                  {/* Nodes Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {genNodes.map(node => {
                      const morph = getMorphLabel(node.morphType);
                      return (
                        <div
                          key={node.id}
                          onClick={() => node.isAlive && onSelectEntity && onSelectEntity(node.id)}
                          className={`bg-slate-950/80 border rounded-2xl p-3 flex flex-col gap-2 transition-all relative ${
                            node.isAlive 
                              ? 'border-slate-800 hover:border-indigo-500/80 cursor-pointer shadow-md hover:shadow-indigo-500/10' 
                              : 'border-slate-800/40 opacity-60'
                          }`}
                        >
                          {/* Parent Lineage Connection Indicator */}
                          {node.parentId && (
                            <div className="absolute -top-3 right-5 w-0.5 h-3 bg-indigo-500/40" />
                          )}

                          {/* Node Top Row */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full inline-block shadow-sm"
                                style={{ backgroundColor: `hsl(${node.hue}, 85%, 60%)` }}
                              />
                              <span className="font-bold text-xs text-slate-100">{node.name}</span>
                            </div>
                            
                            {/* Living Status */}
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium border ${
                              node.isAlive 
                                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/50' 
                                : 'bg-rose-950/40 text-rose-400 border-rose-900/40'
                            }`}>
                              {node.isAlive ? 'حي 🟢' : 'منقرض 💀'}
                            </span>
                          </div>

                          {/* Clan & Diet Row */}
                          <div className="flex items-center justify-between text-[11px]">
                            <span
                              className="px-2 py-0.5 rounded-md font-semibold border text-[10px]"
                              style={{
                                color: `hsl(${node.clanHue}, 90%, 75%)`,
                                backgroundColor: `hsla(${node.clanHue}, 70%, 15%, 0.4)`,
                                borderColor: `hsla(${node.clanHue}, 80%, 35%, 0.4)`
                              }}
                            >
                              {node.clanName}
                            </span>

                            <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] border ${
                              node.diet === 'herbivore'
                                ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-300'
                                : 'bg-red-950/60 border-red-800/60 text-red-300'
                            }`}>
                              {node.diet === 'herbivore' ? '🌱 نباتي' : '🥩 لاحم'}
                            </span>
                          </div>

                          {/* Morph shape badge */}
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-900/90 rounded-lg p-1.5 border border-slate-800/80">
                            <span>{morph.icon}</span>
                            <span className={`font-semibold ${morph.color}`}>{morph.label}</span>
                          </div>

                          {/* Fitness & Offspring Stats */}
                          <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800/60 pt-1.5">
                            <span>اللياقة: <strong className="text-slate-200 font-mono">{node.fitness}</strong></span>
                            <span>أبناء: <strong className="text-indigo-300 font-mono">{node.childrenCount}</strong></span>
                            <span>صيد: <strong className="text-red-300 font-mono">{node.killCount}</strong></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          /* Event Logs Content View */
          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-slate-800">
            {filteredLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
                <ScrollText className="w-10 h-10 stroke-1 opacity-50" />
                <p className="text-xs">لا توجد سجلات أحداث تطابق المعايير الحالية.</p>
              </div>
            ) : (
              filteredLogs.map(log => (
                <div
                  key={log.id}
                  className="bg-slate-950/90 border border-slate-800/80 rounded-2xl p-3.5 flex items-start gap-3 hover:border-slate-700 transition-all shadow-md"
                  style={{ borderRightWidth: '4px', borderRightColor: log.color }}
                >
                  <div className="text-xl p-2 rounded-xl bg-slate-900 border border-slate-800 flex-shrink-0">
                    {log.icon}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-xs text-slate-100 flex items-center gap-2">
                        <span>{log.title}</span>
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800">
                        ⏱️ {log.timestamp} (إطار {log.frame})
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{log.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  );
};
