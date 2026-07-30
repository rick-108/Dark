import { ActiveDisaster, DisasterType, FoodItem, FoodType, PhylogeneticNode, TerrainZone, WorldConfig, WorldStats, EventLog, DayNightCycle, TimeOfDay, SeasonState, Obstacle } from '../types';

import { Entity } from './Entity';

export class World {
  config: WorldConfig;
  entities: Entity[] = [];
  foods: FoodItem[] = [];
  terrainZones: TerrainZone[] = [];
  obstacles: Obstacle[] = [];
  phyloMap: Map<string, PhylogeneticNode> = new Map();
  frameCounter = 0;
  maxGeneration = 1;
  extinctionCount = 0;
  activeDisaster: ActiveDisaster | null = null;
  logs: EventLog[] = [];
  previousClanCounts: Map<string, number> = new Map();
  lastLoggedGen = 1;

  history: {
    frame: number;
    population: number;
    foodCount: number;
    avgEnergy: number;
  }[] = [];

  constructor(config?: Partial<WorldConfig>) {
    this.config = {
      worldWidth: 3600,
      worldHeight: 2600,
      maxFood: 420,
      foodRespawnRate: 3.2,
      initialPopulation: 45,
      mutationRateMultiplier: 1.0,
      fogOfWar: false,
      dayNightCycle: true,
      ambientLight: 0.8,
      gameSpeed: 1,
      hazardZones: [
        { x: 500, y: 500, radius: 120 },
        { x: 2800, y: 1600, radius: 140 },
        { x: 1800, y: 2200, radius: 110 }
      ],
      ...config
    };

    this.terrainZones = [
      {
        id: 'tz_mountain_north',
        x: 180,
        y: 180,
        width: 720,
        height: 520,
        type: 'mountain',
        name: 'سلسلة الجبال الصخرية الشمالية 🏔️',
        speedMultiplier: 0.55,
        foodBoostRate: 0.2,
        color: 'rgba(100, 116, 139, 0.25)',
        icon: '🏔️'
      },
      {
        id: 'tz_valley_east',
        x: 2400,
        y: 220,
        width: 850,
        height: 700,
        type: 'fertile_valley',
        name: 'الوادي الخصيب الشرقي 🌿',
        speedMultiplier: 1.1,
        foodBoostRate: 2.5,
        color: 'rgba(34, 197, 94, 0.20)',
        icon: '🌿'
      },
      {
        id: 'tz_swamp_south',
        x: 850,
        y: 1650,
        width: 800,
        height: 600,
        type: 'swamp',
        name: 'المستنقع الضبابي العتيق 🌫️',
        speedMultiplier: 0.48,
        foodBoostRate: 1.3,
        color: 'rgba(168, 85, 247, 0.20)',
        icon: '🌫️'
      },
      {
        id: 'tz_river_central',
        x: 1720,
        y: 800,
        width: 320,
        height: 1200,
        type: 'river',
        name: 'النهر العظيم الجاري 🌊',
        speedMultiplier: 0.72,
        foodBoostRate: 0.5,
        color: 'rgba(14, 165, 233, 0.25)',
        icon: '🌊'
      },
      {
        id: 'tz_valley_west',
        x: 250,
        y: 1100,
        width: 750,
        height: 620,
        type: 'fertile_valley',
        name: 'مرعى الزهور الغربي 🌸',
        speedMultiplier: 1.1,
        foodBoostRate: 2.2,
        color: 'rgba(52, 211, 153, 0.20)',
        icon: '🌸'
      },
      {
        id: 'tz_mountain_south',
        x: 2550,
        y: 1750,
        width: 780,
        height: 580,
        type: 'mountain',
        name: 'قمم الألماس الحادة 🏔️',
        speedMultiplier: 0.52,
        foodBoostRate: 0.3,
        color: 'rgba(148, 163, 184, 0.25)',
        icon: '🏔️'
      }
    ];

    this.obstacles = [
      { id: 'obs_rock_1', x: 480, y: 820, radius: 65, type: 'rock', name: 'صخرة المأوى الشمالية 🪨' },
      { id: 'obs_rock_2', x: 1680, y: 480, radius: 80, type: 'boulder', name: 'جلمود العتمة العظيم 🪨' },
      { id: 'obs_rock_3', x: 2880, y: 1140, radius: 72, type: 'rock', name: 'صخرة الكمين الشرقي 🪨' },
      { id: 'obs_rock_4', x: 1250, y: 380, radius: 55, type: 'crystal', name: 'بلورة الطاقة الساطعة 🔮' },
      { id: 'obs_rock_5', x: 2180, y: 1650, radius: 78, type: 'boulder', name: 'جلمود الوادي الأوسط 🪨' },
      { id: 'obs_rock_6', x: 720, y: 1980, radius: 68, type: 'rock', name: 'حجر المستنقع الداكن 🪨' },
      { id: 'obs_rock_7', x: 3150, y: 520, radius: 74, type: 'boulder', name: 'جلمود القمة المرتفعة 🪨' },
      { id: 'obs_rock_8', x: 1320, y: 1120, radius: 60, type: 'crystal', name: 'بلورة السديم 🔮' },
      { id: 'obs_rock_9', x: 2250, y: 620, radius: 70, type: 'rock', name: 'صخرة المرفأ 🪨' },
      { id: 'obs_rock_10', x: 550, y: 1450, radius: 62, type: 'boulder', name: 'جلمود الغابة 🪨' }
    ];

    this.init();
  }

