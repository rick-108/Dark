import { EntityData, EntityState, FoodItem, Genome, MorphType, TerrainZone, DayNightCycle, ActiveSignal, InjuryType, SeasonState, AchievementBadge, AchievementType, Obstacle } from '../types';

import { createRandomGenome, mutateGenome } from './Genome';
import { NeuralNetwork } from './NeuralNetwork';

const ARABIC_PREFIXES = [
  'قبس', 'سديم', 'طيف', 'برق', 'ظل', 'نوراني', 'شعاع', 'شبح', 'نجم', 'وهج',
  'شرارة', 'زمرد', 'عقيق', 'ياقوت', 'غسق', 'فجر', 'شهاب', 'مذنب'
];

export function getHueDistance(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}

export function getClanNameAndHue(hue: number): { name: string; clanHue: number } {
  const h = (hue % 360 + 360) % 360;
  if (h < 25 || h >= 340) return { name: 'حلف الياقوت الأحمر 🔴', clanHue: 0 };
  if (h < 50) return { name: 'قبيلة الشفق البرتقالي 🟠', clanHue: 35 };
  if (h < 85) return { name: 'سلالة السديم الذهبي 🟡', clanHue: 60 };
  if (h < 150) return { name: 'عشيرة الزمرد الأخضر 🟢', clanHue: 120 };
  if (h < 200) return { name: 'حلف الطيف الفيروزي 🌐', clanHue: 175 };
  if (h < 250) return { name: 'قبيلة الشعاع الأزرق 🔵', clanHue: 220 };
  if (h < 310) return { name: 'سلالة البنفسج المضيء 🟣', clanHue: 275 };
  return { name: 'عشيرة الياقوت الوردي 💖', clanHue: 325 };
}

export function determineMorphType(genome: Genome): MorphType {
  if (genome.speed >= 3.1) return 'speedster'; // Rapid elongated jet
  if (genome.aggression >= 0.42) return 'predator'; // Serrated spiky horned hunter
  if (genome.size >= 7.0) return 'behemoth'; // Heavy armored tank shield
  if (genome.senseRadius >= 135) return 'scout'; // Slender feeler antennae organism
  return 'organism'; // Standard bioluminescent leaf
}

export class Entity {
  id: string;
  name: string;
  generation: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  energy: number;
  maxEnergy: number;
  health: number;
  age: number;
  genome: Genome;
  brain: NeuralNetwork;
  state: EntityState = 'searching';
  morphType: MorphType;
  fitness = 0;
  foodEaten = 0;
  childrenCount = 0;
  killCount = 0;
  parentId?: string;
  isLeader = false;
  dead = false;

  clanName: string;
  clanHue: number;
  lastCombatFrame = 0;
  lastSharingFrame = 0;
  lastReproduceAge = 0;

  // Short-Term Memory System (Cumulative Learning)
  recentDamageMemory = 0; // 0.0 to 1.0 (decays over time)
  recentDamageAngle = 0;  // Angle relative to heading where damage occurred
  recentRewardMemory = 0; // 0.0 to 1.0 (decays over time)

  trail: { x: number; y: number }[] = [];
  maxTrailLength = 8;

  // Injury & Wounds System
  injury: InjuryType = 'none';
  injuryDuration = 0;

  // Signaling & Swarm Communication System
  activeSignal: ActiveSignal | null = null;
  signalCooldown = 0;

  // Curiosity, Exploration & Fatigue Systems
  fatigue = 0; // 0 to 100
  curiosity = 0; // 0 to 100
  isSleeping = false;
  sleepTimer = 0;
  exploreTargetX: number | null = null;
  exploreTargetY: number | null = null;

  // Migration System
  isMigrating = false;
  migrationTargetX: number | null = null;
  migrationTargetY: number | null = null;
  migrationTimer = 0;

  // Hiding, Ambush & Stealth Mechanics
  isHiding = false;
  isAmbushing = false;
  ambushTimer = 0;
  stealthMultiplier = 1.0;

  // Evolutionary Achievements & Badges
  achievements: AchievementBadge[] = [];

