import React, { useEffect, useRef, useState, useCallback } from 'react';

import { CanvasWorld } from './components/CanvasWorld';
import { Dashboard } from './components/Dashboard';
import { BrainScanner } from './components/BrainScanner';
import { GeneInspector } from './components/GeneInspector';
import { EvolutionaryTree } from './components/EvolutionaryTree';
import { Header } from './components/Header';
import { GuideModal } from './components/GuideModal';
import { ArenaModal } from './components/ArenaModal';
import { GeneLabModal } from './components/GeneLabModal';

import { World } from './simulation/World';
import { ambientAudio } from './simulation/AmbientAudio';
import { ToolType, WorldConfig, WorldStats, DisasterType } from './types';

export default function App() {
  // World Simulation Engine Instance
  const worldRef = useRef<World>(new World());
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [stats, setStats] = useState<WorldStats>(() => worldRef.current.getStats());
  const [config, setConfig] = useState<WorldConfig>(() => worldRef.current.config);

  // Audio State
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(() => ambientAudio.getIsMuted());

  // Interaction & UI state
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [cameraFollow, setCameraFollow] = useState<boolean>(false);
  const [fogOfWar, setFogOfWar] = useState<boolean>(false);
  const [showSenseRadius, setShowSenseRadius] = useState<boolean>(true);
  const [isBrainScannerOpen, setIsBrainScannerOpen] = useState<boolean>(false);
  const [isPhyloTreeOpen, setIsPhyloTreeOpen] = useState<boolean>(false);
  const [isArenaOpen, setIsArenaOpen] = useState<boolean>(false);
  const [isGeneLabOpen, setIsGeneLabOpen] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  // Toggle Audio Soundscape
  const handleToggleAudio = useCallback(() => {
    const muted = ambientAudio.toggleMute();
    setIsAudioMuted(muted);
  }, []);

  // Trigger Disaster helper
  const handleTriggerDisaster = useCallback((type?: DisasterType) => {
    worldRef.current.triggerDisaster(type);
    setStats(worldRef.current.getStats());
  }, []);

  // Main Simulation Loop
  useEffect(() => {
    let animationFrameId: number;
    let frameCounter = 0;

    const loop = () => {
      if (isRunning) {
        const speed = worldRef.current.config.gameSpeed;
        for (let s = 0; s < speed; s++) {
          worldRef.current.tick();
        }
        frameCounter++;

        // Update ambient audio dynamic soundscape
        ambientAudio.updateState(
          worldRef.current.entities.length,
          worldRef.current.entities.filter(e => e.genome.diet === 'carnivore').length,
          worldRef.current.getDayNightCycle()?.isNight || false,
          worldRef.current.activeDisaster !== null
        );

        // Throttle UI stats updates to 4 times per second (every 15 frames) to avoid React re-render lag
        if (frameCounter % 15 === 0) {
          setStats(worldRef.current.getStats());
        }
      }
      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => cancelAnimationFrame(animationFrameId);
  }, [isRunning]);

  // Update Config Helper
  const handleUpdateConfig = useCallback((newConfig: Partial<WorldConfig>) => {
    worldRef.current.config = { ...worldRef.current.config, ...newConfig };
    setConfig({ ...worldRef.current.config });
  }, []);

  // Step Single Frame
  const handleStepFrame = useCallback(() => {
    worldRef.current.tick();
    setStats(worldRef.current.getStats());
  }, []);

  // Reset World
  const handleResetWorld = useCallback(() => {
    worldRef.current.init();
    setSelectedEntityId(null);
    setStats(worldRef.current.getStats());
  }, []);

  // Select Entity Callback
  const handleSelectEntity = useCallback((id: string | null) => {
    setSelectedEntityId(id);
    if (id) {
      // Auto open BrainScanner when selecting
      setIsBrainScannerOpen(true);
    }
  }, []);

  // Boost Selected Entity Energy
  const handleBoostEnergy = useCallback((id: string) => {
    const ent = worldRef.current.entities.find(e => e.id === id);
    if (ent) {
      ent.energy = Math.min(ent.maxEnergy, ent.energy + 50);
      ent.health = Math.min(100, ent.health + 20);
      setStats(worldRef.current.getStats());
    }
  }, []);

  // Clone Selected Entity with Mutation
  const handleCloneEntity = useCallback((id: string) => {
    const ent = worldRef.current.entities.find(e => e.id === id);
    if (ent) {
      const child = ent.reproduce(1.5);
      worldRef.current.entities.push(child);
      setSelectedEntityId(child.id);
      setStats(worldRef.current.getStats());
    }
  }, []);

  // Get Selected Entity Data for components
  const selectedEntityObj = selectedEntityId
    ? worldRef.current.entities.find(e => e.id === selectedEntityId)
    : null;

  const selectedEntityData = selectedEntityObj ? selectedEntityObj.toData() : null;

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950 flex flex-col font-sans select-none text-slate-100 dir-rtl">
      {/* App Header */}
      <Header
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenGeneLab={() => setIsGeneLabOpen(true)}
        onToggleAudio={handleToggleAudio}
        isAudioMuted={isAudioMuted}
        population={stats.population}
        generation={stats.generation}
      />

      {/* Main World Canvas Stage */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <CanvasWorld
          world={worldRef.current}
          selectedEntityId={selectedEntityId}
          onSelectEntity={handleSelectEntity}
          activeTool={activeTool}
          cameraFollow={cameraFollow}
          fogOfWar={fogOfWar}
          showSenseRadius={showSenseRadius}
          showNeuralLines={true}
        />

        {/* Floating Overlays */}
        {/* Left Side: Gene Inspector */}
        {selectedEntityData && (
          <div className="absolute top-4 left-4 z-20 max-w-sm w-full">
            <GeneInspector
              entity={selectedEntityData}
              cameraFollow={cameraFollow}
              onToggleCameraFollow={() => setCameraFollow(prev => !prev)}
              onBoostEnergy={handleBoostEnergy}
              onCloneEntity={handleCloneEntity}
              onDeselect={() => setSelectedEntityId(null)}
            />
          </div>
        )}

        {/* Brain Scanner Overlay Panel */}
        {isBrainScannerOpen && (
          <div className="absolute top-4 right-4 z-20 max-w-xl w-full">
            <BrainScanner
              entity={selectedEntityData}
              onClose={() => setIsBrainScannerOpen(false)}
            />
          </div>
        )}

        {/* Bottom Floating Control Dashboard */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-full max-w-4xl px-4">
          <Dashboard
            stats={stats}
            config={config}
            onUpdateConfig={handleUpdateConfig}
            isRunning={isRunning}
            onTogglePlay={() => setIsRunning(prev => !prev)}
            onStepFrame={handleStepFrame}
            onResetWorld={handleResetWorld}
            activeTool={activeTool}
            onChangeTool={setActiveTool}
            fogOfWar={fogOfWar}
            onToggleFogOfWar={() => setFogOfWar(prev => !prev)}
            showSenseRadius={showSenseRadius}
            onToggleSenseRadius={() => setShowSenseRadius(prev => !prev)}
            onOpenBrainScanner={() => setIsBrainScannerOpen(prev => !prev)}
            onOpenPhyloTree={() => setIsPhyloTreeOpen(true)}
            onOpenArena={() => setIsArenaOpen(true)}
            onTriggerDisaster={handleTriggerDisaster}
          />
        </div>
      </div>

      {/* Deep Neuro-Evolution Arena Modal */}
      {isArenaOpen && (
        <ArenaModal
          entities={worldRef.current.entities}
          onClose={() => setIsArenaOpen(false)}
        />
      )}

      {/* Phylogenetic Tree Modal */}
      {isPhyloTreeOpen && (
        <EvolutionaryTree
          nodes={stats.phyloNodes || []}
          logs={stats.logs || []}
          onClose={() => setIsPhyloTreeOpen(false)}
          onSelectEntity={(id) => {
            setSelectedEntityId(id);
            setCameraFollow(true);
            setIsPhyloTreeOpen(false);
          }}
        />
      )}

      {/* Genetic Engineering Lab Modal */}
      {isGeneLabOpen && (
        <GeneLabModal
          world={worldRef.current}
          onClose={() => setIsGeneLabOpen(false)}
          onRefreshStats={() => setStats(worldRef.current.getStats())}
        />
      )}

      {/* Guide Modal */}
      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
