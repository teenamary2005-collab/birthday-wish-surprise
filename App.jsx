import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import AmbientOverlay from './AmbientOverlay';
import HeartGamePage from './HeartGamePage';
import BirthdaySurprisePage from './BirthdaySurprisePage';
import MemoryWorldPage from './MemoryWorldPage';
import PhotoManagerModal from './PhotoManagerModal';
import { universeConfig } from './universeConfig';
import { soundEngine } from './soundEngine';
import {
  loadUniverseState,
  saveUniverseState,
  resetUniverseState,
} from './photoStorage';

export default function App() {
  const [stage, setStage] = useState('heart-game'); // 'heart-game' | 'birthday' | 'memories' | 'final'
  const [unlockedStages, setUnlockedStages] = useState(['heart-game']);
  const [isMuted, setIsMuted] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const [universeState, setUniverseState] = useState({
    boyfriendName: universeConfig.boyfriendName,
    yourName: universeConfig.yourName,
    memories: universeConfig.memories,
    finalMemory: universeConfig.finalMemory,
  });

  useEffect(() => {
    soundEngine.setCustomMusicUrl(universeConfig.backgroundMusicUrl);
    loadUniverseState().then((loaded) => {
      setUniverseState(loaded);
    });
  }, []);

  const unlockAndGo = (nextStage) => {
    setUnlockedStages((prev) => (prev.includes(nextStage) ? prev : [...prev, nextStage]));
    setStage(nextStage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleSaveState = async (newState) => {
    setUniverseState(newState);
    await saveUniverseState(newState);
  };

  const handleResetState = async () => {
    const fresh = await resetUniverseState();
    setUniverseState(fresh);
    return fresh;
  };

  const handleReplayAll = () => {
    soundEngine.playMagicTransition();
    setStage('heart-game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen w-full bg-[#05040a] text-white overflow-x-hidden">
      <AmbientOverlay
        currentStage={stage}
        unlockedStages={unlockedStages}
        onNavigate={(target) => {
          soundEngine.playMagicTransition();
          setStage(target);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenCustomizer={() => setShowCustomizer(true)}
      />

      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {stage === 'heart-game' && (
            <motion.div
              key="heart-game"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.65 }}
            >
              <HeartGamePage onComplete={() => unlockAndGo('birthday')} />
            </motion.div>
          )}

          {stage === 'birthday' && (
            <motion.div
              key="birthday"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.7 }}
            >
              <BirthdaySurprisePage
                boyfriendName={universeState.boyfriendName}
                onUnlockMemories={() => unlockAndGo('memories')}
              />
            </motion.div>
          )}

          {(stage === 'memories' || stage === 'final') && (
            <motion.div
              key="memory-world"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <MemoryWorldPage
                mode={stage === 'final' ? 'final' : 'gallery'}
                onEnterFinalRoom={() => unlockAndGo('final')}
                onReturnToGallery={() => unlockAndGo('memories')}
                onReplayAll={handleReplayAll}
                onOpenCustomizer={() => setShowCustomizer(true)}
                memories={universeState.memories}
                finalMemory={universeState.finalMemory}
                boyfriendName={universeState.boyfriendName}
                yourName={universeState.yourName}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {showCustomizer && (
          <PhotoManagerModal
            state={universeState}
            onSaveState={handleSaveState}
            onResetState={handleResetState}
            onClose={() => setShowCustomizer(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

