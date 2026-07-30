export interface Genome {
  speed: number;           // 1.0 - 5.0 (Max speed)
  senseRadius: number;     // 40 - 250 (Perception range)
  size: number;            // 6 - 18 (Physical size)
  metabolism: number;      // 0.01 - 0.06 (Energy consumed per frame)
  reproduceThreshold: number; // 60 - 150 (Energy required to replicate)
  mutationRate: number;    // 0.01 - 0.25 (Chance of gene drift)
  hue: number;             // 0 - 360 (Visual color spectrum)
  aggression: number;      // 0.0 - 1.0 (Hunting tendency vs plant gathering)
  lifespan: number;        // 1200 - 4500 (Max frames before natural death)
  steerSpeed: number;      // 0.05 - 0.25 (Turning agility in radians/frame)
  diet: DietType;          // 'herbivore' (Plants) vs 'carnivore' (Meat & Predation)
  preferredBiome: BiomeType; // Zone adaptation gene
  signalSensitivity: number; // 0.5 - 2.0 (Communication & signal detection multiplier)
  // Visual Diversity Genes
  finCount: number;        // 0 to 6 fins/wings
  spikeCount: number;      // 0 to 8 defensive/offensive spikes
  tailLength: number;      // 0 to 22 tail length
  patternType: 'stripes' | 'dots' | 'glowing_core' | 'rings';
  secondaryHue: number;    // 0 - 360
  bioluminescencePower: number; // 0.8 - 2.8 (Organic glow intensity in dark mode)
}

export type BiomeType = 'mountain' | 'river' | 'fertile_valley' | 'swamp' | 'none';

export type SignalType = 'alarm' | 'food_rich' | 'rally' | null;

export interface ActiveSignal {
  type: 'alarm' | 'food_rich' | 'rally';
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  clanName: string;
  emitterId: string;
  duration: number; // frames left
}

export type InjuryType = 'none' | 'limp' | 'blind' | 'bleeding';

export type TimeOfDay = 'day' | 'sunset' | 'night' | 'sunrise';

export interface DayNightCycle {
  timeOfDay: TimeOfDay;
  darknessOpacity: number; // 0.0 (full day) to 0.75 (pitch dark night)
  cycleProgress: number;   // 0.0 to 1.0
}

