import React from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Images, Sparkles } from 'lucide-react';

export function ButterflySvg({ color = '#34d399', accent = '#fde68a', size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className="drop-shadow-[0_0_8px_rgba(245,208,97,0.45)]"
    >
      <g className="wing-left">
        <path
          d="M31 31C23 14 7 10 6 22C5 31 19 35 31 33Z"
          fill={color}
          fillOpacity="0.82"
          stroke={accent}
          strokeWidth="1.2"
        />
        <path
          d="M31 34C21 36 11 45 16 52C21 57 29 47 31 36Z"
          fill={color}
          fillOpacity="0.68"
          stroke={accent}
          strokeWidth="1"
        />
      </g>
      <g className="wing-right">
        <path
          d="M33 31C41 14 57 10 58 22C59 31 45 35 33 33Z"
          fill={color}
          fillOpacity="0.82"
          stroke={accent}
          strokeWidth="1.2"
        />
        <path
          d="M33 34C43 36 53 45 48 52C43 57 35 47 33 36Z"
          fill={color}
          fillOpacity="0.68"
          stroke={accent}
          strokeWidth="1"
        />
      </g>
      <ellipse cx="32" cy="34" rx="2.2" ry="11" fill="#fde68a" />
      <path d="M31 24C28 19 26 17 24 17" stroke="#fde68a" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M33 24C36 19 38 17 40 17" stroke="#fde68a" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

const STAGES = [
  { id: 'heart-game', label: 'Heart Gate' },
  { id: 'birthday', label: 'Celebration' },
  { id: 'memories', label: 'Memory World' },
  { id: 'final', label: 'Our Biggest Memory' },
];

export default function AmbientOverlay({
  currentStage,
  unlockedStages,
  onNavigate,
  isMuted,
  onToggleMute,
  onOpenCustomizer,
}) {
  return (
    <>
      {/* Dreamy background nebula & subtle stars (behind 2D pages, subtle on 3D pages) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full opacity-35 blur-[130px]"
          style={{ background: 'radial-gradient(circle, #059669 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-1/3 -right-40 h-[560px] w-[560px] rounded-full opacity-35 blur-[140px]"
          style={{ background: 'radial-gradient(circle, #7e22ce 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-44 left-1/3 h-[480px] w-[480px] rounded-full opacity-25 blur-[130px]"
          style={{ background: 'radial-gradient(circle, #d97706 0%, transparent 70%)' }}
        />
      </div>

      {/* Persistent Luxury Top Bar */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-40 flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-full px-3.5 py-1.5 glass-pill">
          <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
          <span className="font-luxury text-sm sm:text-base tracking-wider text-amber-100/90">
            Our Little Universe
          </span>
        </div>

        {/* Stage Progress Pills (Desktop/Tablet) */}
        <nav
          aria-label="Experience chapters"
          className="pointer-events-auto hidden md:flex items-center gap-1.5 rounded-full px-2.5 py-1.5 glass-pill"
        >
          {STAGES.map((stage, idx) => {
            const isActive = currentStage === stage.id;
            const isUnlocked = unlockedStages.includes(stage.id);
            return (
              <button
                key={stage.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onNavigate(stage.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/80 via-violet-500/80 to-amber-400/80 text-white shadow-[0_0_16px_rgba(16,185,129,0.45)]'
                    : isUnlocked
                      ? 'text-emerald-100/75 hover:text-amber-200 hover:bg-white/5 cursor-pointer'
                      : 'text-white/25 cursor-not-allowed'
                }`}
              >
                {idx + 1}. {stage.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Customize Photos + Audio Mute/Unmute */}
        <div className="pointer-events-auto flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={onOpenCustomizer}
            className="flex items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-100 glass-pill hover:border-amber-300/60 hover:shadow-[0_0_20px_rgba(245,208,97,0.25)] transition-all cursor-pointer"
            title="Upload your photos, edit captions, and personalize names"
          >
            <Images className="h-4 w-4 text-emerald-300" />
            <span className="hidden sm:inline">Customize Photos</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute romantic music' : 'Mute romantic music'}
            className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full glass-pill transition-all cursor-pointer ${
              isMuted
                ? 'text-white/55 border-white/15'
                : 'text-amber-200 border-amber-300/45 shadow-[0_0_18px_rgba(16,185,129,0.35)]'
            }`}
            title={isMuted ? 'Unmute Music & Sounds' : 'Mute Music & Sounds'}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </motion.button>
        </div>
      </header>
    </>
  );
}

