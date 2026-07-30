import React, { useEffect, useRef, useState } from 'react';

import { Entity } from '../simulation/Entity';
import { World } from '../simulation/World';
import { FoodItem, ToolType, Obstacle, Particle } from '../types';

interface CanvasWorldProps {
  world: World;
  selectedEntityId: string | null;
  onSelectEntity: (id: string | null) => void;
  activeTool: ToolType;
  cameraFollow: boolean;
  fogOfWar: boolean;
  showSenseRadius: boolean;
  showNeuralLines: boolean;
}

export const CanvasWorld: React.FC<CanvasWorldProps> = ({
  world,
  selectedEntityId,
  onSelectEntity,
  activeTool,
  cameraFollow,
  fogOfWar,
  showSenseRadius,
  showNeuralLines
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Camera Pan and Zoom state
  const [zoom, setZoom] = useState(0.65);
  const [pan, setPan] = useState({ x: 50, y: 50 });

  // Refs for high performance rendering without re-binding useEffect
  const panRef = useRef(pan);
  const zoomRef = useRef(zoom);
  useEffect(() => { panRef.current = pan; }, [pan]);
  useEffect(() => { zoomRef.current = zoom; }, [zoom]);

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const mouseDownPosRef = useRef({ x: 0, y: 0 });
  const hasAutoCentered = useRef(false);

  // Touch Gesture Refs
  const touchStartRef = useRef({ x: 0, y: 0 });
  const lastTouchRef = useRef({ x: 0, y: 0 });
  const touchPinchDistRef = useRef<number | null>(null);
  const touchMovedRef = useRef(false);

  // Particle & Weather System Refs
  const particlesRef = useRef<Particle[]>([]);
  const weatherParticlesRef = useRef<Particle[]>([]);

  // Auto-center camera to fit world in container
  const centerCamera = (containerWidth: number, containerHeight: number) => {
    if (containerWidth <= 0 || containerHeight <= 0) return;
    const fitZoom = Math.min(containerWidth / world.config.worldWidth, containerHeight / world.config.worldHeight) * 0.92;
    const clampedZoom = Math.max(0.10, Math.min(3.0, fitZoom));
    setZoom(clampedZoom);
    setPan({
      x: (containerWidth - world.config.worldWidth * clampedZoom) / 2,
      y: (containerHeight - world.config.worldHeight * clampedZoom) / 2
    });
  };

  // Handle Canvas Resize using ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.parentElement) return;

    const container = canvas.parentElement;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          canvas.width = width;
          canvas.height = height;

          if (!hasAutoCentered.current) {
            hasAutoCentered.current = true;
            centerCamera(width, height);
          }
        }
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [world.config.worldWidth, world.config.worldHeight]);

  // Main Render Loop
  useEffect(() => {
    let animationFrameId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      const currentZoom = zoomRef.current;

      // 1. Camera Follow selected entity
      let currentPanX = panRef.current.x;
      let currentPanY = panRef.current.y;

      if (cameraFollow && selectedEntityId) {
        const targetEntity = world.entities.find(e => e.id === selectedEntityId);
        if (targetEntity) {
          currentPanX = width / 2 - targetEntity.x * currentZoom;
          currentPanY = height / 2 - targetEntity.y * currentZoom;
        }
      }

      // 2. Clear & Background Rendering (Dark World with Vertical Grid Lines)
      ctx.save();
      ctx.fillStyle = '#060a12';
      ctx.fillRect(0, 0, width, height);

      // Draw subtle vertical grid lines
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;

      // Grid transform offset
      const gridSpacing = 120 * currentZoom;
      const startX = (currentPanX % gridSpacing + gridSpacing) % gridSpacing;
      for (let x = startX; x < width; x += gridSpacing) {
        ctx.beginPath();
        ctx.setLineDash([6, 6]);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.restore();

      // Ambient Dark Background Gradient
      const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 100, width / 2, height / 2, Math.max(width, height));
      bgGrad.addColorStop(0, 'rgba(12, 22, 38, 0.4)');
      bgGrad.addColorStop(1, 'rgba(3, 6, 12, 0.95)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. World World Space Transformation
      ctx.save();
      ctx.translate(currentPanX, currentPanY);
      ctx.scale(currentZoom, currentZoom);

      // World Boundary Box
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, world.config.worldWidth, world.config.worldHeight);

      // Render Terrain Zones (Mountains, Fertile Valleys, Swamps, Rivers)
      if (world.terrainZones && world.terrainZones.length > 0) {
        const animTime = Date.now();
        for (const zone of world.terrainZones) {
          ctx.save();
          const cx = zone.x + zone.width / 2;
          const cy = zone.y + zone.height / 2;

          if (zone.type === 'mountain') {
            // 🏔️ Mountain: Rocky slate gradient, jagged peak ridges, snow tips
            const grad = ctx.createLinearGradient(zone.x, zone.y, zone.x + zone.width, zone.y + zone.height);
            grad.addColorStop(0, 'rgba(30, 41, 59, 0.88)');
            grad.addColorStop(0.5, 'rgba(51, 65, 85, 0.82)');
            grad.addColorStop(1, 'rgba(15, 23, 42, 0.92)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(zone.x, zone.y, zone.width, zone.height, 16);
            ctx.fill();

            // Craggy Mountain Peaks
            ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
            ctx.strokeStyle = 'rgba(203, 213, 225, 0.4)';
            ctx.lineWidth = 1.5;

            const peakStep = zone.width / 4;
            for (let p = 0; p < 3; p++) {
              const px = zone.x + peakStep * (p + 1);
              const py = zone.y + zone.height * 0.35;
              ctx.beginPath();
              ctx.moveTo(px - peakStep * 0.7, zone.y + zone.height - 10);
              ctx.lineTo(px, py);
              ctx.lineTo(px + peakStep * 0.7, zone.y + zone.height - 10);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              // Snow Cap Highlight
              ctx.fillStyle = '#f8fafc';
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px - 10, py + 18);
              ctx.lineTo(px + 10, py + 18);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
            }

            // Outer Border
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
            ctx.lineWidth = 2;
            ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);

          } else if (zone.type === 'fertile_valley') {
            // 🌿 Fertile Valley: Rich Emerald Green, animated grass tufts & floating leaves
            const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(zone.width, zone.height) * 0.6);
            grad.addColorStop(0, 'rgba(20, 83, 45, 0.75)');
            grad.addColorStop(0.7, 'rgba(6, 78, 59, 0.85)');
            grad.addColorStop(1, 'rgba(2, 44, 34, 0.92)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(zone.x, zone.y, zone.width, zone.height, 16);
            ctx.fill();

            // Floating Animated Leaves / Pollen
            ctx.fillStyle = 'rgba(134, 239, 172, 0.6)';
            for (let l = 0; l < 8; l++) {
              const lx = zone.x + ((l * 47 + animTime * 0.02) % (zone.width - 20)) + 10;
              const ly = zone.y + ((l * 31 + Math.sin(animTime * 0.002 + l) * 15) % (zone.height - 20)) + 10;
              ctx.beginPath();
              ctx.arc(lx, ly, 2.5 + Math.sin(l + animTime * 0.003), 0, Math.PI * 2);
              ctx.fill();
            }

            // Outer Border
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.8)';
            ctx.lineWidth = 2;
            ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);

          } else if (zone.type === 'swamp') {
            // 🌫️ Swamp: Murky Toxic Purple-Green, rising gas bubbles
            const grad = ctx.createLinearGradient(zone.x, zone.y, zone.x, zone.y + zone.height);
            grad.addColorStop(0, 'rgba(88, 28, 135, 0.7)');
            grad.addColorStop(0.5, 'rgba(30, 58, 138, 0.6)');
            grad.addColorStop(1, 'rgba(20, 83, 45, 0.8)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(zone.x, zone.y, zone.width, zone.height, 16);
            ctx.fill();

            // Rising Swamp Bubbles
            for (let b = 0; b < 6; b++) {
              const bx = zone.x + 15 + (b * 37) % (zone.width - 30);
              const by = zone.y + zone.height - ((animTime * 0.03 + b * 40) % (zone.height - 20));
              const radius = 3 + Math.sin(b + animTime * 0.005) * 1.5;

              ctx.strokeStyle = 'rgba(192, 132, 252, 0.7)';
              ctx.fillStyle = 'rgba(168, 85, 247, 0.3)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.arc(bx, by, radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }

            // Outer Border
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.7)';
            ctx.lineWidth = 2;
            ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);

          } else if (zone.type === 'river') {
            // 🌊 River: Vibrant Aquatic Blue, animated flowing sine currents & foam ripples
            const grad = ctx.createLinearGradient(zone.x, zone.y, zone.x + zone.width, zone.y + zone.height);
            grad.addColorStop(0, 'rgba(2, 132, 199, 0.8)');
            grad.addColorStop(0.5, 'rgba(14, 165, 233, 0.85)');
            grad.addColorStop(1, 'rgba(3, 105, 161, 0.9)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(zone.x, zone.y, zone.width, zone.height, 16);
            ctx.fill();

            // Animated Flowing Currents (Sine Waves)
            ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
            ctx.lineWidth = 2;
            for (let w = 0; w < 3; w++) {
              const wy = zone.y + (zone.height / 4) * (w + 1);
              ctx.beginPath();
              for (let wx = zone.x + 5; wx <= zone.x + zone.width - 5; wx += 8) {
                const waveY = wy + Math.sin((wx + animTime * 0.12) * 0.03 + w) * 6;
                if (wx === zone.x + 5) ctx.moveTo(wx, waveY);
                else ctx.lineTo(wx, waveY);
              }
              ctx.stroke();
            }

            // Outer Border
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
            ctx.lineWidth = 2;
            ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);
          }

          // Glassmorphic Badge Header for Label
          const badgeW = 140;
          const badgeH = 24;
          const badgeX = cx - badgeW / 2;
          const badgeY = zone.y + 10;

          ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 8);
          ctx.fill();
          ctx.stroke();

          // Zone Icon & Label
          ctx.font = 'bold 11px Cairo, sans-serif';
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.fillText(`${zone.icon} ${zone.name}`, cx, badgeY + 16);
          ctx.restore();
        }
      }

      // Draw Static Environmental Obstacles (Rocks, Boulders, Crystals)
      if (world.obstacles && world.obstacles.length > 0) {
        for (const obs of world.obstacles) {
          drawObstacle(ctx, obs);
        }
      }

      // Draw Hazards (Red Nebula/Vortex Circles)
      for (const haz of world.config.hazardZones) {
        ctx.save();
        const hazGrad = ctx.createRadialGradient(haz.x, haz.y, 10, haz.x, haz.y, haz.radius);
        hazGrad.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
        hazGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.1)');
        hazGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = hazGrad;
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, haz.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Render Foods (Plants / Green Sprouts / Spores)
      for (const food of world.foods) {
        drawFood(ctx, food);
      }

      // 5. Render Clan Connections & Alliances
      for (let i = 0; i < world.entities.length; i++) {
        const entA = world.entities[i];
        for (let j = i + 1; j < world.entities.length; j++) {
          const entB = world.entities[j];
          if (entA.isAlly(entB)) {
            const dx = entB.x - entA.x;
            const dy = entB.y - entA.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 120 * 120) {
              const isSelectedGroup = entA.id === selectedEntityId || entB.id === selectedEntityId;
              ctx.save();
              ctx.strokeStyle = `hsla(${entA.clanHue}, 80%, 60%, ${isSelectedGroup ? 0.45 : 0.12})`;
              ctx.lineWidth = isSelectedGroup ? 1.8 : 0.8;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(entA.x, entA.y);
              ctx.lineTo(entB.x, entB.y);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
      }

      // 6. Render Entities & Stealth Cloaks
      for (const entity of world.entities) {
        const isSelected = entity.id === selectedEntityId;

        // Render Stealth Hiding Cloak Aura when organism hides behind a rock
        if (entity.isHiding) {
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(entity.x, entity.y, entity.genome.size + 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        drawEntity(ctx, entity, isSelected, showSenseRadius, showNeuralLines, world.foods);
      }

      // 7. Render Canvas Particle System (Attacks, Eating, Ambush Dust, Birth Mutations)
      for (const ent of world.entities) {
        if (ent.state === 'attacking' && Math.random() < 0.35) {
          for (let k = 0; k < 2; k++) {
            particlesRef.current.push({
              x: ent.x + (Math.random() - 0.5) * 12,
              y: ent.y + (Math.random() - 0.5) * 12,
              vx: (Math.random() - 0.5) * 3,
              vy: (Math.random() - 0.5) * 3,
              color: '#f87171',
              size: 2.5 + Math.random() * 2,
              alpha: 1.0,
              life: 0,
              maxLife: 20,
              type: 'attack'
            });
          }
        }
        if (ent.state === 'eating' && Math.random() < 0.25) {
          particlesRef.current.push({
            x: ent.x,
            y: ent.y,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            color: ent.genome.diet === 'herbivore' ? '#34d399' : '#fb7185',
            size: 2,
            alpha: 1.0,
            life: 0,
            maxLife: 18,
            type: 'eat'
          });
        }
        if (ent.ambushTimer === 34) {
          // Explosive Ambush Dust
          for (let k = 0; k < 12; k++) {
            const ang = Math.random() * Math.PI * 2;
            particlesRef.current.push({
              x: ent.x,
              y: ent.y,
              vx: Math.cos(ang) * (2 + Math.random() * 3),
              vy: Math.sin(ang) * (2 + Math.random() * 3),
              color: '#fbbf24',
              size: 3.5,
              alpha: 1.0,
              life: 0,
              maxLife: 25,
              type: 'ambush'
            });
          }
        }
      }

      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha = Math.max(0, 1.0 - p.life / p.maxLife);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.life >= p.maxLife) {
          particlesRef.current.splice(i, 1);
        }
      }

      // 8. Render Dynamic Weather System (Rain, Snow, Leaves, Fog)
      const seasonState = world.getSeasonState();
      const currentSeason = seasonState?.currentSeason || 'spring';

      if (weatherParticlesRef.current.length < 130) {
        for (let w = 0; w < 4; w++) {
          const wx = Math.random() * world.config.worldWidth;
          const wy = Math.random() * world.config.worldHeight;
          if (currentSeason === 'spring') {
            weatherParticlesRef.current.push({
              x: wx,
              y: Math.random() < 0.5 ? -10 : wy,
              vx: 1.2 + Math.random() * 1.5,
              vy: 8.5 + Math.random() * 5.5,
              color: '#38bdf8',
              size: 1.8,
              alpha: 0.60,
              life: 0,
              maxLife: 160,
              type: 'weather_rain'
            });
          } else if (currentSeason === 'blizzard') {
            weatherParticlesRef.current.push({
              x: wx,
              y: Math.random() < 0.5 ? -10 : wy,
              vx: (Math.random() - 0.5) * 1.5,
              vy: 1.2 + Math.random() * 2.2,
              color: '#e0f2fe',
              size: 2.5 + Math.random() * 2.5,
              alpha: 0.85,
              life: 0,
              maxLife: 240,
              type: 'weather_snow'
            });
          } else if (currentSeason === 'autumn') {
            weatherParticlesRef.current.push({
              x: wx,
              y: Math.random() < 0.5 ? -10 : wy,
              vx: 0.8 + Math.random() * 1.2,
              vy: 1.0 + Math.random() * 1.8,
              color: Math.random() < 0.5 ? '#f59e0b' : '#d97706',
              size: 3.5,
              alpha: 0.75,
              life: 0,
              maxLife: 220,
              type: 'weather_leaf'
            });
          }
        }
      }

      for (let i = weatherParticlesRef.current.length - 1; i >= 0; i--) {
        const p = weatherParticlesRef.current[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;

        if (p.type === 'weather_snow') {
          p.vx += Math.sin(p.life * 0.05) * 0.12;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        if (p.type === 'weather_rain') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 1.5, p.y - p.vy * 1.5);
          ctx.stroke();

          if (p.y >= world.config.worldHeight - 20 || Math.random() < 0.02) {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4 + Math.random() * 5, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (p.type === 'weather_snow') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'weather_leaf') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size * 0.5, p.life * 0.05, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (p.y > world.config.worldHeight + 20 || p.x > world.config.worldWidth + 20 || p.life >= p.maxLife) {
          weatherParticlesRef.current.splice(i, 1);
        }
      }

      // 7. Render Day / Night Cycle Overlay & Light Halos
      const dayNight = world.getDayNightCycle();
      if (dayNight && dayNight.darknessOpacity > 0.05) {
        ctx.save();
        // Comfortable night opacity so user can clearly see the ecosystem
        const comfortableNightOpacity = Math.min(0.38, dayNight.darknessOpacity * 0.45);
        ctx.fillStyle = `rgba(10, 15, 30, ${comfortableNightOpacity})`;
        ctx.fillRect(0, 0, world.config.worldWidth, world.config.worldHeight);

        // Organisms & Spores Light Halos in the darkness
        ctx.globalCompositeOperation = 'destination-out';
        for (const entity of world.entities) {
          const isCarnivore = entity.genome.diet === 'carnivore';
          const glowR = entity.genome.size * 3.8 + (isCarnivore ? 38 : 22);
          const radGrad = ctx.createRadialGradient(entity.x, entity.y, 2, entity.x, entity.y, glowR);
          radGrad.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
          radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = radGrad;
          ctx.beginPath();
          ctx.arc(entity.x, entity.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bioluminescent Spores glow halos
        for (const food of world.foods) {
          if (food.type === 'spore') {
            const glowR = 28;
            const radGrad = ctx.createRadialGradient(food.x, food.y, 2, food.x, food.y, glowR);
            radGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
            radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = radGrad;
            ctx.beginPath();
            ctx.arc(food.x, food.y, glowR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 8. Render Active Natural Disaster Environmental Effects
      if (world.activeDisaster) {
        const disaster = world.activeDisaster;
        ctx.save();

        if (disaster.type === 'energy_storm') {
          // Electric bolts & Cosmic aura
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
          ctx.fillRect(0, 0, world.config.worldWidth, world.config.worldHeight);

          if (Math.random() < 0.35) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            let startX = Math.random() * world.config.worldWidth;
            ctx.moveTo(startX, 0);
            for (let k = 0; k < 5; k++) {
              startX += (Math.random() - 0.5) * 120;
              ctx.lineTo(startX, (k + 1) * (world.config.worldHeight / 5));
            }
            ctx.stroke();
          }
        } else if (disaster.type === 'famine') {
          // Dry Drought haze
          ctx.fillStyle = 'rgba(120, 53, 15, 0.12)';
          ctx.fillRect(0, 0, world.config.worldWidth, world.config.worldHeight);
        } else if (disaster.type === 'viral_epidemic') {
          // Biohazard toxic green aura
          ctx.fillStyle = 'rgba(34, 197, 94, 0.07)';
          ctx.fillRect(0, 0, world.config.worldWidth, world.config.worldHeight);
        } else if (disaster.type === 'heat_wave') {
          // Heat shimmer
          ctx.fillStyle = 'rgba(239, 68, 68, 0.09)';
          ctx.fillRect(0, 0, world.config.worldWidth, world.config.worldHeight);
        }

        ctx.restore();
      }

      // 6. Optional Fog of War
      if (fogOfWar) {
        ctx.save();
        ctx.fillStyle = 'rgba(3, 6, 12, 0.82)';
        ctx.fillRect(0, 0, world.config.worldWidth, world.config.worldHeight);

        // Cut light circles for entities
        ctx.globalCompositeOperation = 'destination-out';
        for (const entity of world.entities) {
          const lightRadius = entity.genome.senseRadius * 0.8;
          const lightGrad = ctx.createRadialGradient(entity.x, entity.y, 5, entity.x, entity.y, lightRadius);
          lightGrad.addColorStop(0, 'rgba(0, 0, 0, 1.0)');
          lightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = lightGrad;
          ctx.beginPath();
          ctx.arc(entity.x, entity.y, lightRadius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore(); // Restore World Space Transform
      ctx.restore(); // Restore Canvas Base

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [world, selectedEntityId, cameraFollow, fogOfWar, showSenseRadius, showNeuralLines]);

  // Render Environmental Static Obstacles (Rocks / Boulders / Crystals)
  const drawObstacle = (ctx: CanvasRenderingContext2D, obs: Obstacle) => {
    ctx.save();
    ctx.translate(obs.x, obs.y);

    if (obs.type === 'boulder') {
      // Large Craggy Dark Boulder 🪨
      const grad = ctx.createRadialGradient(-obs.radius * 0.3, -obs.radius * 0.3, 5, 0, 0, obs.radius * 1.2);
      grad.addColorStop(0, '#64748b');
      grad.addColorStop(0.6, '#334155');
      grad.addColorStop(1, '#0f172a');

      // Drop Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.ellipse(6, obs.radius * 0.65, obs.radius * 0.95, obs.radius * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main Stone Body
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const points = 7;
      for (let p = 0; p < points; p++) {
        const angle = (Math.PI * 2 / points) * p;
        const r = obs.radius * (0.85 + Math.sin(p * 2.5) * 0.15);
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Stone Fissures
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-obs.radius * 0.4, -obs.radius * 0.2);
      ctx.lineTo(0, obs.radius * 0.1);
      ctx.lineTo(obs.radius * 0.3, -obs.radius * 0.3);
      ctx.stroke();

    } else if (obs.type === 'crystal') {
      // Bioluminescent Crystal Cluster 🔮
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, obs.radius * 1.2);
      grad.addColorStop(0, '#f472b6');
      grad.addColorStop(0.5, '#c084fc');
      grad.addColorStop(1, '#4c1d95');

      ctx.fillStyle = grad;
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 16;

      ctx.beginPath();
      const points = 6;
      for (let p = 0; p < points; p++) {
        const angle = (Math.PI * 2 / points) * p;
        const r = obs.radius * (0.8 + (p % 2 === 0 ? 0.25 : 0.0));
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

    } else {
      // Standard Rock / Shelter Stone 🪨
      const grad = ctx.createRadialGradient(-obs.radius * 0.2, -obs.radius * 0.2, 2, 0, 0, obs.radius);
      grad.addColorStop(0, '#94a3b8');
      grad.addColorStop(0.7, '#475569');
      grad.addColorStop(1, '#1e293b');

      ctx.fillStyle = grad;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Name Badge
    ctx.font = 'bold 10px Cairo, sans-serif';
    ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
    ctx.textAlign = 'center';
    ctx.fillText(obs.name, 0, obs.radius + 15);

    ctx.restore();
  };

  // Render Individual Food Item
  const drawFood = (ctx: CanvasRenderingContext2D, food: FoodItem) => {
    ctx.save();
    ctx.translate(food.x, food.y);

    const scale = food.growth;
    ctx.scale(scale, scale);

    const pulse = Math.sin(food.pulsePhase) * 1.5;

    if (food.type === 'plant') {
      // Emerald Green Leaf Sprout Icon 🌱
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -3);
      ctx.stroke();

      // Left Leaf
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.ellipse(-3.5, -6, 4 + pulse * 0.3, 2.2, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();

      // Right Leaf
      ctx.beginPath();
      ctx.ellipse(3.5, -6, 4 + pulse * 0.3, 2.2, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (food.type === 'spore') {
      // Golden Energy Spore
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, 0, food.size + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, (food.size + pulse) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Meat Biomass Drop
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.arc(0, 0, food.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  // Render Individual Creature (Entity)
  const drawEntity = (
    ctx: CanvasRenderingContext2D,
    entity: Entity,
    isSelected: boolean,
    senseRadius: boolean,
    neuralLines: boolean,
    foods: FoodItem[]
  ) => {
    ctx.save();

    // 1. Motion Trail
    if (entity.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = `hsla(${entity.genome.hue}, 80%, 60%, 0.2)`;
      ctx.lineWidth = entity.genome.size * 0.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(entity.trail[0].x, entity.trail[0].y);
      for (let i = 1; i < entity.trail.length; i++) {
        ctx.lineTo(entity.trail[i].x, entity.trail[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.translate(entity.x, entity.y);

    // 2. Perception Sense Radius & Signal Sonar Pulse
    if (entity.activeSignal) {
      ctx.save();
      const sig = entity.activeSignal;
      const sigColor = sig.type === 'alarm' ? 'rgba(239, 68, 68, ' : sig.type === 'food_rich' ? 'rgba(16, 185, 129, ' : 'rgba(56, 189, 248, ';
      const alpha = Math.max(0.05, 0.75 * (sig.duration / 120));

      ctx.strokeStyle = sigColor + alpha + ')';
      ctx.fillStyle = sigColor + (alpha * 0.15) + ')';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);

      ctx.beginPath();
      ctx.arc(0, 0, sig.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Signal Icon at emitter center
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      const sigIcon = sig.type === 'alarm' ? '🚨' : sig.type === 'food_rich' ? '🍖' : '🎺';
      ctx.fillText(sigIcon, 0, -entity.genome.size * 1.5);
      ctx.restore();
    }

    if (senseRadius || isSelected) {
      ctx.save();
      ctx.strokeStyle = `hsla(${entity.genome.hue}, 70%, 50%, 0.25)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, entity.genome.senseRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Selection Target Ring / Crosshair
    if (isSelected) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#0284c7';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, entity.genome.size + 14, 0, Math.PI * 2);
      ctx.stroke();

      const tick = entity.genome.size + 18;
      ctx.beginPath();
      ctx.moveTo(-tick, 0); ctx.lineTo(-tick + 6, 0);
      ctx.moveTo(tick, 0); ctx.lineTo(tick - 6, 0);
      ctx.moveTo(0, -tick); ctx.lineTo(0, -tick + 6);
      ctx.moveTo(0, tick); ctx.lineTo(0, tick - 6);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Creature Body Color & Aging Desaturation
    const size = entity.genome.size;
    const ageFactor = entity.age / entity.genome.lifespan;

    // As organism ages beyond 60% lifespan, color fades towards grey/silver
    const sat = Math.max(15, 85 - Math.max(0, ageFactor - 0.5) * 140);
    const light = Math.min(75, 55 + Math.max(0, ageFactor - 0.5) * 35);
    const color = `hsl(${entity.genome.hue}, ${sat.toFixed(0)}%, ${light.toFixed(0)}%)`;
    const glowColor = `hsl(${entity.genome.hue}, 90%, 65%)`;

    // Combat flash or glow
    if (entity.state === 'attacking' || entity.state === 'defending') {
      ctx.shadowColor = '#f87171';
      ctx.shadowBlur = 16;
    } else if (entity.state === 'sharing') {
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 14;
    } else if (isSelected || entity.isLeader) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = isSelected ? 12 : 6;
    }

    ctx.rotate(entity.angle);

    const secondaryHue = entity.genome.secondaryHue ?? ((entity.genome.hue + 120) % 360);
    const secondaryColor = `hsl(${secondaryHue}, 85%, 60%)`;

    // 1. Wavy Tail
    if (entity.genome.tailLength && entity.genome.tailLength > 0) {
      ctx.save();
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = Math.max(1.5, size * 0.28);
      ctx.lineCap = 'round';
      ctx.beginPath();
      const tailSegs = entity.genome.tailLength;
      const wavePhase = (Date.now() * 0.006) + (entity.x * 0.01);
      let currX = -size * 1.3;
      let currY = 0;
      ctx.moveTo(currX, currY);
      for (let t = 1; t <= tailSegs; t++) {
        const segLen = size * 0.55;
        currX -= segLen;
        currY += Math.sin(wavePhase + t * 0.8) * (size * 0.4);
        ctx.lineTo(currX, currY);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 2. Lateral Fins / Wings
    if (entity.genome.finCount && entity.genome.finCount > 0) {
      ctx.save();
      ctx.fillStyle = secondaryColor;
      const finCount = entity.genome.finCount;
      for (let f = 0; f < finCount; f++) {
        const offsetX = -size * 0.2 + (f * size * 0.5);
        // Top Fin
        ctx.beginPath();
        ctx.moveTo(offsetX, -size * 0.8);
        ctx.lineTo(offsetX - size * 0.4, -size * (1.5 + f * 0.35));
        ctx.lineTo(offsetX + size * 0.3, -size * 0.8);
        ctx.closePath();
        ctx.fill();

        // Bottom Fin
        ctx.beginPath();
        ctx.moveTo(offsetX, size * 0.8);
        ctx.lineTo(offsetX - size * 0.4, size * (1.5 + f * 0.35));
        ctx.lineTo(offsetX + size * 0.3, size * 0.8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Defensive Radial Spikes
    if (entity.genome.spikeCount && entity.genome.spikeCount > 0) {
      ctx.save();
      ctx.fillStyle = entity.genome.diet === 'carnivore' ? '#f87171' : secondaryColor;
      const spikeCount = entity.genome.spikeCount;
      for (let s = 0; s < spikeCount; s++) {
        const ang = (Math.PI * 2 / spikeCount) * s;
        const spkX = Math.cos(ang) * (size * 1.1);
        const spkY = Math.sin(ang) * (size * 1.1);
        const tipX = Math.cos(ang) * (size * 1.6);
        const tipY = Math.sin(ang) * (size * 1.6);

        ctx.beginPath();
        ctx.moveTo(spkX - Math.sin(ang) * 3, spkY + Math.cos(ang) * 3);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(spkX + Math.sin(ang) * 3, spkY - Math.cos(ang) * 3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Render Anatomical Body Shape based on Genetic MorphType
    ctx.fillStyle = color;
    ctx.beginPath();

    if (entity.morphType === 'speedster') {
      // 🚀 SPEEDSTER: Sleek Elongated Arrowhead Jet
      ctx.moveTo(size * 2.4, 0); // Sharp nose
      ctx.lineTo(-size * 1.2, -size * 0.9); // Left wing tip
      ctx.lineTo(-size * 0.7, 0); // Inset tail
      ctx.lineTo(-size * 1.2, size * 0.9); // Right wing tip
      ctx.closePath();
      ctx.fill();

      // Jet Stream Exhaust Trail
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-size * 0.8, -size * 0.3);
      ctx.lineTo(-size * 2.2, -size * 0.1);
      ctx.moveTo(-size * 0.8, size * 0.3);
      ctx.lineTo(-size * 2.2, size * 0.1);
      ctx.stroke();

    } else if (entity.morphType === 'predator') {
      // ⚔️ PREDATOR: Serrated Spiky Hunter with Mandibles
      ctx.moveTo(size * 1.6, 0);
      // Top horn & spikes
      ctx.lineTo(size * 1.8, -size * 0.7); // Mandible tip
      ctx.lineTo(size * 0.8, -size * 0.5);
      ctx.lineTo(0, -size * 1.2); // Side Spike 1
      ctx.lineTo(-size * 0.6, -size * 0.6);
      ctx.lineTo(-size * 1.5, -size * 0.8); // Rear Spike
      ctx.lineTo(-size * 1.1, 0);
      // Bottom horn & spikes
      ctx.lineTo(-size * 1.5, size * 0.8);
      ctx.lineTo(-size * 0.6, size * 0.6);
      ctx.lineTo(0, size * 1.2);
      ctx.lineTo(size * 0.8, size * 0.5);
      ctx.lineTo(size * 1.8, size * 0.7);
      ctx.closePath();
      ctx.fill();

      // Mandible Jaw Lines
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(size * 0.8, 0);
      ctx.lineTo(size * 2.2, -size * 0.5);
      ctx.moveTo(size * 0.8, 0);
      ctx.lineTo(size * 2.2, size * 0.5);
      ctx.stroke();

    } else if (entity.morphType === 'behemoth') {
      // 🛡️ BEHEMOTH: Heavy Armored Hexagonal Tank Shield
      ctx.moveTo(size * 1.8, 0);
      ctx.lineTo(size * 1.0, -size * 1.3);
      ctx.lineTo(-size * 1.0, -size * 1.3);
      ctx.lineTo(-size * 1.6, 0);
      ctx.lineTo(-size * 1.0, size * 1.3);
      ctx.lineTo(size * 1.0, size * 1.3);
      ctx.closePath();
      ctx.fill();

      // Armor Plating Shell Rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.8, 0, Math.PI * 2);
      ctx.stroke();

    } else if (entity.morphType === 'scout') {
      // 📡 SCOUT: Slender Teardrop Core with Radiating Feelers
      ctx.moveTo(size * 1.5, 0);
      ctx.quadraticCurveTo(0, -size * 0.8, -size * 1.4, 0);
      ctx.quadraticCurveTo(0, size * 0.8, size * 1.5, 0);
      ctx.closePath();
      ctx.fill();

      // Long Antennae Feelers
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(size * 1.2, -size * 0.2);
      ctx.quadraticCurveTo(size * 2.2, -size * 0.8, size * 3.2, -size * 1.2);
      ctx.moveTo(size * 1.2, size * 0.2);
      ctx.quadraticCurveTo(size * 2.2, size * 0.8, size * 3.2, size * 1.2);
      ctx.stroke();

    } else {
      // 🍃 ORGANISM: Classic Organic Petal / Leaf Shape
      ctx.moveTo(size * 1.6, 0);
      ctx.quadraticCurveTo(0, -size * 1.1, -size * 1.2, -size * 0.4);
      ctx.lineTo(-size * 1.8, 0);
      ctx.quadraticCurveTo(0, size * 1.1, size * 1.6, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Body Genetic Patterns
    if (entity.genome.patternType === 'stripes') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-size * 0.4, -size * 0.6);
      ctx.lineTo(-size * 0.4, size * 0.6);
      ctx.moveTo(size * 0.1, -size * 0.7);
      ctx.lineTo(size * 0.1, size * 0.7);
      ctx.stroke();
    } else if (entity.genome.patternType === 'dots') {
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(-size * 0.3, -size * 0.3, 2, 0, Math.PI * 2);
      ctx.arc(-size * 0.3, size * 0.3, 2, 0, Math.PI * 2);
      ctx.arc(size * 0.2, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (entity.genome.patternType === 'glowing_core') {
      const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, size * 0.65);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.6, secondaryColor);
      coreGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    } else if (entity.genome.patternType === 'rings') {
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
      ctx.arc(0, 0, size * 0.75, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Combat Attack Slash Lines / Sparks
    if (entity.state === 'attacking') {
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(size * 1.5, -size * 0.8);
      ctx.lineTo(size * 2.2, size * 0.8);
      ctx.moveTo(size * 1.5, size * 0.8);
      ctx.lineTo(size * 2.2, -size * 0.8);
      ctx.stroke();
    }

    // Inner Luminous Core Lines (Wrinkles if aging, white if young)
    ctx.strokeStyle = ageFactor >= 0.75 ? '#94a3b8' : '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.8, 0);
    ctx.lineTo(size * 0.8, 0);
    ctx.stroke();

    // Antenna Sensory Whiskers
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size * 1.4, -size * 0.2);
    ctx.lineTo(size * 2.2, -size * 0.6);
    ctx.moveTo(size * 1.4, size * 0.2);
    ctx.lineTo(size * 2.2, size * 0.6);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = ageFactor >= 0.8 ? '#cbd5e1' : '#ffffff';
    ctx.beginPath();
    ctx.arc(size * 0.6, -size * 0.3, 2, 0, Math.PI * 2);
    ctx.arc(size * 0.6, size * 0.3, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // Un-rotate & Un-translate

    // 5. Overhead Status Bar & Badges
    ctx.save();
    ctx.translate(entity.x, entity.y - entity.genome.size - 18);

    // Overhead Badge Icon (Crown 👑, Combat ⚔️, Shield 🛡️, Hiding 🥷, Ambush 🗡️, Rally 📢, Achievements 🏅, Injury 🩹/🩸, Aging ⌛, Sharing ⚡, Sleeping zzz, Mating ❤️, Diet 🌱/🥩)
    let badgeIcon = entity.genome.diet === 'herbivore' ? '🌱' : '🥩';
    if (entity.isLeader) badgeIcon = '👑' + badgeIcon;
    if (entity.isHiding) badgeIcon += '🥷';
    if (entity.isAmbushing) badgeIcon += '🗡️';
    if (entity.state === 'rallying') badgeIcon += '📢';
    if (entity.achievements && entity.achievements.length > 0) {
      badgeIcon += entity.achievements.map(a => a.icon).join('');
    }
    if (entity.injury === 'limp') badgeIcon += '🩹';
    else if (entity.injury === 'blind') badgeIcon += '👁️‍🗨️';
    else if (entity.injury === 'bleeding') badgeIcon += '🩸';

    if (entity.state === 'attacking') badgeIcon += '⚔️';
    else if (entity.state === 'defending') badgeIcon += '🛡️';
    else if (entity.state === 'sharing') badgeIcon += '⚡';
    else if (ageFactor >= 0.75) badgeIcon += '⌛';

    if (badgeIcon) {
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(badgeIcon, 0, -8);
    }

    // State Text Badges for Sleeping & Mating
    if (entity.state === 'sleeping') {
      ctx.fillStyle = '#60a5fa';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('zzz', 12, -8);
    } else if (entity.state === 'mating') {
      ctx.fillStyle = '#f43f5e';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❤️', 12, -8);
    }

    // Health & Energy Progress Bars
    const barW = 24;
    const barH = 3;

    // Energy Bar (Top - Blue)
    const energyRatio = Math.max(0, entity.energy / entity.maxEnergy);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(-barW / 2, 0, barW, barH);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-barW / 2, 0, barW * energyRatio, barH);

    // Health Bar (Bottom - Green/Red)
    const healthRatio = Math.max(0, entity.health / 100);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(-barW / 2, barH + 1, barW, barH);
    ctx.fillStyle = healthRatio > 0.4 ? '#4ade80' : '#f87171';
    ctx.fillRect(-barW / 2, barH + 1, barW * healthRatio, barH);

    ctx.restore();
  };

  // Mouse Interaction Logic (Pan, Zoom, Select, Spawn)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) { // Left click
      isDraggingRef.current = true;
      mouseDownPosRef.current = { x: e.clientX, y: e.clientY };
      dragStartRef.current = { x: e.clientX - panRef.current.x, y: e.clientY - panRef.current.y };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingRef.current) {
      const newPan = {
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y
      };
      setPan(newPan);
      panRef.current = newPan;
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    isDraggingRef.current = false;

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Only process click if mouse didn't drag significantly
    const distDragged = Math.hypot(e.clientX - mouseDownPosRef.current.x, e.clientY - mouseDownPosRef.current.y);
    if (distDragged < 6) {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      processClickAt(clickX, clickY);
    }
  };

  // Helper: Handle Interaction Click/Tap at Canvas Coordinates
  const processClickAt = (canvasX: number, canvasY: number) => {
    const worldX = (canvasX - panRef.current.x) / zoomRef.current;
    const worldY = (canvasY - panRef.current.y) / zoomRef.current;

    if (activeTool === 'select') {
      let clickedEntity: Entity | null = null;
      let minDistance = 35;

      for (const ent of world.entities) {
        const dx = ent.x - worldX;
        const dy = ent.y - worldY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < ent.genome.size + 15 && dist < minDistance) {
          minDistance = dist;
          clickedEntity = ent;
        }
      }

      if (clickedEntity) {
        onSelectEntity(clickedEntity.id);
      } else {
        onSelectEntity(null);
      }
    } else if (activeTool === 'spawn_entity') {
      world.entities.push(new Entity(worldX, worldY));
    } else if (activeTool === 'spawn_plant') {
      world.spawnFood('plant', worldX, worldY);
    } else if (activeTool === 'spawn_meat') {
      world.spawnFood('spore', worldX, worldY);
    } else if (activeTool === 'hazard') {
      world.config.hazardZones.push({ x: worldX, y: worldY, radius: 70 });
    }
  };

  // Touch Event Handlers (Mobile Panning & Pinch Zooming)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
      touchMovedRef.current = false;
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      touchPinchDistRef.current = dist;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - lastTouchRef.current.x;
      const dy = touch.clientY - lastTouchRef.current.y;

      const totalDist = Math.hypot(touch.clientX - touchStartRef.current.x, touch.clientY - touchStartRef.current.y);
      if (totalDist > 8) {
        touchMovedRef.current = true;
      }

      setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
    } else if (e.touches.length === 2 && touchPinchDistRef.current !== null) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const scale = currentDist / touchPinchDistRef.current;

      const canvas = canvasRef.current;
      if (canvas && scale > 0) {
        const rect = canvas.getBoundingClientRect();
        const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        const midY = (t1.clientY + t2.clientY) / 2 - rect.top;

        setZoom(prevZoom => {
          const newZoom = Math.min(5.0, Math.max(0.10, prevZoom * scale));
          setPan(prevPan => ({
            x: midX - (midX - prevPan.x) * (newZoom / prevZoom),
            y: midY - (midY - prevPan.y) * (newZoom / prevZoom)
          }));
          return newZoom;
        });
      }

      touchPinchDistRef.current = currentDist;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length === 0) {
      if (!touchMovedRef.current) {
        const canvas = canvasRef.current;
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          const clickX = touchStartRef.current.x - rect.left;
          const clickY = touchStartRef.current.y - rect.top;
          processClickAt(clickX, clickY);
        }
      }
      touchPinchDistRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
    const currentZoom = zoomRef.current;
    const newZoom = Math.min(5.0, Math.max(0.10, currentZoom * zoomFactor));

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const currentPan = panRef.current;
      const newPan = {
        x: mouseX - (mouseX - currentPan.x) * (newZoom / currentZoom),
        y: mouseY - (mouseY - currentPan.y) * (newZoom / currentZoom)
      };
      setPan(newPan);
      panRef.current = newPan;
    }

    setZoom(newZoom);
    zoomRef.current = newZoom;
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const worldX = (mouseX - panRef.current.x) / zoomRef.current;
    const worldY = (mouseY - panRef.current.y) / zoomRef.current;

    const targetZoom = Math.min(5.0, Math.max(1.8, zoomRef.current * 2.0));
    setZoom(targetZoom);
    setPan({
      x: canvas.width / 2 - worldX * targetZoom,
      y: canvas.height / 2 - worldY * targetZoom
    });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        className="w-full h-full cursor-grab active:cursor-grabbing block touch-none"
      />

      {/* Floating Canvas Zoom & Viewport Controller Bar */}
      <div className="absolute bottom-4 right-4 bg-slate-900/90 backdrop-blur-md border border-slate-800/90 text-slate-200 text-xs p-2 rounded-xl flex items-center gap-2.5 shadow-2xl dir-rtl z-10">
        {/* Zoom Out Button */}
        <button
          onClick={() => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const newZoom = Math.max(0.10, zoom * 0.75);
            setPan(prevPan => ({
              x: canvas.width / 2 - (canvas.width / 2 - prevPan.x) * (newZoom / zoom),
              y: canvas.height / 2 - (canvas.height / 2 - prevPan.y) * (newZoom / zoom)
            }));
            setZoom(newZoom);
          }}
          className="w-7 h-7 flex items-center justify-center bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-lg font-bold text-sm cursor-pointer transition-colors shadow-inner"
          title="تصغير الشاشة (-)"
        >
          ➖
        </button>

        {/* Zoom Level Slider */}
        <div className="flex items-center gap-2 px-1">
          <input
            type="range"
            min="0.10"
            max="5.0"
            step="0.05"
            value={zoom}
            onChange={(e) => {
              const newZoom = parseFloat(e.target.value);
              const canvas = canvasRef.current;
              if (canvas) {
                setPan(prevPan => ({
                  x: canvas.width / 2 - (canvas.width / 2 - prevPan.x) * (newZoom / zoom),
                  y: canvas.height / 2 - (canvas.height / 2 - prevPan.y) * (newZoom / zoom)
                }));
              }
              setZoom(newZoom);
            }}
            className="w-20 accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
          <span className="font-mono font-semibold text-cyan-400 w-11 text-center">
            {(zoom * 100).toFixed(0)}%
          </span>
        </div>

        {/* Zoom In Button */}
        <button
          onClick={() => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const newZoom = Math.min(5.0, zoom * 1.35);
            setPan(prevPan => ({
              x: canvas.width / 2 - (canvas.width / 2 - prevPan.x) * (newZoom / zoom),
              y: canvas.height / 2 - (canvas.height / 2 - prevPan.y) * (newZoom / zoom)
            }));
            setZoom(newZoom);
          }}
          className="w-7 h-7 flex items-center justify-center bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-lg font-bold text-sm cursor-pointer transition-colors shadow-inner"
          title="تكبير الشاشة (+)"
        >
          ➕
        </button>

        <div className="h-5 w-px bg-slate-700/60 mx-0.5" />

        {/* Fit World / Center Camera */}
        <button
          onClick={() => {
            const canvas = canvasRef.current;
            if (canvas) centerCamera(canvas.width, canvas.height);
          }}
          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-lg font-medium cursor-pointer transition-colors flex items-center gap-1"
          title="رؤية العالم كاملاً"
        >
          🗺️ الخريطة
        </button>

        {/* Target Entity Zoom Focus if Selected */}
        {selectedEntityId && (
          <button
            onClick={() => {
              const canvas = canvasRef.current;
              const targetEntity = world.entities.find(e => e.id === selectedEntityId);
              if (canvas && targetEntity) {
                const targetZoom = Math.max(2.2, zoom);
                setZoom(targetZoom);
                setPan({
                  x: canvas.width / 2 - targetEntity.x * targetZoom,
                  y: canvas.height / 2 - targetEntity.y * targetZoom
                });
              }
            }}
            className="px-2.5 py-1 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-300 rounded-lg font-medium cursor-pointer transition-colors flex items-center gap-1 animate-pulse"
            title="تقريب عدسة الكاميرا نحو الكائن المبتكر"
          >
            🎯 التركيز على الكائن
          </button>
        )}

        <div className="h-5 w-px bg-slate-700/60 mx-0.5" />

        {/* Stats Pill */}
        <div className="hidden sm:flex items-center gap-2 text-slate-400 px-1">
          <span>🦠 {world.entities.length}</span>
          <span>•</span>
          <span>🌿 {world.foods.length}</span>
        </div>
      </div>
    </div>
  );
};