  addLog(
    type: EventLog['type'],
    title: string,
    description: string,
    icon: string,
    color: string
  ) {
    const seconds = Math.floor(this.frameCounter / 60);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const timestamp = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    const log: EventLog = {
      id: Math.random().toString(36).substring(2, 9),
      frame: this.frameCounter,
      timestamp,
      type,
      title,
      description,
      icon,
      color
    };

    this.logs.unshift(log);
    if (this.logs.length > 80) {
      this.logs.pop();
    }
  }

  getSeasonState(): SeasonState {
    const period = 2400; // 2400 frames per season (~40 seconds)
    const totalCycle = period * 4;
    const cycleFrame = this.frameCounter % totalCycle;
    const seasonIndex = Math.floor(cycleFrame / period);
    const seasonProgress = (cycleFrame % period) / period;

    if (seasonIndex === 0) {
      return {
        currentSeason: 'spring',
        name: 'فصل الربيع 🌸',
        icon: '🌸',
        color: '#10b981',
        description: 'وفيرة الثمار، مناخ معتدل ونمو سريع للنباتات (+60% نمو طعام)',
        seasonProgress,
        energyMetabolismMultiplier: 0.85,
        foodGrowthMultiplier: 1.60
      };
    } else if (seasonIndex === 1) {
      return {
        currentSeason: 'summer',
        name: 'فصل الصيف الجاف ☀️',
        icon: '☀️',
        color: '#f59e0b',
        description: 'ارتفاع الحرارة، تبخر مائي واستهلاك طاقة أسرع (+20% استهلاك)',
        seasonProgress,
        energyMetabolismMultiplier: 1.20,
        foodGrowthMultiplier: 0.90
      };
    } else if (seasonIndex === 2) {
      return {
        currentSeason: 'autumn',
        name: 'فصل الخريف الريحي 🍂',
        icon: '🍂',
        color: '#d97706',
        description: 'تساقط أوراق، انتشار للأسبورات الجينية والمناخ متقلب',
        seasonProgress,
        energyMetabolismMultiplier: 1.05,
        foodGrowthMultiplier: 1.10
      };
    } else {
      return {
        currentSeason: 'blizzard',
        name: 'العاصفة الثلجية ❄️',
        icon: '❄️',
        color: '#38bdf8',
        description: 'صقيع يضرب الكائنات، استهلاك حرج للطاقة (-70% طعام، +50% أيض)',
        seasonProgress,
        energyMetabolismMultiplier: 1.50,
        foodGrowthMultiplier: 0.30
      };
    }
  }