  unlockAchievement(type: AchievementType, title: string, icon: string, description: string) {
    if (this.achievements.some(a => a.type === type)) return;
    this.achievements.push({
      type,
      title,
      icon,
      description,
      unlockedAtFrame: this.age
    });
    // Reward energy boost & fitness boost
    this.energy = Math.min(this.maxEnergy + 20, this.energy + 35);
    this.health = Math.min(100, this.health + 20);
    this.fitness += 120;
  }

  registerDamage(amount: number, sourceX?: number, sourceY?: number) {
    this.health -= amount;
    this.recentDamageMemory = Math.min(1.0, this.recentDamageMemory + amount / 20);
    if (sourceX !== undefined && sourceY !== undefined) {
      this.recentDamageAngle = Math.atan2(sourceY - this.y, sourceX - this.x) - this.angle;
    }
    // High damage can trigger alarm signal to alert clan allies!
    if (amount > 8 && Math.random() < 0.75) {
      this.emitSignal('alarm');
    }
  }

  emitSignal(type: 'alarm' | 'food_rich' | 'rally') {
    if (this.signalCooldown > 0) return;
    const maxR = this.genome.senseRadius * 1.8 * (this.genome.signalSensitivity || 1.0);
    this.activeSignal = {
      type,
      x: this.x,
      y: this.y,
      radius: this.genome.size * 2,
      maxRadius: maxR,
      clanName: this.clanName,
      emitterId: this.id,
      duration: 120 // 2 seconds pulse
    };
    this.signalCooldown = 180; // Cooldown before emitting again
  }

  inflictInjury(type: InjuryType) {
    if (this.injury !== 'none' && Math.random() < 0.5) return; // Already injured
    this.injury = type;
    this.injuryDuration = 250 + Math.floor(Math.random() * 200);
  }

  getCombatPower(alliesNearby = 0): number {
    let cp = (this.genome.size * 14) +
             (this.genome.aggression * 35) +
             (this.genome.spikeCount * 12) +
             (this.health * 0.25) +
             (this.genome.speed * 6) +
             (alliesNearby * 22);

    if (this.ambushTimer > 0) cp += 42; // Element of surprise ambush bonus!
    if (this.injury === 'limp') cp *= 0.75;
    if (this.injury === 'blind') cp *= 0.85;
    if (this.injury === 'bleeding') cp *= 0.70;

    return Math.round(cp);
  }

  constructor(
    x: number,
    y: number,
    genome?: Genome,
    brain?: NeuralNetwork,
    generation = 1,
    parentId?: string
  ) {
    this.id = 'ent_' + Math.random().toString(36).substring(2, 9);
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.angle = Math.atan2(this.vy, this.vx);
    this.generation = generation;
    this.parentId = parentId;

    this.genome = genome || createRandomGenome();
    this.brain = brain || new NeuralNetwork();
    this.morphType = determineMorphType(this.genome);

    this.maxEnergy = 100 + this.genome.size * 3;
    this.energy = this.maxEnergy * 0.75;
    this.health = 100;
    this.age = 0;

    const clanInfo = getClanNameAndHue(this.genome.hue);
    this.clanName = clanInfo.name;
    this.clanHue = clanInfo.clanHue;

    const prefix = ARABIC_PREFIXES[Math.floor(Math.random() * ARABIC_PREFIXES.length)];
    const num = Math.floor(10 + Math.random() * 90);
    this.name = `${prefix}-${num}`;
  }

  isAlly(other: Entity): boolean {
    if (other.id === this.id) return true;
    return getHueDistance(this.genome.hue, other.genome.hue) < 35;
  }

