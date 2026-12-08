import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  Heart,
  Crown,
  Images,
  ArrowRight,
  Eye,
} from 'lucide-react';
import MemoryWorldScene from './MemoryWorldScene';
import FinalSurpriseModal from './FinalSurpriseModal';
import { universeConfig } from './universeConfig';
import { soundEngine } from './soundEngine';
import { createLuxuryPlaceholderDataUrl } from './photoStorage';

export default function MemoryWorldPage({
  mode, // 'gallery' | 'final'
  onEnterFinalRoom,
  onReturnToGallery,
  onReplayAll,
  onOpenCustomizer,
  memories,
  finalMemory,
  boyfriendName,
  yourName,
}) {
  const [focusedIndex, setFocusedIndex] = useState(null);
  const [visitedIndices, setVisitedIndices] = useState([]);
  const [proposalReady, setProposalReady] = useState(false);
  const [showFinalSurprise, setShowFinalSurprise] = useState(false);
  const [romanticBurstKey, setRomanticBurstKey] = useState(0);

  const activeMemory = focusedIndex !== null ? memories[focusedIndex] : null;

  const activePreviewUrl = useMemo(() => {
    if (!activeMemory) return null;
    return (
      activeMemory.imageUrl ||
      createLuxuryPlaceholderDataUrl({
        title: activeMemory.title,
        dateLabel: activeMemory.dateLabel || `Chapter ${focusedIndex + 1}`,
        accent: activeMemory.accent || 'emerald',
        isCenterpiece: false,
      })
    );
  }, [activeMemory, focusedIndex]);

  const handleSelectMemory = (idx) => {
    soundEngine.playPhotoFocus();
    setFocusedIndex(idx);
    setRomanticBurstKey((k) => k + 1);
    setVisitedIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const handleStepMemory = (delta) => {
    if (focusedIndex === null) {
      handleSelectMemory(0);
      return;
    }
    const next = (focusedIndex + delta + memories.length) % memories.length;
    handleSelectMemory(next);
  };

  const handleGoToFinal = () => {
    setFocusedIndex(null);
    setProposalReady(false);
    soundEngine.playMagicTransition();
    onEnterFinalRoom();
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden">
      {/* Live Interactive 3D Memory Museum & Proposal Scene */}
      <MemoryWorldScene
        key={memories.length}
        memories={memories}
        finalMemory={finalMemory}
        mode={mode}
        focusedMemoryIndex={focusedIndex}
        onSelectMemory={handleSelectMemory}
        onSelectCenterpiece={handleGoToFinal}
        onProposalReady={() => setProposalReady(true)}
      />

      {/* GALLERY MODE UI OVERLAYS */}
      {mode === 'gallery' && (
        <>
          {/* Top-center Welcome Banner */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="pointer-events-none fixed top-16 sm:top-20 left-0 right-0 z-20 flex flex-col items-center px-4 text-center"
          >
            <div className="glass-pill rounded-full px-5 py-2 inline-flex items-center gap-2 text-xs sm:text-sm text-amber-100/95">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              <span>Welcome to Our Memory World — Click any glowing frame or choose a chapter below</span>
            </div>
          </motion.div>

          {/* Focused Photograph Zoom Card + Romantic Animation */}
          <AnimatePresence>
            {activeMemory && (
              <motion.div
                key={focusedIndex}
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 18, scale: 0.95 }}
                transition={{ duration: 0.45 }}
                className="fixed inset-x-4 bottom-24 sm:bottom-28 z-30 mx-auto max-w-xl"
              >
                <div className="glass-luxury relative rounded-3xl p-4 sm:p-6">
                  {/* Small romantic heart animation on photo focus */}
                  <div key={romanticBurstKey} className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 flex gap-2">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8, scale: 0.4 }}
                        animate={{ opacity: [0, 1, 0], y: -26 - i * 8, scale: [0.5, 1.15, 0.8] }}
                        transition={{ duration: 1.5, delay: i * 0.14 }}
                      >
                        <Heart className="h-4 w-4 text-amber-200 fill-emerald-400" />
                      </motion.div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setFocusedIndex(null)}
                    aria-label="Close photograph zoom"
                    className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20 hover:text-white transition cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
                    <div className="relative h-36 w-28 sm:h-40 sm:w-32 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-300/50 shadow-[0_0_24px_rgba(16,185,129,0.3)]">
                      <img
                        src={activePreviewUrl}
                        alt={activeMemory.title}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2 pr-4">
                      <span className="text-[11px] uppercase tracking-[0.22em] text-emerald-300 font-semibold">
                        {activeMemory.dateLabel || `Chapter ${focusedIndex + 1}`}
                      </span>
                      <h3 className="font-luxury text-2xl sm:text-3xl font-semibold text-amber-100">
                        {activeMemory.title}
                      </h3>
                      <p className="text-sm text-slate-200/90 leading-relaxed font-light">
                        {activeMemory.caption}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <button
                          type="button"
                          onClick={() => handleStepMemory(-1)}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs glass-pill text-emerald-100 hover:border-emerald-300/60 cursor-pointer"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>Prev</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepMemory(1)}
                          className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium bg-gradient-to-r from-emerald-500 to-violet-600 text-white shadow-[0_0_16px_rgba(16,185,129,0.4)] hover:brightness-110 cursor-pointer"
                        >
                          <span>Next Memory</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Gallery Navigation Dock */}
          <div className="fixed bottom-4 left-0 right-0 z-30 px-4">
            <div className="mx-auto max-w-4xl glass-pill rounded-2xl sm:rounded-full px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0">
                {memories.map((mem, idx) => {
                  const active = focusedIndex === idx;
                  const visited = visitedIndices.includes(idx);
                  return (
                    <button
                      key={mem.id || idx}
                      type="button"
                      onClick={() => handleSelectMemory(idx)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? 'bg-gradient-to-r from-emerald-400 to-amber-300 text-slate-950 shadow-[0_0_15px_rgba(52,211,153,0.5)]'
                          : visited
                            ? 'bg-emerald-950/70 text-emerald-200 border border-emerald-400/35'
                            : 'bg-white/5 text-slate-200/80 hover:bg-white/10'
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      <span>{mem.dateLabel || `Memory ${idx + 1}`}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onOpenCustomizer}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-amber-200 border border-amber-300/30 hover:bg-amber-300/10 cursor-pointer"
                >
                  <Images className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Upload Photos</span>
                </button>

                <button
                  type="button"
                  onClick={handleGoToFinal}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-gradient-to-r from-amber-200 via-emerald-300 to-violet-300 shadow-[0_0_24px_rgba(245,208,97,0.45)] hover:scale-[1.03] transition-all cursor-pointer"
                >
                  <Crown className="h-4 w-4" />
                  <span>Our Biggest Memory</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* FINAL ROOM (OUR BIGGEST MEMORY) UI OVERLAY */}
      {mode === 'final' && (
        <>
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-none fixed top-16 sm:top-20 left-0 right-0 z-20 flex flex-col items-center px-4 text-center"
          >
            <div className="glass-pill rounded-full px-5 py-2 inline-flex items-center gap-2 text-xs sm:text-sm text-amber-200">
              <Heart className="h-3.5 w-3.5 text-emerald-300 fill-emerald-300 animate-pulse" />
              <span>Our Biggest Memory — Watch them walk together…</span>
            </div>
          </motion.div>

          {/* Emotional Quotes & Final Surprise Button appear once the kneeling proposal sequence settles */}
          <div className="pointer-events-none fixed inset-x-4 bottom-6 sm:bottom-10 z-30 flex flex-col items-center">
            <AnimatePresence>
              {proposalReady && (
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.0, ease: 'easeOut' }}
                  className="pointer-events-auto glass-luxury max-w-2xl w-full rounded-3xl p-6 sm:p-8 text-center space-y-4"
                >
                  <p className="font-luxury text-xl sm:text-2xl md:text-3xl text-amber-100 leading-snug">
                    “{finalMemory.quoteOne || universeConfig.finalMemory.quoteOne}”
                  </p>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.75, duration: 0.9 }}
                    className="font-luxury italic text-lg sm:text-xl text-emerald-200/95"
                  >
                    “{finalMemory.quoteTwo || universeConfig.finalMemory.quoteTwo}”
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.25, duration: 0.6 }}
                    className="pt-3 flex flex-wrap items-center justify-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setShowFinalSurprise(true)}
                      className="inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-slate-950 bg-gradient-to-r from-emerald-300 via-amber-200 to-violet-300 shadow-[0_0_32px_rgba(245,208,97,0.55)] hover:scale-105 transition-all cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{universeConfig.finalMemory.buttonText}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onReturnToGallery}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-xs text-emerald-100/80 border border-white/15 hover:bg-white/10 transition cursor-pointer"
                    >
                      <span>Back to Gallery</span>
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* Final Surprise Message Modal */}
      <AnimatePresence>
        {showFinalSurprise && (
          <FinalSurpriseModal
            boyfriendName={boyfriendName}
            yourName={yourName}
            finalPhotoUrl={finalMemory.imageUrl}
            onReturnToGallery={() => {
              setShowFinalSurprise(false);
              onReturnToGallery();
            }}
            onReplayExperience={() => {
              setShowFinalSurprise(false);
              onReplayAll();
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