  getDayNightCycle(): DayNightCycle {
    const period = 2000; // 2000 frames per day-night cycle (~33 seconds)
    const cycleFrame = this.frameCounter % period;
    const cycleProgress = cycleFrame / period;

    let timeOfDay: TimeOfDay = 'day';
    let darknessOpacity = 0.0;

    if (cycleProgress < 0.45) {
      timeOfDay = 'day';
      darknessOpacity = 0.0;
    } else if (cycleProgress < 0.55) {
      timeOfDay = 'sunset';
      const transition = (cycleProgress - 0.45) / 0.10;
      darknessOpacity = transition * 0.72;
    } else if (cycleProgress < 0.88) {
      timeOfDay = 'night';
      darknessOpacity = 0.72;
    } else {
      timeOfDay = 'sunrise';
      const transition = (1.0 - cycleProgress) / 0.12;
      darknessOpacity = (1.0 - transition) * 0.72;
    }

    return { timeOfDay, darknessOpacity, cycleProgress };
  }

  registerPhyloNode(entity: Entity) {
    this.phyloMap.set(entity.id, {
      id: entity.id,
      name: entity.name,
      generation: entity.generation,
      parentId: entity.parentId,
      clanName: entity.clanName,
      clanHue: entity.clanHue,
      diet: entity.genome.diet,
      morphType: entity.morphType,
      hue: entity.genome.hue,
      isAlive: true,
      fitness: Math.floor(entity.fitness),
      childrenCount: entity.childrenCount,
      killCount: entity.killCount,
      birthFrame: this.frameCounter
    });
  }

  init() {
    this.entities = [];
    this.foods = [];
    this.phyloMap.clear();
    this.frameCounter = 0;
    this.maxGeneration = 1;
    this.extinctionCount = 0;
    this.activeDisaster = null;
    this.logs = [];
    this.previousClanCounts.clear();
    this.lastLoggedGen = 1;

    // Initial Food Population
    for (let i = 0; i < this.config.maxFood * 0.7; i++) {
      this.spawnFood();
    }

    // Initial Entities
    for (let i = 0; i < this.config.initialPopulation; i++) {
      const rx = 100 + Math.random() * (this.config.worldWidth - 200);
      const ry = 100 + Math.random() * (this.config.worldHeight - 200);
      const ent = new Entity(rx, ry, undefined, undefined, 1);
      this.entities.push(ent);
      this.registerPhyloNode(ent);
    }

    this.addLog('milestone', 'انطلاق البيئة البيولوجية 🧬', 'بدأت التكافؤات الجينية الأولى والانتخاب الطبيعي.', '🌱', '#10b981');
  }

  spawnFood(type?: FoodType, x?: number, y?: number): FoodItem {
    const foodType = type || (Math.random() < 0.85 ? 'plant' : 'spore');
    const foodItem: FoodItem = {
      id: 'food_' + Math.random().toString(36).substring(2, 9),
      x: x !== undefined ? x : Math.random() * this.config.worldWidth,
      y: y !== undefined ? y : Math.random() * this.config.worldHeight,
      type: foodType,
      energyValue: foodType === 'plant' ? 25 : foodType === 'spore' ? 45 : 35,
      size: foodType === 'plant' ? 7 : foodType === 'spore' ? 9 : 8,
      growth: 0.1,
      pulsePhase: Math.random() * Math.PI * 2
    };
    this.foods.push(foodItem);
    return foodItem;
  }