  update(
    worldWidth: number,
    worldHeight: number,
    foods: FoodItem[],
    otherEntities: Entity[],
    hazards: { x: number; y: number; radius: number }[],
    terrainZones?: TerrainZone[],
    dayNight?: DayNightCycle,
    seasonState?: SeasonState,
    obstacles?: Obstacle[]
  ) {
    if (this.dead) return;

    this.age++;
    const ageFactor = this.age / this.genome.lifespan;

    // Memory decay
    this.recentDamageMemory = Math.max(0, this.recentDamageMemory - 0.006);
    this.recentRewardMemory = Math.max(0, this.recentRewardMemory - 0.006);

    // 1. Natural Aging Effects & Starvation
    if (this.age > this.genome.lifespan) {
      const ageOverdue = (this.age - this.genome.lifespan);
      this.health -= 0.3 + ageOverdue * 0.002;
    }

    if (this.energy <= 0) {
      this.health -= 3.5; // Fast Starvation Death!
      this.energy = 0;
    }

    if (this.health <= 0) {
      this.dead = true;
      return;
    }

    // Signal cooldown & active pulse management
    if (this.signalCooldown > 0) this.signalCooldown--;
    if (this.activeSignal) {
      this.activeSignal.radius += 4.5;
      this.activeSignal.duration--;
      if (this.activeSignal.duration <= 0 || this.activeSignal.radius >= this.activeSignal.maxRadius) {
        this.activeSignal = null;
      }
    }

    // Injury duration & healing
    if (this.injury !== 'none') {
      this.injuryDuration--;
      if (this.injury === 'bleeding') {
        this.health -= 0.15;
      }
      if (this.injuryDuration <= 0) {
        this.injury = 'none';
      }
    }

    // Day/Night Adjustments
    const isNight = dayNight?.timeOfDay === 'night';
    let effectiveSenseRadius = this.genome.senseRadius;
    if (this.injury === 'blind') effectiveSenseRadius *= 0.5;

    let nightSpeedBonus = 1.0;

    if (isNight) {
      if (this.genome.diet === 'carnivore') {
        effectiveSenseRadius *= 1.30;
        nightSpeedBonus = 1.15;
      } else {
        effectiveSenseRadius *= 0.60;
      }
    }

    // Terrain Speed Modifiers & Biome Adaptation
    let terrainSpeedMult = 1.0;
    let isZoneAdapted = false;

    if (terrainZones && terrainZones.length > 0) {
      for (const zone of terrainZones) {
        if (
          this.x >= zone.x &&
          this.x <= zone.x + zone.width &&
          this.y >= zone.y &&
          this.y <= zone.y + zone.height
        ) {
          if (this.genome.preferredBiome === zone.type) {
            isZoneAdapted = true;
            if (zone.type === 'swamp') {
              terrainSpeedMult = 1.35;
              this.health = Math.min(100, this.health + 0.12);
              if (this.age > 200) {
                this.unlockAchievement('swamp_pioneer', 'رائد المستنقع 🌫️', '🌫️', 'تكيف وازدهر في المستنقع الضبابي المخيف.');
              }
            } else if (zone.type === 'mountain') {
              terrainSpeedMult = 1.35;
            } else if (zone.type === 'fertile_valley') {
              terrainSpeedMult = 1.25;
              this.energy = Math.min(this.maxEnergy, this.energy + 0.15);
            } else if (zone.type === 'river') {
              terrainSpeedMult = 1.50;
            }
          } else {
            terrainSpeedMult *= zone.speedMultiplier;
          }
          break;
        }
      }
    }

    // Physical Obstacles Collision, Hiding & Ambush Platform Interactions
    this.isHiding = false;
    let nearObstacle = false;
    this.stealthMultiplier = 1.0;

    if (obstacles && obstacles.length > 0) {
      for (const obs of obstacles) {
        const dx = this.x - obs.x;
        const dy = this.y - obs.y;
        const dist = Math.hypot(dx, dy);
        const minSpace = obs.radius + this.genome.size;

        // Kinetic collision response (Bounce off solid rocks)
        if (dist < minSpace) {
          const overlap = minSpace - dist;
          if (dist > 0) {
            this.x += (dx / dist) * overlap;
            this.y += (dy / dist) * overlap;
            this.vx *= -0.5;
            this.vy *= -0.5;
          }
        }

        if (dist < obs.radius + this.genome.size + 45) {
          nearObstacle = true;

          // Hiding mechanism for herbivores or threatened entities behind rocks
          if (this.genome.diet === 'herbivore' || (this.recentDamageMemory > 0.2)) {
            this.isHiding = true;
            this.stealthMultiplier = 0.20; // 80% perception reduction for hunters!
          }

          // Ambush platform setup for carnivores waiting behind rocks
          if (this.genome.diet === 'carnivore') {
            this.isAmbushing = true;
          }
        }
      }
    }

    // Injury speed penalty
    if (this.injury === 'limp') {
      terrainSpeedMult *= 0.55;
    }

    // Aging Speed Penalty
    let maxPermittedSpeed = this.genome.speed * terrainSpeedMult * nightSpeedBonus;
    if (ageFactor > 0.7) {
      const slowDown = Math.min(0.5, (ageFactor - 0.7) * 0.9);
      maxPermittedSpeed = Math.max(0.4, maxPermittedSpeed * (1 - slowDown));
    }

    // 2. Sense Surroundings (Filtered by Diet & Stealth Hiding)
    let nearestFood: FoodItem | null = null;
    let minDistFood = effectiveSenseRadius;

    for (const food of foods) {
      if (this.genome.diet === 'herbivore' && food.type === 'meat') continue;
      if (this.genome.diet === 'carnivore' && food.type !== 'meat') continue;

      const dx = food.x - this.x;
      const dy = food.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDistFood) {
        minDistFood = dist;
        nearestFood = food;
      }
    }