export interface EventLog {
  id: string;
  frame: number;
  timestamp: string;
  type: 'extinction' | 'mutation' | 'predation' | 'disaster' | 'milestone' | 'birth';
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface NeuralLayer {
  weights: number[][]; // weights[neuronIndex][inputIndex]
  biases: number[];
  activations: number[]; // live activation values after feedforward
}

export interface NeuralNetworkState {
  inputLabels: string[];
  outputLabels: string[];
  hiddenActivations: number[];
  inputActivations: number[];
  outputActivations: number[];
  layers: NeuralLayer[];
}

export type EntityState = 'searching' | 'eating' | 'fleeing' | 'mating' | 'sleeping' | 'attacking' | 'defending' | 'sharing' | 'aging' | 'exploring' | 'resting' | 'hiding' | 'ambushing' | 'rallying' | 'migrating';

export type MorphType = 'speedster' | 'predator' | 'behemoth' | 'scout' | 'organism';

export type DietType = 'herbivore' | 'carnivore';

export type AchievementType = 'apex_predator' | 'swamp_pioneer' | 'centenarian_master' | 'clan_founder' | 'energy_giant' | 'giant_growth' | 'hyper_speed' | 'hyper_intellect' | 'bioluminescence_master' | 'migration_leader';

export interface AchievementBadge {
  type: AchievementType;
  title: string;
  icon: string;
  description: string;
  unlockedAtFrame: number;
}

export interface Obstacle {
  id: string;
  x: number;
  y: number;
  radius: number;
  type: 'rock' | 'crystal' | 'boulder';
  name: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  type: 'attack' | 'eat' | 'mutation' | 'signal' | 'ambush' | 'weather_rain' | 'weather_snow' | 'weather_fog' | 'weather_leaf';
}

export interface EntityData {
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
  state: EntityState;
  morphType: MorphType;
  fitness: number;
  foodEaten: number;
  childrenCount: number;
  killCount: number;
  parentId?: string;
  isLeader?: boolean;
  clanName: string;
  clanHue: number;
  ageFactor: number; // 0.0 to 1.0+
  injury: InjuryType;
  activeSignal: ActiveSignal | null;
  combatPower: number;
  fatigue: number; // 0 to 100
  curiosity: number; // 0 to 100
  isSleeping: boolean;
  isHiding: boolean;
  isAmbushing: boolean;
  ambushTimer: number;
  achievements: AchievementBadge[];
  neuralState: NeuralNetworkState;
}

export type FoodType = 'plant' | 'spore' | 'meat';

export interface FoodItem {
  id: string;
  x: number;
  y: number;
  type: FoodType;
  energyValue: number;
  size: number;
  growth: number; // 0 to 1 growth scale
  pulsePhase: number;
}

export type SeasonType = 'spring' | 'summer' | 'autumn' | 'blizzard' | 'drought';

export interface SeasonState {
  currentSeason: SeasonType;
  name: string;
  icon: string;
  color: string;
  description: string;
  seasonProgress: number; // 0.0 to 1.0
  energyMetabolismMultiplier: number; // e.g. 1.0 for spring, 1.5 for blizzard
  foodGrowthMultiplier: number;       // e.g. 1.5 for spring, 0.2 for blizzard
}

export type DisasterType = 'none' | 'energy_storm' | 'famine' | 'viral_epidemic' | 'heat_wave';

export interface ActiveDisaster {
  type: DisasterType;
  name: string;
  description: string;
  remainingFrames: number;
  totalDuration: number;
  icon: string;
}

export type TerrainType = 'mountain' | 'river' | 'fertile_valley' | 'swamp';

export interface TerrainZone {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: TerrainType;
  name: string;
  speedMultiplier: number;
  foodBoostRate: number;
  color: string;
  icon: string;
}

export interface PhylogeneticNode {
  id: string;
  name: string;
  generation: number;
  parentId?: string;
  clanName: string;
  clanHue: number;
  diet: DietType;
  morphType: MorphType;
  hue: number;
  isAlive: boolean;
  fitness: number;
  childrenCount: number;
  killCount: number;
  birthFrame: number;
  deathFrame?: number;
}

export interface WorldConfig {
  worldWidth: number;
  worldHeight: number;
  maxFood: number;
  foodRespawnRate: number; // items per frame
  initialPopulation: number;
  mutationRateMultiplier: number;
  fogOfWar: boolean;
  dayNightCycle: boolean;
  ambientLight: number; // 0.1 to 1.0
  gameSpeed: number; // 0, 1, 2, 5, 10
  hazardZones: { x: number; y: number; radius: number }[];
}

export interface ArenaParticipant {
  id: string;
  name: string;
  clanName: string;
  clanHue: number;
  hue: number;
  diet: DietType;
  kills: number;
  foodEaten: number;
  health: number;
  energy: number;
  isAlive: boolean;
  score: number;
  combatPower: number;
  steerAngle: number;
}

export interface ArenaState {
  isActive: boolean;
  frame: number;
  timer: number;
  participants: ArenaParticipant[];
  winner: ArenaParticipant | null;
}

export interface WorldStats {
  population: number;
  generation: number;
  foodCount: number;
  avgEnergy: number;
  avgLifespan: number;
  avgSpeed: number;
  avgSense: number;
  extinctionCount: number;
  activeDisaster: ActiveDisaster | null;
  seasonState: SeasonState;
  phyloNodes: PhylogeneticNode[];
  logs: EventLog[];
  dayNight: DayNightCycle;
  history: {
    frame: number;
    population: number;
    foodCount: number;
    avgEnergy: number;
  }[];
}

export type ToolType = 'select' | 'spawn_entity' | 'spawn_plant' | 'spawn_meat' | 'magnet' | 'hazard';