  triggerDisaster(type?: DisasterType) {
    const disasterTypes: DisasterType[] = ['energy_storm', 'famine', 'viral_epidemic', 'heat_wave'];
    const selectedType = type || disasterTypes[Math.floor(Math.random() * disasterTypes.length)];

    const duration = 400 + Math.floor(Math.random() * 300); // ~7-12 seconds

    if (selectedType === 'energy_storm') {
      this.activeDisaster = {
        type: 'energy_storm',
        name: 'عاصفة كهرومغناطيسية ⚡',
        description: 'صواعق طاقة تتخبط في البيئة، تستنزف الكائنات وتخلق أسبورات مشعة!',
        remainingFrames: duration,
        totalDuration: duration,
        icon: '⚡'
      };
      this.addLog('disaster', 'عاصفة كهرومغناطيسية ⚡', 'تضرب صواعق الطاقة البيئة، مستنزفة الكائنات وخالقة مأكولات مشعة!', '⚡', '#eab308');
    } else if (selectedType === 'famine') {
      this.activeDisaster = {
        type: 'famine',
        name: 'جفاف ونقص غذاء حاد 🍂',
        description: 'توقف تكاثر النباتات وانخفاض طاقتها بشكل مفاجئ!',
        remainingFrames: duration,
        totalDuration: duration,
        icon: '🍂'
      };
      this.addLog('disaster', 'جفاف ونقص غذاء 🍂', 'توقف نمو النباتات وانخفضت الطاقة المتوفرة في البيئة بشكل حرج!', '🍂', '#f97316');
    } else if (selectedType === 'viral_epidemic') {
      this.activeDisaster = {
        type: 'viral_epidemic',
        name: 'تفشي وباء جيني ☣️',
        description: 'ارتفاع صاروخي لمعدل الطفرات وإضعاف الكائنات الضعيفة!',
        remainingFrames: duration,
        totalDuration: duration,
        icon: '☣️'
      };
      this.addLog('disaster', 'تفشي وباء جيني ☣️', 'تفشّت طفرات فيروسية تسببت في تسريع الحركات التطورية وإضعاف الخلايا!', '☣️', '#a855f7');
    } else if (selectedType === 'heat_wave') {
      this.activeDisaster = {
        type: 'heat_wave',
        name: 'موجة حرارة قصوى ☀️',
        description: 'معدل الحرق والأيض يتضاعف، مما يجبر الكائنات على الصراع من أجل البقاء!',
        remainingFrames: duration,
        totalDuration: duration,
        icon: '☀️'
      };
      this.addLog('disaster', 'موجة حرارة قصوى ☀️', 'ارتفعت درجات الحرارة لمديات خطيرة، مضاعفة معدل الحرق والأيض!', '☀️', '#ef4444');
    }
  }