    let nearestThreat: Entity | null = null;
    let minDistThreat = effectiveSenseRadius;

    let nearestEnemy: Entity | null = null;
    let minDistEnemy = effectiveSenseRadius;

    let nearestPrey: Entity | null = null;
    let minDistPrey = effectiveSenseRadius;

    let nearestAlly: Entity | null = null;
    let minDistAlly = effectiveSenseRadius;

    let nearestMate: Entity | null = null;
    let minDistMate = effectiveSenseRadius;

    let flockSteerX = 0;
    let flockSteerY = 0;
    let isRallyingToSignal = false;

    for (const other of otherEntities) {
      if (other.id === this.id || other.dead) continue;
      const dx = other.x - this.x;
      const dy = other.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Apply stealth hiding check: if target is hiding behind a rock, effective perceptual dist is increased
      const perceptualDist = other.isHiding ? dist / (other.stealthMultiplier || 0.20) : dist;

      if (perceptualDist < effectiveSenseRadius) {
        const ally = this.isAlly(other);

        if (ally) {
          if (dist < minDistAlly) {
            minDistAlly = dist;
            nearestAlly = other;
          }
          // Lineage Distress & Swarm Signal Response
          if (other.activeSignal) {
            const sig = other.activeSignal;
            const sigDx = sig.x - this.x;
            const sigDy = sig.y - this.y;
            const sigDist = Math.sqrt(sigDx * sigDx + sigDy * sigDy);

            if (sigDist < sig.maxRadius) {
              if (sig.type === 'alarm') {
                // Lineage / Clan Distress Signal! Form instant coalition to protect kin!
                isRallyingToSignal = true;
                flockSteerX += (sigDx / (sigDist || 1)) * 0.75;
                flockSteerY += (sigDy / (sigDist || 1)) * 0.75;
                maxPermittedSpeed *= 1.25; // Speed rush to distress site
              } else if (sig.type === 'food_rich' || sig.type === 'rally') {
                flockSteerX += (sigDx / (sigDist || 1)) * 0.45;
                flockSteerY += (sigDy / (sigDist || 1)) * 0.45;
              }
            }
          }

          if (this.energy > this.genome.reproduceThreshold * 0.7 && other.energy > other.genome.reproduceThreshold * 0.7) {
            if (dist < minDistMate) {
              minDistMate = dist;
              nearestMate = other;
            }
          }
        } else {
          // Non-Ally Enemy
          if (dist < minDistEnemy) {
            minDistEnemy = dist;
            nearestEnemy = other;
          }

          if (this.genome.diet === 'carnivore') {
            if (dist < minDistPrey) {
              minDistPrey = dist;
              nearestPrey = other;
            }
          }

          if ((other.genome.aggression > 0.4 || other.state === 'attacking') && other.genome.size > this.genome.size * 0.9) {
            if (dist < minDistThreat) {
              minDistThreat = dist;
              nearestThreat = other;
            }
          }
        }
      }
    }

    // Launch explosive AMBUSH if carnivore is waiting at obstacle platform and prey gets close!
    if (this.isAmbushing && nearestPrey && minDistPrey < 85) {
      this.ambushTimer = 35; // Explosive kinetic burst
      this.isAmbushing = false;
    }

    if (this.ambushTimer > 0) {
      this.ambushTimer--;
      maxPermittedSpeed *= 1.85; // 85% explosive velocity boost during ambush!
    }

