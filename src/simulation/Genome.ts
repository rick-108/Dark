import { Genome } from '../types';

let hueCounter = Math.random() * 360;

export function createRandomGenome(customHue?: number): Genome {
  // Ensure maximum visual distinction by stepping hue across spectrum
  if (customHue === undefined) {
    hueCounter = (hueCounter + 137.5) % 360; // Golden ratio angle spread
  }
  const assignedHue = customHue !== undefined ? customHue : Math.floor(hueCounter);

  // 50% split Herbivore vs Carnivore
  const diet = Math.random() < 0.5 ? 'herbivore' : 'carnivore';
  const baseAggression = diet === 'carnivore' 
    ? 0.65 + Math.random() * 0.30 
    : Math.random() * 0.20;

  const baseSpeed = diet === 'carnivore'
    ? 2.6 + Math.random() * 1.8  // Fast apex predator
    : 1.6 + Math.random() * 2.0;

  const baseSense = diet === 'carnivore'
    ? 100 + Math.random() * 100 // Acute hunting senses
    : 60 + Math.random() * 90;

  const patterns: ('stripes' | 'dots' | 'glowing_core' | 'rings')[] = ['stripes', 'dots', 'glowing_core', 'rings'];
  const patternType = patterns[Math.floor(Math.random() * patterns.length)];

  const biomes: ('mountain' | 'river' | 'fertile_valley' | 'swamp' | 'none')[] = ['mountain', 'river', 'fertile_valley', 'swamp', 'none'];
  const preferredBiome = biomes[Math.floor(Math.random() * biomes.length)];

  return {
    speed: baseSpeed,
    senseRadius: baseSense,
    size: 4.2 + Math.random() * 3.5,
    metabolism: 0.02 + Math.random() * 0.02,
    reproduceThreshold: diet === 'carnivore' ? 65 + Math.random() * 35 : 80 + Math.random() * 50,
    mutationRate: 0.05 + Math.random() * 0.1,
    hue: assignedHue,
    aggression: baseAggression,
    lifespan: 2200 + Math.floor(Math.random() * 2000),
    steerSpeed: 0.11 + Math.random() * 0.12,
    diet,
    preferredBiome,
    signalSensitivity: 0.8 + Math.random() * 0.8,
    finCount: Math.floor(Math.random() * 5),
    spikeCount: diet === 'carnivore' ? 2 + Math.floor(Math.random() * 5) : Math.floor(Math.random() * 4),
    tailLength: 4 + Math.floor(Math.random() * 16),
    patternType,
    secondaryHue: Math.floor((assignedHue + 60 + Math.random() * 240) % 360),
    bioluminescencePower: 1.0 + Math.random() * 1.5
  };
}

export function mutateGenome(parent: Genome, globalMultiplier: number = 1.0): Genome {
  const rate = parent.mutationRate * globalMultiplier;
  
  const mutateVal = (val: number, min: number, max: number, range: number) => {
    if (Math.random() < rate) {
      const delta = (Math.random() - 0.5) * range;
      return Math.min(max, Math.max(min, val + delta));
    }
    return val;
  };

  const newHue = Math.random() < rate 
    ? (parent.hue + (Math.random() - 0.5) * 50 + 360) % 360 
    : parent.hue;

  const newSecHue = Math.random() < rate 
    ? (parent.secondaryHue + (Math.random() - 0.5) * 60 + 360) % 360 
    : parent.secondaryHue;

  // Small mutation chance to switch diet
  let newDiet = parent.diet;
  if (Math.random() < rate * 0.12) {
    newDiet = parent.diet === 'herbivore' ? 'carnivore' : 'herbivore';
  }

  // Visual mutations
  const patterns: ('stripes' | 'dots' | 'glowing_core' | 'rings')[] = ['stripes', 'dots', 'glowing_core', 'rings'];
  let newPattern = parent.patternType;
  if (Math.random() < rate * 0.3) {
    newPattern = patterns[Math.floor(Math.random() * patterns.length)];
  }

  const mutateInt = (val: number, min: number, max: number) => {
    if (Math.random() < rate * 0.5) {
      const delta = Math.random() < 0.5 ? -1 : 1;
      return Math.min(max, Math.max(min, val + delta));
    }
    return val;
  };

  let newBiome = parent.preferredBiome;
  if (Math.random() < rate * 0.2) {
    const biomes: ('mountain' | 'river' | 'fertile_valley' | 'swamp' | 'none')[] = ['mountain', 'river', 'fertile_valley', 'swamp', 'none'];
    newBiome = biomes[Math.floor(Math.random() * biomes.length)];
  }

  return {
    speed: mutateVal(parent.speed, 0.8, 5.0, 0.6),
    senseRadius: mutateVal(parent.senseRadius, 25, 260, 25),
    size: mutateVal(parent.size, 2.5, 11, 1.2),
    metabolism: mutateVal(parent.metabolism, 0.008, 0.06, 0.005),
    reproduceThreshold: mutateVal(parent.reproduceThreshold, 50, 180, 15),
    mutationRate: mutateVal(parent.mutationRate, 0.01, 0.3, 0.03),
    hue: Math.floor(newHue),
    aggression: mutateVal(parent.aggression, 0.0, 1.0, 0.15),
    lifespan: Math.floor(mutateVal(parent.lifespan, 1000, 5000, 300)),
    steerSpeed: mutateVal(parent.steerSpeed, 0.04, 0.3, 0.04),
    diet: newDiet,
    preferredBiome: newBiome,
    signalSensitivity: mutateVal(parent.signalSensitivity, 0.4, 2.5, 0.2),
    finCount: mutateInt(parent.finCount, 0, 6),
    spikeCount: mutateInt(parent.spikeCount, 0, 8),
    tailLength: Math.floor(mutateVal(parent.tailLength, 0, 22, 3)),
    patternType: newPattern,
    secondaryHue: Math.floor(newSecHue),
    bioluminescencePower: mutateVal(parent.bioluminescencePower || 1.2, 0.6, 3.2, 0.3)
  };
}

export function crossoverGenomes(parentA: Genome, parentB: Genome): Genome {
  const child: Genome = { ...parentA };
  const keys = Object.keys(parentA) as (keyof Genome)[];
  
  for (const key of keys) {
    if (Math.random() < 0.5) {
      (child as any)[key] = (parentB as any)[key];
    }
  }
  
  return mutateGenome(child);
}
