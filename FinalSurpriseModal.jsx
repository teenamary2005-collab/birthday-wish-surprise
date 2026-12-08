import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, RotateCcw, Images } from 'lucide-react';
import { universeConfig } from './universeConfig';
import { soundEngine } from './soundEngine';

export default function FinalSurpriseModal({ boyfriendName, yourName, finalPhotoUrl, onReplayExperience, onReturnToGallery }) {
  useEffect(() => {
    soundEngine.playCelebration();
    const colors = ['#10b981', '#a855f7', '#fde68a', '#fbbf24', '#34d399'];
    confetti({ particleCount: 110, spread: 100, origin: { y: 0.5 }, colors });
    const t = window.setTimeout(() => {
      confetti({ particleCount: 70, angle: 60, spread: 70, origin: { x: 0.15, y: 0.6 }, colors });
      confetti({ particleCount: 70, angle: 120, spread: 70, origin: { x: 0.85, y: 0.6 }, colors });
    }, 380);
    return () => clearTimeout(t);
  }, []);

  const fallingPetals = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: `${(i * 17) % 96}%`,
        delay: (i % 7) * 0.6,
        duration: 7 + (i % 5) * 1.4,
        color: i % 3 === 0 ? '#f43f5e' : i % 2 === 0 ? '#c084fc' : '#34d399',
      })),
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl overflow-y-auto"
    >
      {/* Floating Magical Petals */}
      {fallingPetals.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: '105vh', opacity: [0, 0.85, 0.85, 0], rotate: [0, 180, 360] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          style={{ left: p.left, backgroundColor: p.color }}
          className="pointer-events-none fixed top-0 h-3 w-2 rounded-full blur-[0.3px]"
        />
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
        className="glass-luxury relative max-w-2xl w-full rounded-3xl p-6 sm:p-10 text-center space-y-6 my-auto"
      >
        <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] sm:text-xs uppercase tracking-[0.26em] text-amber-200 border border-amber-300/30 bg-amber-400/10">
          <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
          <span>{universeConfig.finalSurprise.eyebrow}</span>
        </div>

        <h2 className="font-luxury text-3xl sm:text-5xl font-semibold text-gold-shimmer">
          {universeConfig.finalSurprise.title}, {boyfriendName}
        </h2>

        {finalPhotoUrl && (
          <div className="mx-auto max-w-xs overflow-hidden rounded-2xl border-2 border-amber-300/45 shadow-[0_0_35px_rgba(16,185,129,0.35)]">
            <img
              src={finalPhotoUrl}
              alt="Our favorite memory"
              className="w-full h-48 object-cover"
            />
          </div>
        )}

        <div className="space-y-4 text-slate-100/90 text-sm sm:text-base leading-relaxed font-light max-w-xl mx-auto">
          {universeConfig.finalSurprise.message.map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
        </div>

        <div className="pt-2 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-emerald-300">
            <Heart className="h-5 w-5 fill-emerald-400 text-emerald-300 animate-pulse" />
          </div>
          <p className="font-script text-3xl sm:text-4xl text-amber-200">{yourName}</p>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReturnToGallery}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium text-emerald-100 border border-emerald-400/35 bg-emerald-950/50 hover:bg-emerald-900/60 transition-all cursor-pointer"
          >
            <Images className="h-4 w-4" />
            <span>Revisit Memory World</span>
          </button>

          <button
            type="button"
            onClick={onReplayExperience}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium text-slate-950 bg-gradient-to-r from-emerald-300 via-amber-200 to-violet-300 hover:brightness-110 transition-all cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay From Beginning</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