    // 3. Clan Alliance Behaviors: Sharing Energy & Pack Flocking
    if (nearestAlly) {
      // Pack cohesion & protection: align slightly with ally direction
      const dx = nearestAlly.x - this.x;
      const dy = nearestAlly.y - this.y;
      if (minDistAlly > this.genome.size * 3) {
        flockSteerX += (dx / minDistAlly) * 0.15;
        flockSteerY += (dy / minDistAlly) * 0.15;
      }

      // Energy Sharing (Wealthy ally shares food with starving ally!)
      if (this.energy > this.maxEnergy * 0.7 && nearestAlly.energy < nearestAlly.maxEnergy * 0.25 && minDistAlly < 45) {
        const shareAmt = 12;
        this.energy -= shareAmt;
        nearestAlly.energy = Math.min(nearestAlly.maxEnergy, nearestAlly.energy + shareAmt);
        this.lastSharingFrame = this.age;
        this.fitness += 15; // Altruism fitness reward
      }
    }

    // Prepare Target for Food / Hunting (Carnivore active stalker)
    let targetX: number | null = null;
    let targetY: number | null = null;
    let targetDist = minDistFood;

    if (nearestFood) {
      targetX = nearestFood.x;
      targetY = nearestFood.y;
      targetDist = minDistFood;
    } else if (this.genome.diet === 'carnivore' && nearestPrey) {
      targetX = nearestPrey.x;
      targetY = nearestPrey.y;
      targetDist = minDistPrey;
    }

    // Prepare 10 Neural Inputs (including Short-Term Memory)
    const inputFoodDist = targetX !== null ? targetDist / effectiveSenseRadius : 1.0;
    let inputFoodAngle = 0;
    if (targetX !== null && targetY !== null) {
      const angleToFood = Math.atan2(targetY - this.y, targetX - this.x);
      inputFoodAngle = Math.sin(angleToFood - this.angle);
    }

    const inputThreatDist = nearestThreat ? minDistThreat / effectiveSenseRadius : 1.0;
    let inputThreatAngle = 0;
    if (nearestThreat) {
      const angleToThreat = Math.atan2(nearestThreat.y - this.y, nearestThreat.x - this.x);
      inputThreatAngle = Math.sin(angleToThreat - this.angle);
    }

    const inputMateDist = nearestMate ? minDistMate / effectiveSenseRadius : 1.0;
    const inputEnergy = this.energy / this.maxEnergy;
    const currSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    const inputSpeed = currSpeed / Math.max(0.1, this.genome.speed);

    const inputDamageMemory = this.recentDamageMemory;
    const inputDamageAngle = Math.sin(this.recentDamageAngle);
    const inputRewardMemory = this.recentRewardMemory;

    const inputs = [
      inputFoodDist,
      inputFoodAngle,
      inputThreatDist,
      inputThreatAngle,
      inputMateDist,
      inputEnergy,
      inputSpeed,
      inputDamageMemory,
      inputDamageAngle,
      inputRewardMemory
    ];

    // 4. Neural Feedforward Decision
    const outputs = this.brain.feedForward(inputs);

    const steerOutput = outputs[0];      // -1 to 1
    const accelOutput = outputs[1];      // 0 to 1

