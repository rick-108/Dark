import React, { useEffect, useRef, useState } from 'react';
import { Entity } from '../simulation/Entity';
import { FoodItem } from '../types';
import { Swords, Trophy, RefreshCw, X, Play, Pause, Zap, ShieldAlert, Brain, Flame } from 'lucide-react';

interface ArenaModalProps {
  entities: Entity[];
  onClose: () => void;
}

interface ChampionData {
  id: string;
  name: string;
  clanName: string;
  clanHue: number;
  hue: number;
  entity: Entity;
  originalFit: number;
  kills: number;
  foodEaten: number;
  initialHp: number;
  isAlive: boolean;
  score: number;
}

export const ArenaModal: React.FC<ArenaModalProps> = ({ entities, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [gameSpeed, setGameSpeed] = useState<number>(1);
  const [selectedChampionId, setSelectedChampionId] = useState<string | null>(null);
  const [arenaTimer, setArenaTimer] = useState<number>(60); // 60s match
  const [winner, setWinner] = useState<ChampionData | null>(null);
  const [champions, setChampions] = useState<ChampionData[]>([]);

  const arenaWorldRef = useRef<{
    champions: ChampionData[];
    foods: FoodItem[];
    timer: number;
    winner: ChampionData | null;
  }>({
    champions: [],
    foods: [],
    timer: 60,
    winner: null
  });

  // Initialize Arena Champions
  const setupArena = () => {
    // Pick top 4 entities by fitness or clan representation
    let candidates = [...entities].sort((a, b) => b.fitness - a.fitness);

    // Ensure distinct clans if possible
    const selected: Entity[] = [];
    const usedClans = new Set<string>();

    for (const cand of candidates) {
      if (!usedClans.has(cand.clanName)) {
        usedClans.add(cand.clanName);
        selected.push(cand);
      }
      if (selected.length === 4) break;
    }

    // Fill remaining if needed
    if (selected.length < 4) {
      for (const cand of candidates) {
        if (!selected.includes(cand)) {
          selected.push(cand);
        }
        if (selected.length === 4) break;
      }
    }

    // If still less than 4, create pioneer entities
    while (selected.length < 4) {
      const p = new Entity(300, 300, undefined, undefined, 1);
      selected.push(p);
    }

    // Define corner starting positions in a 600x600 arena
    const startPositions = [
      { x: 100, y: 100, angle: Math.PI / 4 },
      { x: 500, y: 100, angle: (3 * Math.PI) / 4 },
      { x: 100, y: 500, angle: -Math.PI / 4 },
      { x: 500, y: 500, angle: (-3 * Math.PI) / 4 }
    ];

    const champList: ChampionData[] = selected.map((ent, idx) => {
      const arenaEnt = new Entity(
        startPositions[idx].x,
        startPositions[idx].y,
        { ...ent.genome },
        ent.brain.clone(),
        ent.generation
      );
      arenaEnt.name = `بطل ${ent.name}`;
      arenaEnt.clanName = ent.clanName;
      arenaEnt.clanHue = ent.clanHue;
      arenaEnt.health = 100;
      arenaEnt.energy = 100;
      arenaEnt.angle = startPositions[idx].angle;

      return {
        id: arenaEnt.id,
        name: arenaEnt.name,
        clanName: arenaEnt.clanName,
        clanHue: arenaEnt.clanHue,
        hue: arenaEnt.genome.hue,
        entity: arenaEnt,
        originalFit: Math.floor(ent.fitness),
        kills: 0,
        foodEaten: 0,
        initialHp: 100,
        isAlive: true,
        score: 0
      };
    });

    // Spawn central energy foods in arena
    const initialFoods: FoodItem[] = [];
    for (let i = 0; i < 16; i++) {
      initialFoods.push({
        id: 'afood_' + i,
        x: 200 + Math.random() * 200,
        y: 200 + Math.random() * 200,
        type: Math.random() < 0.6 ? 'plant' : 'spore',
        energyValue: 35,
        size: 8,
        growth: 1.0,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }

    arenaWorldRef.current = {
      champions: champList,
      foods: initialFoods,
      timer: 60,
      winner: null
    };

    setChampions(champList);
    setSelectedChampionId(champList[0]?.id || null);
    setWinner(null);
    setArenaTimer(60);
  };

  useEffect(() => {
    setupArena();
  }, []); // Run only once on mount to prevent reset loop on parent re-renders!

  // Main Arena Simulation Loop
  useEffect(() => {
    let animId: number;
    let frameCounter = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const world = arenaWorldRef.current;

      // Update Arena Physics
      if (isPlaying && !world.winner) {
        for (let speed = 0; speed < gameSpeed; speed++) {
          frameCounter++;

          // Timer Countdown (60 frames ~ 1 sec)
          if (frameCounter % 60 === 0 && world.timer > 0) {
            world.timer--;
            setArenaTimer(world.timer);

            // Spawn fresh central spores
            if (world.foods.length < 12) {
              world.foods.push({
                id: 'afood_' + Math.random(),
                x: 180 + Math.random() * 240,
                y: 180 + Math.random() * 240,
                type: Math.random() < 0.5 ? 'plant' : 'spore',
                energyValue: 40,
                size: 8,
                growth: 1.0,
                pulsePhase: Math.random() * Math.PI * 2
              });
            }
          }

          const aliveChamps = world.champions.filter(c => c.isAlive);

          // Check Winner Conditions
          if (aliveChamps.length === 1 && world.champions.length > 1) {
            world.winner = aliveChamps[0];
            setWinner(aliveChamps[0]);
          } else if (world.timer <= 0 && !world.winner) {
            // Pick highest health & score
            const topChamp = [...world.champions].sort(
              (a, b) => b.entity.health + b.score - (a.entity.health + a.score)
            )[0];
            world.winner = topChamp;
            setWinner(topChamp);
          }

          // Step Champions
          for (const champ of world.champions) {
            if (!champ.isAlive) continue;

            const ent = champ.entity;
            const otherEnts = world.champions
              .filter(c => c.id !== champ.id && c.isAlive)
              .map(c => c.entity);

            // Arena border boundaries
            ent.update(600, 600, world.foods, otherEnts, []);

            // Arena Combat Check
            for (const otherChamp of world.champions) {
              if (otherChamp.id === champ.id || !otherChamp.isAlive) continue;
              const target = otherChamp.entity;
              const dx = target.x - ent.x;
              const dy = target.y - ent.y;
              const dist = Math.sqrt(dx * dx + dy * dy);

              if (dist < ent.genome.size + target.genome.size + 10) {
                const entCp = ent.getCombatPower();
                const targetCp = target.getCombatPower();

                if (entCp >= targetCp) {
                  const dmg = Math.max(8, (entCp - targetCp) * 0.25 + 6);
                  target.health -= dmg;
                  champ.score += 15;
                  if (target.health <= 0 && target.dead) {
                    otherChamp.isAlive = false;
                    champ.kills++;
                    champ.score += 100;
                    // Spawn meat in arena
                    world.foods.push({
                      id: 'ameat_' + Math.random(),
                      x: target.x,
                      y: target.y,
                      type: 'meat',
                      energyValue: 60,
                      size: 10,
                      growth: 1.0,
                      pulsePhase: 0
                    });
                  }
                }
              }
            }

            // Food Eating
            for (let f = world.foods.length - 1; f >= 0; f--) {
              const food = world.foods[f];
              const dx = food.x - ent.x;
              const dy = food.y - ent.y;
              if (dx * dx + dy * dy < (ent.genome.size + food.size) ** 2) {
                ent.energy = Math.min(ent.maxEnergy, ent.energy + food.energyValue);
                ent.health = Math.min(100, ent.health + 10);
                champ.foodEaten++;
                champ.score += 20;
                world.foods.splice(f, 1);
              }
            }

            // Health check
            if (ent.health <= 0 || ent.dead) {
              champ.isAlive = false;
              ent.dead = true;
            }
          }

          // Trigger state update for active UI leaderboard every 12 frames
          if (frameCounter % 12 === 0) {
            setChampions([...world.champions]);
          }
        }
      }

      // Draw Canvas
      ctx.clearRect(0, 0, 600, 600);

      // Arena Grid Background
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, 600, 600);

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let x = 0; x < 600; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 600); ctx.stroke();
      }
      for (let y = 0; y < 600; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke();
      }

      // Arena Outer Ring Hazard Glow
      ctx.strokeStyle = world.winner ? '#f59e0b' : '#38bdf8';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, 584, 584);

      // Draw Foods
      for (const food of world.foods) {
        ctx.beginPath();
        ctx.arc(food.x, food.y, food.size, 0, Math.PI * 2);
        ctx.fillStyle = food.type === 'plant' ? '#22c55e' : food.type === 'spore' ? '#a855f7' : '#ef4444';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }

      // Draw Champions
      for (const champ of world.champions) {
        const ent = champ.entity;
        if (!champ.isAlive) {
          // Draw Tomb/Ghost
          ctx.font = '16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('💀', ent.x, ent.y);
          continue;
        }

        ctx.save();
        ctx.translate(ent.x, ent.y);

        // Highlight selected champion ring
        if (champ.id === selectedChampionId) {
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, ent.genome.size + 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Health Ring
        const hpPct = Math.max(0, ent.health / 100);
        ctx.strokeStyle = hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#f59e0b' : '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, ent.genome.size + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hpPct);
        ctx.stroke();

        // Direction orientation arrow
        ctx.rotate(ent.angle);
        ctx.fillStyle = `hsl(${ent.genome.hue}, 90%, 55%)`;
        ctx.beginPath();
        ctx.arc(0, 0, ent.genome.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Direction pointer
        ctx.beginPath();
        ctx.moveTo(ent.genome.size, 0);
        ctx.lineTo(ent.genome.size + 8, 0);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.restore();

        // Name & CP Overhead
        ctx.font = 'bold 10px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = champ.id === selectedChampionId ? '#fef08a' : '#f8fafc';
        ctx.fillText(`${champ.name}`, ent.x, ent.y - ent.genome.size - 12);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, gameSpeed, selectedChampionId]);

  const selectedChamp = champions.find(c => c.id === selectedChampionId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        
        {/* Header */}
        <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
              <Swords className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-100 flex items-center gap-2">
                ساحة التنافس العصبي العميق (Deep Neuro-Evolution Arena)
                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/40">
                  صراع العمالقة ⚔️
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                اختبار الذكاء التكتيكي والشبكات العصبية لأقوى 4 سلالات تطورية في حلبة متكافئة
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Canvas Ring View */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-950/80 border border-slate-800/80 rounded-2xl p-3 relative">
            
            {/* Arena Top Bar */}
            <div className="w-full flex items-center justify-between px-3 py-1.5 mb-2 bg-slate-900/80 rounded-xl border border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="text-slate-300 font-semibold">مؤقت الجولة:</span>
                <span className="font-mono text-amber-400 font-bold text-sm">{arenaTimer}ث</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'إيقاف' : 'تشغيل'}</span>
                </button>

                <button
                  onClick={setupArena}
                  className="px-2.5 py-1 bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 rounded-lg flex items-center gap-1.5 transition-colors border border-amber-500/40"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>إعادة الجولة</span>
                </button>
              </div>
            </div>

            {/* Victory Overlay if Winner */}
            {winner && (
              <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center animate-fade-in rounded-2xl">
                <Trophy className="w-16 h-16 text-amber-400 animate-bounce mb-3" />
                <h3 className="text-2xl font-black text-amber-300 mb-1">
                  تتويج بطل الساحة العصبية 👑
                </h3>
                <p className="text-slate-300 text-sm mb-4">
                  انتصر <span className="font-bold text-amber-400">{winner.name}</span> من قبيلة <span className="font-bold text-cyan-400">{winner.clanName}</span> في معركة الساحة!
                </p>

                <div className="grid grid-cols-3 gap-3 bg-slate-900/90 border border-amber-500/30 p-3 rounded-xl mb-5 text-xs text-slate-300 w-full max-w-sm">
                  <div>
                    <span className="text-slate-400 block">قتلى ⚔️</span>
                    <span className="font-mono font-bold text-rose-400 text-sm">{winner.kills}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">طعام 🍖</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">{winner.foodEaten}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">نقاط CP</span>
                    <span className="font-mono font-bold text-amber-400 text-sm">{winner.score}</span>
                  </div>
                </div>

                <button
                  onClick={setupArena}
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold rounded-xl shadow-lg hover:brightness-110 transition-all flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>بدء مواجهة جديدة</span>
                </button>
              </div>
            )}

            {/* Arena Canvas */}
            <canvas
              ref={canvasRef}
              width={600}
              height={600}
              className="w-full max-w-[500px] h-[500px] rounded-xl border border-slate-800 shadow-inner bg-slate-950"
            />
          </div>

          {/* Right Dashboard: Leaderboard & Neural Inspector */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            
            {/* Champions Leaderboard */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
              <h3 className="font-bold text-xs text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>لوحة متصدري الساحة 🏆</span>
                <span className="text-[10px] text-slate-500">اختر باطلاً للتحليل العصبي</span>
              </h3>

              <div className="space-y-2">
                {champions.map(champ => {
                  const hpPct = Math.max(0, champ.entity.health);
                  const isSel = champ.id === selectedChampionId;

                  return (
                    <div
                      key={champ.id}
                      onClick={() => setSelectedChampionId(champ.id)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-amber-950/30 border-amber-500/60 shadow-md'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full border border-white/40"
                            style={{ backgroundColor: `hsl(${champ.hue}, 85%, 55%)` }}
                          />
                          <span className="font-bold text-slate-200">{champ.name}</span>
                          <span className="text-[10px] text-slate-400">({champ.clanName})</span>
                        </div>
                        <span className={`font-mono text-xs font-bold ${champ.isAlive ? 'text-emerald-400' : 'text-slate-500 line-through'}`}>
                          {champ.isAlive ? `${Math.round(champ.entity.health)} HP` : 'مستبعد 💀'}
                        </span>
                      </div>

                      {/* HP Bar */}
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-1.5">
                        <div
                          className={`h-full transition-all duration-300 ${
                            hpPct > 50 ? 'bg-emerald-500' : hpPct > 20 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>CP: <strong className="text-amber-400">{champ.entity.getCombatPower()}</strong></span>
                        <span>قتلى: <strong className="text-rose-400">{champ.kills}</strong></span>
                        <span>طعام: <strong className="text-emerald-400">{champ.foodEaten}</strong></span>
                        <span>نقاط: <strong className="text-cyan-400">{champ.score}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Neural Brain Decision Inspector */}
            {selectedChamp && (
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-xs text-amber-400 mb-2 flex items-center gap-1.5">
                    <Brain className="w-4 h-4 text-amber-400" />
                    <span>تحليل القرارات العصبية لـ ({selectedChamp.name})</span>
                  </h4>

                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-400 text-[11px] mb-0.5">
                        <span>قرار التوجيه (Steer):</span>
                        <span className="font-mono text-cyan-300">
                          {(selectedChamp.entity.brain.lastOutputs[0] || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden relative">
                        <div
                          className="bg-cyan-500 h-full transition-all"
                          style={{
                            width: `${Math.abs((selectedChamp.entity.brain.lastOutputs[0] || 0) * 50)}%`,
                            marginLeft: (selectedChamp.entity.brain.lastOutputs[0] || 0) < 0 ? '0' : '50%'
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 text-[11px] mb-0.5">
                        <span>قرار التسارع (Throttle):</span>
                        <span className="font-mono text-emerald-300">
                          {((selectedChamp.entity.brain.lastOutputs[1] || 0) * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full transition-all"
                          style={{ width: `${(selectedChamp.entity.brain.lastOutputs[1] || 0) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-2 bg-slate-900/80 rounded-lg border border-slate-800/80 text-[11px] text-slate-300 mt-3 space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-400">الجين الغالب:</span>
                        <span className="font-semibold text-amber-300">{selectedChamp.entity.genome.diet === 'carnivore' ? 'مفترس لاحم 🥩' : 'عاشب متجمع 🌱'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">حجم الكائن:</span>
                        <span className="font-mono text-cyan-300">{selectedChamp.entity.genome.size.toFixed(1)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">السرعة المباشرة:</span>
                        <span className="font-mono text-cyan-300">{selectedChamp.entity.genome.speed.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 text-center">
                  تتم حوسبة القرارات عبر التغذية الأمامية في الوقت الحقيقي (Real-Time Feedforward)
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
