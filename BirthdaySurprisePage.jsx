import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, Heart, ArrowRight, PartyPopper } from 'lucide-react';
import { universeConfig } from './universeConfig';
import { soundEngine } from './soundEngine';
import { ButterflySvg } from './AmbientOverlay';

function Balloon({ left, delay, duration, color, size = 56 }) {
  return (
    <motion.div
      initial={{ y: '110vh', opacity: 0 }}
      animate={{ y: '-25vh', opacity: [0, 0.92, 0.92, 0], x: [0, 18, -14, 10] }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'linear',
      }}
      style={{ left }}
      className="pointer-events-none fixed z-10 flex flex-col items-center"
    >
      <div
        style={{
          width: size,
          height: size * 1.22,
          background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.65) 0%, ${color} 45%, rgba(10,10,20,0.8) 100%)`,
          boxShadow: `0 0 28px ${color}66`,
        }}
        className="rounded-full relative border border-white/20"
      >
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-2.5 w-3 rotate-45 bg-amber-200/70" />
      </div>
      <div className="h-16 w-[1px] bg-gradient-to-b from-amber-200/60 to-transparent" />
    </motion.div>
  );
}

export default function BirthdaySurprisePage({ boyfriendName, onUnlockMemories }) {
  const fireConfetti = () => {
    const colors = ['#10b981', '#a855f7', '#fde68a', '#f59e0b', '#34d399'];
    confetti({
      particleCount: 80,
      spread: 95,
      origin: { y: 0.35 },
      colors,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 65,
        spread: 60,
        origin: { x: 0.1, y: 0.55 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 115,
        spread: 60,
        origin: { x: 0.9, y: 0.55 },
        colors,
      });
    }, 320);
  };

  useEffect(() => {
    soundEngine.playCelebration();
    fireConfetti();
  }, []);

  const balloons = useMemo(
    () => [
      { left: '6%', delay: 0, duration: 15, color: '#10b981', size: 54 },
      { left: '16%', delay: 3.5, duration: 18, color: '#9333ea', size: 46 },
      { left: '28%', delay: 6, duration: 16, color: '#f59e0b', size: 50 },
      { left: '72%', delay: 2, duration: 17, color: '#a855f7', size: 52 },
      { left: '84%', delay: 5, duration: 14, color: '#34d399', size: 58 },
      { left: '92%', delay: 1.5, duration: 19, color: '#fbbf24', size: 44 },
    ],
    []
  );

  const butterflies = useMemo(
    () => [
      { top: '18%', left: '10%', color: '#34d399', delay: 0 },
      { top: '26%', right: '11%', color: '#c084fc', delay: 1.4 },
      { top: '65%', left: '8%', color: '#fbbf24', delay: 2.2 },
      { top: '72%', right: '9%', color: '#34d399', delay: 0.8 },
    ],
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        top: `${(i * 37) % 92}%`,
        left: `${(i * 53 + 11) % 94}%`,
        delay: (i % 6) * 0.45,
        size: 3 + (i % 4),
      })),
    []
  );

  return (
    <section className="relative z-10 min-h-screen w-full px-4 pt-24 pb-20 flex flex-col items-center justify-center overflow-hidden">
      {/* Glowing Twinkling Stars */}
      {stars.map((s) => (
        <motion.div
          key={s.id}
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.35, 0.8] }}
          transition={{ duration: 3 + (s.id % 3), delay: s.delay, repeat: Infinity }}
          style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          className="pointer-events-none fixed rounded-full bg-amber-200 shadow-[0_0_10px_#fde68a]"
        />
      ))}

      {/* Rising Animated Balloons */}
      {balloons.map((b, idx) => (
        <Balloon key={idx} {...b} />
      ))}

      {/* Floating Butterflies */}
      {butterflies.map((bf, idx) => (
        <motion.div
          key={idx}
          animate={{
            y: [0, -24, 10, -18, 0],
            x: [0, 18, -12, 22, 0],
            rotate: [-6, 8, -4, 6, -6],
          }}
          transition={{ duration: 9 + idx * 1.5, delay: bf.delay, repeat: Infinity, ease: 'easeInOut' }}
          style={{ top: bf.top, left: bf.left, right: bf.right }}
          className="pointer-events-none fixed z-20 hidden sm:block"
        >
          <ButterflySvg color={bf.color} size={34} />
        </motion.div>
      ))}

      {/* Main Content */}
      <div className="relative z-20 max-w-3xl w-full mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          className="space-y-4 mb-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-amber-200 glass-pill">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
            <span>Today Belongs To You</span>
          </div>

          <h1 className="font-luxury text-3xl sm:text-5xl md:text-6xl font-bold tracking-wider text-gold-shimmer drop-shadow-[0_4px_26px_rgba(245,208,97,0.3)]">
            {universeConfig.birthdaySurprise.heading}
          </h1>

          {/* Boyfriend's Name in Glowing Font */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, duration: 0.8 }}
            className="pt-1"
          >
            <span
              className="font-script text-5xl sm:text-6xl md:text-7xl text-amber-200 inline-block px-4"
              style={{
                textShadow:
                  '0 0 22px rgba(245, 208, 97, 0.7), 0 0 48px rgba(16, 185, 129, 0.55), 0 0 70px rgba(168, 85, 247, 0.55)',
              }}
            >
              {boyfriendName}
            </span>
          </motion.div>
        </motion.div>

        {/* Glassmorphic Romantic Birthday Message Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.95 }}
          className="glass-luxury relative rounded-3xl p-6 sm:p-10 md:p-12 text-left sm:text-center space-y-5"
        >
          {/* Floating Corner Hearts */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 2.6, repeat: Infinity }}
            className="absolute -top-4 left-1/2 -translate-x-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-violet-600 shadow-[0_0_24px_rgba(16,185,129,0.7)]"
          >
            <Heart className="h-4 w-4 text-amber-100 fill-amber-100" />
          </motion.div>

          <div className="space-y-4 text-slate-100/90 text-base sm:text-lg leading-relaxed font-light">
            {universeConfig.birthdaySurprise.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {/* Highlighted Quote */}
          <blockquote className="my-6 rounded-2xl border border-amber-300/30 bg-gradient-to-r from-emerald-950/60 via-violet-950/60 to-emerald-950/60 px-5 py-5 sm:px-8 sm:py-6 shadow-inner">
            <p className="font-luxury italic text-xl sm:text-2xl md:text-3xl text-amber-200 leading-snug">
              {universeConfig.birthdaySurprise.quote}
            </p>
          </blockquote>

          <div className="space-y-3 text-slate-100/95 text-base sm:text-lg leading-relaxed">
            {universeConfig.birthdaySurprise.closingParagraphs.map((p, idx) => (
              <p
                key={idx}
                className={
                  idx === universeConfig.birthdaySurprise.closingParagraphs.length - 1
                    ? 'font-luxury text-2xl sm:text-3xl font-semibold text-emerald-violet pt-2'
                    : 'font-light'
                }
              >
                {p}
              </p>
            ))}
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => {
                soundEngine.playCelebration();
                fireConfetti();
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs text-amber-200/80 hover:text-amber-100 border border-amber-200/20 hover:border-amber-200/45 transition-all cursor-pointer"
            >
              <PartyPopper className="h-3.5 w-3.5" />
              <span>More Birthday Sparkles</span>
            </button>
          </div>
        </motion.div>

        {/* CTA to Page 3: Unlock Our Memories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-10 flex justify-center"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.05, boxShadow: '0 0 42px rgba(168, 85, 247, 0.55)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              soundEngine.playMagicTransition();
              onUnlockMemories();
            }}
            className="group inline-flex items-center gap-3 rounded-full px-8 py-4 text-sm sm:text-base font-semibold uppercase tracking-[0.2em] text-white bg-gradient-to-r from-emerald-500 via-violet-600 to-amber-500 shadow-[0_0_32px_rgba(16,185,129,0.45)] cursor-pointer transition-all"
          >
            <span>{universeConfig.birthdaySurprise.buttonText}</span>
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}