    // Rest & Fatigue Check (If sleeping, rest & skip active steering)
    if (this.isSleeping) {
      this.sleepTimer--;
      this.fatigue = Math.max(0, this.fatigue - 0.45);
      this.vx = 0;
      this.vy = 0;
      
      // Metabolism is reduced by 70% during restful sleep
      const sleepMetabolism = 0.012 * (seasonState ? seasonState.energyMetabolismMultiplier : 1.0);
      this.energy -= sleepMetabolism;
      this.health = Math.min(100, this.health + 0.10); // Rest recovers health!

      // Wake up conditions: slept long enough, fatigue cleared, or interrupted by threat/hunger
      if (this.sleepTimer <= 0 || this.fatigue <= 5 || (nearestThreat && minDistThreat < 100) || this.energy < 15) {
        this.isSleeping = false;
      } else {
        this.state = 'resting';
      }
    } else {
      // 1. Apply Steering Decisions
      this.angle += steerOutput * this.genome.steerSpeed;

      // 2. Curiosity Drive System (Inspect intriguing creatures or terrain when satisfied)
      if (inputFoodDist > 0.6 && !nearestThreat) {
        this.curiosity = Math.min(100, this.curiosity + 0.15);
      } else {
        this.curiosity = Math.max(0, this.curiosity - 0.1);
      }

      let curiositySteerAngle: number | null = null;
      if (this.curiosity > 50) {
        if (nearestEnemy && minDistEnemy < effectiveSenseRadius * 0.8) {
          curiositySteerAngle = Math.atan2(nearestEnemy.y - this.y, nearestEnemy.x - this.x);
          if (minDistEnemy < 35) {
            this.curiosity = 0;
            this.fitness += 15; // Social curiosity reward
          }
        } else if (nearestAlly && minDistAlly < effectiveSenseRadius * 0.8) {
          curiositySteerAngle = Math.atan2(nearestAlly.y - this.y, nearestAlly.x - this.x);
          if (minDistAlly < 35) {
            this.curiosity = 0;
            this.fitness += 10;
          }
        } else if (terrainZones && terrainZones.length > 0) {
          const zone = terrainZones[0];
          curiositySteerAngle = Math.atan2(zone.y - this.y, zone.x - this.x);
          const distZone = Math.hypot(zone.x - this.x, zone.y - this.y);
          if (distZone < Math.max(zone.width, zone.height) / 2) {
            this.curiosity = 0;
            this.fitness += 12;
          }
        }
      }

      if (curiositySteerAngle !== null) {
        this.angle += (curiositySteerAngle - this.angle) * 0.06;
      }

      // 3. Exploratory Wandering & Migration System
      if (!nearestThreat && !nearestFood && (this.energy < this.maxEnergy * 0.75 || this.isMigrating)) {
        // Trigger Migration if food is scarce or already migrating
        if (!this.isMigrating && Math.random() < 0.008) {
          this.isMigrating = true;
          // Pick a fertile destination or distant world coordinate
          if (terrainZones && terrainZones.length > 0) {
            const fertileZones = terrainZones.filter(z => z.type === 'fertile_valley' || z.type === 'river' || z.type === 'swamp');
            const chosenZone = fertileZones.length > 0 ? fertileZones[Math.floor(Math.random() * fertileZones.length)] : terrainZones[0];
            this.migrationTargetX = chosenZone.x + chosenZone.width * (0.2 + Math.random() * 0.6);
            this.migrationTargetY = chosenZone.y + chosenZone.height * (0.2 + Math.random() * 0.6);
          } else {
            this.migrationTargetX = 100 + Math.random() * (worldWidth - 200);
            this.migrationTargetY = 100 + Math.random() * (worldHeight - 200);
          }
          // Emit rally signal so nearby kin join the migration herd!
          if (this.signalCooldown === 0) {
            this.emitSignal('rally');
          }
        }

        if (this.isMigrating && this.migrationTargetX !== null && this.migrationTargetY !== null) {
          const migDist = Math.hypot(this.migrationTargetX - this.x, this.migrationTargetY - this.y);
          if (migDist < 90 || (nearestFood && minDistFood < 50)) {
            // Reached destination or found food
            this.isMigrating = false;
            this.migrationTargetX = null;
            this.migrationTargetY = null;
            this.unlockAchievement('migration_leader', 'قائد الهجرة العظمى 🧭', '🧭', 'قاد هجرة جماعية عبر العالم واستقر في موطن غني بالموارد.');
          } else {
            const migAngle = Math.atan2(this.migrationTargetY - this.y, this.migrationTargetX - this.x);
            this.angle += (migAngle - this.angle) * 0.12;
            maxPermittedSpeed *= 1.30; // Energetic migration speed boost
            this.state = 'migrating';
          }
        }
      }

      if (!this.isMigrating && inputFoodDist > 0.8 && inputThreatDist > 0.8 && inputMateDist > 0.8) {
        if (
          this.exploreTargetX === null ||
          this.exploreTargetY === null ||
          Math.hypot(this.exploreTargetX - this.x, this.exploreTargetY - this.y) < 40
        ) {
          this.exploreTargetX = 60 + Math.random() * (worldWidth - 120);
          this.exploreTargetY = 60 + Math.random() * (worldHeight - 120);
        }

        const exploreAngle = Math.atan2(this.exploreTargetY - this.y, this.exploreTargetX - this.x);
        this.angle += (exploreAngle - this.angle) * 0.08;
        this.state = 'exploring';
      }

      // Apply cumulative memory avoidance steering (learn to turn away from recent pain/disaster)
      if (this.recentDamageMemory > 0.15) {
        this.angle -= Math.sin(this.recentDamageAngle) * 0.12 * this.recentDamageMemory;
      }

      // Apply subtle flocking bias if in a group
      if (flockSteerX !== 0 || flockSteerY !== 0) {
        this.angle += (Math.atan2(flockSteerY, flockSteerX) - this.angle) * 0.05;
      }

      // Enforce forward movement
      const targetSpeed = Math.min(maxPermittedSpeed, Math.max(0.65, accelOutput * maxPermittedSpeed));

      this.vx = Math.cos(this.angle) * targetSpeed;
      this.vy = Math.sin(this.angle) * targetSpeed;

      this.x += this.vx;
      this.y += this.vy;

      // Accumulate fatigue while moving
      this.fatigue = Math.min(100, this.fatigue + 0.05 + (targetSpeed / 3.0) * 0.03);

      // Trigger Rest / Sleep if exhausted and safe
      if (this.fatigue >= 80 && this.energy > this.maxEnergy * 0.25 && (!nearestThreat || minDistThreat > 120)) {
        this.isSleeping = true;
        this.sleepTimer = 180; // Rest for ~3 seconds
      }

      // Boundary wrapping/bouncing
      const margin = 20;
      if (this.x < margin) { this.x = margin; this.vx *= -1; this.angle = Math.atan2(this.vy, this.vx); }
      if (this.x > worldWidth - margin) { this.x = worldWidth - margin; this.vx *= -1; this.angle = Math.atan2(this.vy, this.vx); }
      if (this.y < margin) { this.y = margin; this.vy *= -1; this.angle = Math.atan2(this.vy, this.vx); }
      if (this.y > worldHeight - margin) { this.y = worldHeight - margin; this.vy *= -1; this.angle = Math.atan2(this.vy, this.vx); }

      // Metabolism physics
      const baseMetabolism = 0.07 + (this.genome.diet === 'carnivore' ? 0.03 : 0.015);
      const moveCost = (targetSpeed / Math.max(0.1, this.genome.speed)) * 0.045;
      const sizeCost = (this.genome.size / 10) * 0.015;
      const seasonMult = seasonState ? seasonState.energyMetabolismMultiplier : 1.0;
      const totalMetabolism = (baseMetabolism + moveCost + sizeCost) * seasonMult;

      this.energy -= totalMetabolism;
      this.fitness += 0.1 + (this.vx * this.vx + this.vy * this.vy) * 0.05;
    }