  tick() {
    this.frameCounter++;
    const dayNight = this.getDayNightCycle();
    const seasonState = this.getSeasonState();

    // Log season transitions
    if (this.frameCounter % 2400 === 1) {
      this.addLog(
        'milestone',
        `دورة جديدة: ${seasonState.name} ${seasonState.icon}`,
        seasonState.description,
        seasonState.icon,
        seasonState.color
      );
    }

    // Process Natural Disasters
    if (this.activeDisaster) {
      this.activeDisaster.remainingFrames--;
      if (this.activeDisaster.remainingFrames <= 0) {
        this.activeDisaster = null;
      }
    } else {
      // Random Disaster trigger every ~1200 frames (20s)
      if (this.frameCounter > 300 && this.frameCounter % 1200 === 0 && Math.random() < 0.60) {
        this.triggerDisaster();
      }
    }

    const currentDisaster = this.activeDisaster ? this.activeDisaster.type : 'none';

    // 1. Respawn Plants / Spores (Influenced by Famine & Season Growth Multiplier)
    const baseRespawnRate = (currentDisaster === 'famine' ? this.config.foodRespawnRate * 0.15 : this.config.foodRespawnRate) * seasonState.foodGrowthMultiplier;
    if (this.foods.length < (currentDisaster === 'famine' ? this.config.maxFood * 0.4 : this.config.maxFood)) {
      if (Math.random() < baseRespawnRate * 0.2) {
        this.spawnFood();
      }
    }

    // Energy storm spawns extra spores occasionally
    if (currentDisaster === 'energy_storm' && Math.random() < 0.12) {
      this.spawnFood('spore');
    }

    // Update food growth & pulse animation
    for (const food of this.foods) {
      if (food.growth < 1.0) {
        food.growth = Math.min(1.0, food.growth + 0.05);
      }
      food.pulsePhase += 0.05;
    }

    // Dynamic Mutation Multiplier during Viral Epidemic
    const mutationMult = currentDisaster === 'viral_epidemic' ? this.config.mutationRateMultiplier * 3.0 : this.config.mutationRateMultiplier;

    // 2. Update Entities
    const newChildren: Entity[] = [];

    for (let i = this.entities.length - 1; i >= 0; i--) {
      const ent = this.entities[i];
      if (ent.dead) continue;

      // Heat wave metabolism pressure
      if (currentDisaster === 'heat_wave') {
        ent.energy -= 0.08;
      }

      // Energy storm random zaps
      if (currentDisaster === 'energy_storm' && Math.random() < 0.03) {
        ent.health -= 3;
        ent.energy = Math.max(0, ent.energy - 5);
      }

      // Viral epidemic health strain on weak organisms
      if (currentDisaster === 'viral_epidemic' && ent.health < 80) {
        ent.health -= 0.15;
      }

      // Fertile Valley extra plant respawns
      if (Math.random() < 0.15 && this.foods.length < this.config.maxFood) {
        const valley = this.terrainZones.find(z => z.type === 'fertile_valley');
        if (valley) {
          const vx = valley.x + Math.random() * valley.width;
          const vy = valley.y + Math.random() * valley.height;
          this.spawnFood('plant', vx, vy);
        }
      }

      ent.update(
        this.config.worldWidth,
        this.config.worldHeight,
        this.foods,
        this.entities,
        this.config.hazardZones,
        this.terrainZones,
        dayNight,
        seasonState,
        this.obstacles
      );

      // Check Food Consumption
      for (let f = this.foods.length - 1; f >= 0; f--) {
        const food = this.foods[f];
        const dx = food.x - ent.x;
        const dy = food.y - ent.y;
        const distSq = dx * dx + dy * dy;
        const eatDist = ent.genome.size + food.size;

        if (distSq < eatDist * eatDist) {
          ent.eat(food);
          this.foods.splice(f, 1);
        }
      }

      // Check Inter-Species Combat & Predation (Stat-based Combat Power System)
      for (const target of this.entities) {
        if (target.id === ent.id || target.dead || ent.dead) continue;
        if (ent.isAlly(target)) continue; // Clans / Allies do NOT attack each other!

        const dx = target.x - ent.x;
        const dy = target.y - ent.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const combatRange = ent.genome.size + target.genome.size + 12;

        if (dist < combatRange) {
          const isCarnivoreAttack = ent.genome.diet === 'carnivore';
          const isTargetAggressive = target.genome.aggression > 0.35;
          const isEntHungry = ent.energy < 40;

          if (isCarnivoreAttack || ent.genome.aggression > 0.30 || isTargetAggressive || isEntHungry) {
            // Count nearby allies for pack hunting & herd defense bonuses
            let attackerAllies = 0;
            let defenderAllies = 0;
            for (const neighbor of this.entities) {
              if (neighbor.id === ent.id || neighbor.id === target.id || neighbor.dead) continue;
              const ndx = neighbor.x - ent.x;
              const ndy = neighbor.y - ent.y;
              if (ndx * ndx + ndy * ndy < 90 * 90) {
                if (ent.isAlly(neighbor)) attackerAllies++;
                if (target.isAlly(neighbor)) defenderAllies++;
              }
            }

            const attackerCP = ent.getCombatPower(attackerAllies);
            const defenderCP = target.getCombatPower(defenderAllies);

            ent.lastCombatFrame = ent.age;
            target.lastCombatFrame = target.age;

            if (attackerCP > defenderCP) {
              // Attacker wins the engagement!
              const cpDiff = attackerCP - defenderCP;
              const damageToTarget = Math.max(12, cpDiff * 0.32);

              target.registerDamage(damageToTarget, ent.x, ent.y);
              ent.registerDamage(3, target.x, target.y); // Minor wear on attacker

              ent.state = 'attacking';
              target.state = 'defending';

              // Inflict injury on defender
              if (Math.random() < 0.55) {
                if (ent.genome.spikeCount >= 4) {
                  target.inflictInjury('bleeding');
                } else if (ent.genome.speed > target.genome.speed) {
                  target.inflictInjury('limp');
                } else {
                  target.inflictInjury('blind');
                }
              }

              // Target emits alarm signal to rally its clan
              target.emitSignal('alarm');

              // Check if target killed
              if (target.health <= 0) {
                target.dead = true;
                ent.killCount++;
                ent.energy = Math.min(ent.maxEnergy, ent.energy + 65);
                ent.recentRewardMemory = 1.0;
                ent.fitness += 180;
                this.spawnFood('meat', target.x, target.y);
                this.spawnFood('meat', target.x + 6, target.y + 6);

                if (isCarnivoreAttack) {
                  this.addLog('predation', 'افتراس بحساب القوة (CP) ⚔️', `المفترس ${ent.name} (CP: ${attackerCP}) حسم القتال مع ${target.name} (CP: ${defenderCP}) وافترسه!`, '🥩', '#ef4444');
                }
              }
            } else {
              // Defender repels or counter-attacks successfully!
              const cpDiff = defenderCP - attackerCP;
              const damageToAttacker = Math.max(10, cpDiff * 0.28);

              ent.registerDamage(damageToAttacker, target.x, target.y);
              target.registerDamage(2, ent.x, ent.y);

              ent.state = 'fleeing';
              target.state = 'attacking';

              // Inflict injury on failed attacker
              if (Math.random() < 0.45) {
                ent.inflictInjury('limp');
              }

              ent.emitSignal('alarm');

              // Check if attacker killed in counter-attack
              if (ent.health <= 0) {
                ent.dead = true;
                target.killCount++;
                target.energy = Math.min(target.maxEnergy, target.energy + 65);
                target.recentRewardMemory = 1.0;
                target.fitness += 180;
                this.spawnFood('meat', ent.x, ent.y);
                this.spawnFood('meat', ent.x - 6, ent.y - 6);

                this.addLog('predation', 'صمود وهجوم مضاد 🛡️', `المدافع ${target.name} (CP: ${defenderCP}) صد هجوم ${ent.name} (CP: ${attackerCP}) وأباده!`, '🛡️', '#38bdf8');
                break;
              }
            }
          }
        }
      }

      // Reproduction check (with population density throttle & disaster mutation multiplier)
      if (ent.canReproduce()) {
        const popLimit = 55;
        const overcrowdFactor = this.entities.length > popLimit ? 0.3 : 1.0;
        if (Math.random() < overcrowdFactor) {
          const child = ent.reproduce(mutationMult);
          newChildren.push(child);
          this.registerPhyloNode(child);
          if (child.generation > this.maxGeneration) {
            this.maxGeneration = child.generation;
          }

          // Rare Mutation Logging
          if (child.genome.speed > 4.1) {
            this.addLog('mutation', 'طفرة سرعة فائقة 🚀', `مولود جديد ${child.name} يمتلك جينات سرعة استثنائية (${child.genome.speed.toFixed(1)})`, '🚀', '#38bdf8');
          } else if (child.genome.size > 15.5) {
            this.addLog('mutation', 'طفرة عملاق مدرع 🛡️', `الكائن ${child.name} ظهر بجينات حجم عملاقة (${child.genome.size.toFixed(1)})`, '🛡️', '#a855f7');
          } else if (child.genome.diet === 'carnivore' && ent.genome.diet === 'herbivore') {
            this.addLog('mutation', 'طفرة تحول لاحم 🥩', `أنتجت سلالة ${ent.clanName} طفرة تحول جينات ${child.name} إلى مفترس لاحم!`, '🥩', '#f43f5e');
          }
        }
      }
    }

    // Check Generation Milestones
    if (this.maxGeneration > this.lastLoggedGen && (this.maxGeneration % 5 === 0 || this.maxGeneration === 2)) {
      this.lastLoggedGen = this.maxGeneration;
      this.addLog('milestone', `حقبة الجيل ${this.maxGeneration} 🧬`, `انتقلت المحاكاة بنجاح للجيل ${this.maxGeneration} عبر الانتخاب الجيني والتكيف!`, '🧬', '#10b981');
    }

    // Clan Extinction Tracking
    if (this.frameCounter % 180 === 0) {
      const currentClanCounts = new Map<string, number>();
      for (const e of this.entities) {
        if (!e.dead) {
          currentClanCounts.set(e.clanName, (currentClanCounts.get(e.clanName) || 0) + 1);
        }
      }
      for (const [clan, prevCount] of this.previousClanCounts.entries()) {
        if (prevCount >= 2 && !currentClanCounts.has(clan)) {
          this.addLog('extinction', `انقراض ${clan} 💀`, `انقرضت تماماً جميع كائنات ${clan} تحت الضغوط البيئية.`, '💀', '#f43f5e');
        }
      }
      this.previousClanCounts = currentClanCounts;
    }

    // Update phylogenetic state for dead entities
    for (const ent of this.entities) {
      if (ent.dead) {
        const pNode = this.phyloMap.get(ent.id);
        if (pNode) {
          pNode.isAlive = false;
          pNode.deathFrame = this.frameCounter;
          pNode.fitness = Math.floor(ent.fitness);
          pNode.childrenCount = ent.childrenCount;
          pNode.killCount = ent.killCount;
        }
      } else {
        const pNode = this.phyloMap.get(ent.id);
        if (pNode) {
          pNode.fitness = Math.floor(ent.fitness);
          pNode.childrenCount = ent.childrenCount;
          pNode.killCount = ent.killCount;
        }
      }
    }

    // Add new children
    this.entities.push(...newChildren);

    // Filter dead entities
    this.entities = this.entities.filter(e => !e.dead);

    // 3. Extinction Recovery (Pioneer Spawning if population drops below 3)
    if (this.entities.length < 3) {
      this.extinctionCount++;
      this.addLog('extinction', 'بعث كائنات طليعية 🌋', 'تراجعت أعداد الكائنات للحد الحرج، وتم بعث كائنات طليعية جديدة لنشر الحياة!', '🌋', '#f97316');
      for (let i = 0; i < 6; i++) {
        const rx = 200 + Math.random() * (this.config.worldWidth - 400);
        const ry = 200 + Math.random() * (this.config.worldHeight - 400);
        const pioneer = new Entity(rx, ry, undefined, undefined, this.maxGeneration + 1);
        this.entities.push(pioneer);
        this.registerPhyloNode(pioneer);
      }
    }

    // 4. Determine Crown Leader (Highest fitness living entity)
    let maxFit = -1;
    let leader: Entity | null = null;

    for (const ent of this.entities) {
      ent.isLeader = false;
      if (ent.fitness > maxFit) {
        maxFit = ent.fitness;
        leader = ent;
      }
    }
    if (leader) {
      leader.isLeader = true;
    }

    // Record Stats History periodically
    if (this.frameCounter % 60 === 0) {
      const totalEnergy = this.entities.reduce((acc, e) => acc + e.energy, 0);
      this.history.push({
        frame: this.frameCounter,
        population: this.entities.length,
        foodCount: this.foods.length,
        avgEnergy: this.entities.length > 0 ? Math.round(totalEnergy / this.entities.length) : 0
      });
      if (this.history.length > 50) {
        this.history.shift();
      }
    }
  }