    // Hazards damage (registers with short-term damage memory!)
    for (const haz of hazards) {
      const hdx = haz.x - this.x;
      const hdy = haz.y - this.y;
      if (hdx * hdx + hdy * hdy < haz.radius * haz.radius) {
        this.registerDamage(1.5, haz.x, haz.y);
      }
    }

    // 6. Update State Indicator
    if (this.isSleeping) {
      this.state = 'resting';
    } else if (this.age - this.lastCombatFrame < 15) {
      this.state = 'attacking';
    } else if (this.age - this.lastSharingFrame < 20) {
      this.state = 'sharing';
    } else if (nearestThreat && minDistThreat < this.genome.senseRadius * 0.5) {
      this.state = 'fleeing';
    } else if (this.energy < 20) {
      this.state = 'sleeping';
    } else if (nearestEnemy && this.genome.aggression > 0.45 && minDistEnemy < 40) {
      this.state = 'attacking';
    } else if (nearestMate && minDistMate < 30) {
      this.state = 'mating';
    } else if (nearestFood && minDistFood < 35) {
      this.state = 'eating';
    } else if (this.curiosity > 50) {
      this.state = 'searching';
    } else if (ageFactor >= 0.75) {
      this.state = 'aging';
    } else if (this.isMigrating) {
      this.state = 'migrating';
    } else if (inputFoodDist > 0.8) {
      this.state = 'exploring';
    } else {
      this.state = 'searching';
    }

    // Trail recording
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > this.maxTrailLength) {
      this.trail.shift();
    }

    // Evaluate Evolutionary Achievements & Badges
    if (this.killCount >= 3) {
      this.unlockAchievement('apex_predator', 'المفترس الأكبر 👑🥩', '🥩', 'حقق 3 عمليات افتراس ناجحة وفرض سيادته.');
    }
    if (this.age / this.genome.lifespan > 0.85) {
      this.unlockAchievement('centenarian_master', 'المعمر المخضرم ⌛', '⌛', 'عاش لأكثر من 85% من أقصى عمر افتراضي متجاوزاً مخاطر الانقراض.');
    }
    if (this.childrenCount >= 4) {
      this.unlockAchievement('clan_founder', 'مؤسس السلالة 🛡️', '🛡️', 'أنجب أكثر من 4 أجيال متطورة وساهم في نشر جينات العشيرة.');
    }
    if (this.energy >= 95 && this.age > 400) {
      this.unlockAchievement('energy_giant', 'عملاق الطاقة ⚡', '⚡', 'حافظ على كفاءة طاقوية فائقة واكتنز مخزوناً هائلاً.');
    }
  }

  canReproduce(): boolean {
    const cooldownPassed = (this.age - this.lastReproduceAge) > 280; // Gestating cooldown ~5 seconds
    return cooldownPassed && this.energy >= this.genome.reproduceThreshold && this.age > 150 && this.age < this.genome.lifespan * 0.85 && !this.dead;
  }

  reproduce(globalMutationRate: number): Entity {
    this.lastReproduceAge = this.age;
    this.energy -= this.genome.reproduceThreshold * 0.60;
    this.childrenCount++;
    this.fitness += 150;

    const childGenome = mutateGenome(this.genome, globalMutationRate);
    const childBrain = this.brain.mutate(childGenome.mutationRate * globalMutationRate);

    const spawnDist = this.genome.size * 2;
    const spawnAngle = Math.random() * Math.PI * 2;
    const spawnX = this.x + Math.cos(spawnAngle) * spawnDist;
    const spawnY = this.y + Math.sin(spawnAngle) * spawnDist;

    return new Entity(
      spawnX,
      spawnY,
      childGenome,
      childBrain,
      this.generation + 1,
      this.id
    );
  }

  eat(food: FoodItem) {
    if (this.genome.diet === 'herbivore') {
      if (food.type === 'meat') return; // Cannot eat meat
      const gained = food.energyValue;
      this.energy = Math.min(this.maxEnergy, this.energy + gained);
      this.health = Math.min(100, this.health + 6);
      this.foodEaten++;
      this.fitness += 20;
      this.recentRewardMemory = 1.0;
    } else {
      // Carnivore
      if (food.type === 'plant' || food.type === 'spore') return; // Cannot eat plants
      const gained = food.energyValue * 1.5;
      this.energy = Math.min(this.maxEnergy, this.energy + gained);
      this.health = Math.min(100, this.health + 15);
      this.foodEaten++;
      this.fitness += 40;
      this.recentRewardMemory = 1.0;
    }
  }

  toData(): EntityData {
    return {
      id: this.id,
      name: this.name,
      generation: this.generation,
      x: this.x,
      y: this.y,
      vx: this.vx,
      vy: this.vy,
      angle: this.angle,
      energy: this.energy,
      maxEnergy: this.maxEnergy,
      health: this.health,
      age: this.age,
      genome: { ...this.genome },
      state: this.state,
      morphType: this.morphType,
      fitness: Math.floor(this.fitness),
      foodEaten: this.foodEaten,
      childrenCount: this.childrenCount,
      killCount: this.killCount,
      parentId: this.parentId,
      isLeader: this.isLeader,
      clanName: this.clanName,
      clanHue: this.clanHue,
      ageFactor: Number((this.age / this.genome.lifespan).toFixed(2)),
      injury: this.injury,
      activeSignal: this.activeSignal ? { ...this.activeSignal } : null,
      combatPower: this.getCombatPower(),
      fatigue: Math.round(this.fatigue),
      curiosity: Math.round(this.curiosity),
      isSleeping: this.isSleeping,
      isHiding: this.isHiding,
      isAmbushing: this.isAmbushing,
      ambushTimer: this.ambushTimer,
      achievements: this.achievements.map(a => ({ ...a })),
      neuralState: this.brain.getVisualState()
    };
  }
}