  getStats(): WorldStats {
    const pop = this.entities.length;
    let totalEnergy = 0;
    let totalLifespan = 0;
    let totalSpeed = 0;
    let totalSense = 0;

    let topEnt: Entity | null = null;
    let maxFit = -1;

    for (const ent of this.entities) {
      totalEnergy += ent.energy;
      totalLifespan += ent.genome.lifespan;
      totalSpeed += ent.genome.speed;
      totalSense += ent.genome.senseRadius;

      if (ent.fitness > maxFit) {
        maxFit = ent.fitness;
        topEnt = ent;
      }
    }

    // Limit nodes sent to frontend to latest 120 nodes
    const phyloNodesArray = Array.from(this.phyloMap.values())
      .sort((a, b) => b.generation - a.generation)
      .slice(0, 120);

    return {
      population: pop,
      generation: this.maxGeneration,
      foodCount: this.foods.length,
      avgEnergy: pop > 0 ? Math.round(totalEnergy / pop) : 0,
      avgLifespan: pop > 0 ? Math.round(totalLifespan / pop) : 0,
      avgSpeed: pop > 0 ? Number((totalSpeed / pop).toFixed(1)) : 0,
      avgSense: pop > 0 ? Math.round(totalSense / pop) : 0,
      extinctionCount: this.extinctionCount,
      activeDisaster: this.activeDisaster,
      seasonState: this.getSeasonState(),
      phyloNodes: phyloNodesArray,
      logs: this.logs,
      dayNight: this.getDayNightCycle(),
      history: this.history
    };
  }
}
