import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, Heart, ArrowRight } from 'lucide-react';
import { universeConfig } from './universeConfig';
import { soundEngine } from './soundEngine';

function createHeartGeometry() {
  const shape = new THREE.Shape();
  const x = 0;
  const y = 0;
  shape.moveTo(x, y + 0.35);
  shape.bezierCurveTo(x, y + 0.4, x - 0.15, y + 0.95, x - 0.72, y + 0.95);
  shape.bezierCurveTo(x - 1.38, y + 0.95, x - 1.38, y + 0.15, x - 1.38, y + 0.15);
  shape.bezierCurveTo(x - 1.38, y - 0.35, x - 0.9, y - 0.85, x, y - 1.35);
  shape.bezierCurveTo(x + 0.9, y - 0.85, x + 1.38, y - 0.35, x + 1.38, y + 0.15);
  shape.bezierCurveTo(x + 1.38, y + 0.15, x + 1.38, y + 0.95, x + 0.72, y + 0.95);
  shape.bezierCurveTo(x + 0.15, y + 0.95, x, y + 0.4, x, y + 0.35);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.48,
    bevelEnabled: true,
    bevelSegments: 10,
    steps: 2,
    bevelSize: 0.22,
    bevelThickness: 0.22,
    curveSegments: 32,
  });
  geom.center();
  return geom;
}

export default function HeartGamePage({ onComplete }) {
  const canvasHostRef = useRef(null);
  const progressRef = useRef(0);
  const lastRoundedRef = useRef(0);
  const isHoldingRef = useRef(false);
  const completedRef = useRef(false);
  const lastHeartbeatRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState([]);

  // Spawn tiny floating hearts during hold
  useEffect(() => {
    if (!isHolding || isCompleted) return;
    const interval = window.setInterval(() => {
      const id = `${Date.now()}-${Math.random()}`;
      setFloatingHearts((prev) => [
        ...prev.slice(-16),
        {
          id,
          x: (Math.random() - 0.5) * 180,
          size: 14 + Math.random() * 14,
          color: ['#34d399', '#c084fc', '#fde68a'][Math.floor(Math.random() * 3)],
          drift: (Math.random() - 0.5) * 80,
        },
      ]);
    }, 180);
    return () => clearInterval(interval);
  }, [isHolding, isCompleted]);

  // Trigger magical completion burst
  const triggerCompletion = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    isHoldingRef.current = false;
    setIsHolding(false);
    setIsCompleted(true);
    setProgress(100);
    soundEngine.playMagicTransition();
    soundEngine.startBackgroundMusic();

    // Luxury emerald, violet, and gold confetti bursts
    const colors = ['#10b981', '#a855f7', '#fde68a', '#f59e0b', '#6ee7b7'];
    confetti({
      particleCount: 95,
      spread: 85,
      origin: { y: 0.55 },
      colors,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 60,
        origin: { x: 0.15, y: 0.6 },
        colors,
      });
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 60,
        origin: { x: 0.85, y: 0.6 },
        colors,
      });
    }, 260);
  }, []);

  // Three.js 3D Glowing Heart Scene
  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.4);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xd8b4fe, 0.9);
    scene.add(ambient);

    const emeraldLight = new THREE.PointLight(0x10b981, 5.5, 16);
    emeraldLight.position.set(-2.5, 2.2, 3.5);
    scene.add(emeraldLight);

    const violetLight = new THREE.PointLight(0xa855f7, 5.5, 16);
    violetLight.position.set(2.5, -1.8, 3.5);
    scene.add(violetLight);

    const goldLight = new THREE.PointLight(0xfde68a, 4.0, 12);
    goldLight.position.set(0, 1.5, 4.2);
    scene.add(goldLight);

    // Outer crystalline heart shell
    const heartGeom = createHeartGeometry();
    const outerMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x3b0764,
      emissive: 0x065f46,
      emissiveIntensity: 0.45,
      metalness: 0.25,
      roughness: 0.12,
      transmission: 0.35,
      transparent: true,
      opacity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const heartMesh = new THREE.Mesh(heartGeom, outerMaterial);
    scene.add(heartMesh);

    // Inner glowing energy core heart
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0x34d399,
      emissiveIntensity: 1.2,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
    });
    const coreMesh = new THREE.Mesh(heartGeom, coreMaterial);
    coreMesh.scale.setScalar(0.35);
    scene.add(coreMesh);

    // Wireframe golden halo heart
    const wireMaterial = new THREE.MeshBasicMaterial({
      color: 0xf5d061,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const wireMesh = new THREE.Mesh(heartGeom, wireMaterial);
    wireMesh.scale.setScalar(1.09);
    scene.add(wireMesh);

    // Orbiting stardust particles
    const particleCount = 150;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color('#34d399'),
      new THREE.Color('#c084fc'),
      new THREE.Color('#fde68a'),
    ];

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.65 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      positions[i * 3] = radius * Math.cos(theta) * Math.cos(phi);
      positions[i * 3 + 1] = radius * Math.sin(phi);
      positions[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(phi);

      const col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeom, pMat);
    scene.add(particles);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animId = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Update hold charge progress
      if (!completedRef.current) {
        if (isHoldingRef.current) {
          progressRef.current = Math.min(100, progressRef.current + dt * 31);
          const rounded = Math.round(progressRef.current);
          if (rounded !== lastRoundedRef.current) {
            lastRoundedRef.current = rounded;
            setProgress(rounded);
          }

          if (now - lastHeartbeatRef.current > 560) {
            lastHeartbeatRef.current = now;
            soundEngine.playHeartbeat(progressRef.current);
          }

          if (progressRef.current >= 100) {
            triggerCompletion();
          }
        } else if (progressRef.current > 0) {
          progressRef.current = Math.max(0, progressRef.current - dt * 16);
          const rounded = Math.round(progressRef.current);
          if (rounded !== lastRoundedRef.current) {
            lastRoundedRef.current = rounded;
            setProgress(rounded);
          }
        }
      }

      const ratio = progressRef.current / 100;
      const t = now * 0.001;

      // Heartbeat pulse scale (faster & stronger as energy rises)
      const beatFreq = isHoldingRef.current ? 4.4 + ratio * 3.5 : 2.1;
      const beatWave = Math.pow(Math.max(0, Math.sin(t * beatFreq)), 4);
      const pulse = 1 + beatWave * (0.06 + ratio * 0.11);

      heartMesh.scale.setScalar(pulse);
      heartMesh.rotation.y = Math.sin(t * 0.85) * 0.35 + (isHoldingRef.current ? t * 0.55 : 0);
      heartMesh.rotation.z = Math.sin(t * 0.6) * 0.05;

      // Inner energy core grows as percentage climbs
      const coreScale = 0.28 + ratio * 0.68 + beatWave * 0.05;
      coreMesh.scale.setScalar(coreScale);
      coreMesh.rotation.copy(heartMesh.rotation);
      coreMaterial.opacity = 0.35 + ratio * 0.62;
      coreMaterial.emissiveIntensity = 1.0 + ratio * 3.2;

      // Shift outer heart emissive toward golden-emerald glow
      outerMaterial.emissiveIntensity = 0.45 + ratio * 1.45;
      if (completedRef.current) {
        outerMaterial.emissive.setHex(0x10b981);
        wireMaterial.opacity = 0.38;
      } else {
        wireMaterial.opacity = 0.14 + ratio * 0.22;
      }

      wireMesh.rotation.copy(heartMesh.rotation);
      wireMesh.scale.setScalar(pulse * 1.09);

      // Orbiting particles speed up with energy
      particles.rotation.y += dt * (0.35 + ratio * 1.8);
      particles.rotation.x = Math.sin(t * 0.4) * 0.25;
      pMat.size = 0.06 + ratio * 0.045;

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      heartGeom.dispose();
      outerMaterial.dispose();
      coreMaterial.dispose();
      wireMaterial.dispose();
      pGeom.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, [triggerCompletion]);

  const startHold = () => {
    if (completedRef.current) return;
    soundEngine.init();
    isHoldingRef.current = true;
    setIsHolding(true);
  };

  const stopHold = () => {
    isHoldingRef.current = false;
    setIsHolding(false);
  };

  // Keyboard spacebar support
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !completedRef.current) {
        e.preventDefault();
        startHold();
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        stopHold();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const ringRadius = 148;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 pt-20 pb-12 text-center select-none">
      {/* Header Copy */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="max-w-3xl mx-auto space-y-4 mb-6 sm:mb-8"
      >
        <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-emerald-200/90 glass-pill">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>A Secret World Awaits</span>
        </div>

        <h1 className="font-luxury text-3xl sm:text-5xl md:text-6xl font-semibold leading-tight tracking-wide text-gold-shimmer drop-shadow-[0_4px_24px_rgba(245,208,97,0.2)]">
          {universeConfig.heartGame.heading}
        </h1>

        <p className="text-base sm:text-lg text-violet-100/80 font-light tracking-wide">
          {universeConfig.heartGame.subtitle}
        </p>
      </motion.div>

      {/* Interactive 3D Heart Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.15 }}
        className="relative flex flex-col items-center justify-center my-2"
      >
        {/* Dynamic Aura Glow */}
        <div
          className="pointer-events-none absolute h-72 w-72 sm:h-88 sm:w-88 rounded-full blur-3xl transition-all duration-300"
          style={{
            background: `radial-gradient(circle, rgba(16,185,129,${0.25 + progress * 0.005}) 0%, rgba(147,51,234,${0.22 + progress * 0.004}) 50%, transparent 75%)`,
            transform: `scale(${1 + (progress / 100) * 0.25})`,
          }}
        />

        {/* Floating Tiny Hearts */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
          <AnimatePresence>
            {floatingHearts.map((fh) => (
              <motion.div
                key={fh.id}
                initial={{ opacity: 0.95, y: 10, x: fh.x * 0.35, scale: 0.5 }}
                animate={{ opacity: 0, y: -170, x: fh.x + fh.drift, scale: 1.15 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="absolute"
              >
                <Heart
                  style={{ width: fh.size, height: fh.size, color: fh.color, fill: fh.color }}
                  className="drop-shadow-[0_0_8px_rgba(245,208,97,0.5)]"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Circular Energy Ring + Pressable 3D Heart */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Press and hold the glowing heart to fill energy to 100 percent"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onContextMenu={(e) => e.preventDefault()}
          style={{ touchAction: 'none' }}
          className="relative flex h-72 w-72 sm:h-84 sm:w-84 items-center justify-center rounded-full cursor-pointer group focus:outline-none"
        >
          {/* SVG Circular Energy Progress */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 320 320"
          >
            <defs>
              <linearGradient id="heartRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
            <circle
              cx="160"
              cy="160"
              r={ringRadius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="4"
            />
            <circle
              cx="160"
              cy="160"
              r={ringRadius}
              fill="none"
              stroke="url(#heartRingGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-75 drop-shadow-[0_0_12px_rgba(52,211,153,0.75)]"
            />
          </svg>

          {/* Three.js 3D Canvas */}
          <div
            ref={canvasHostRef}
            className="pointer-events-none h-60 w-60 sm:h-72 sm:w-72"
          />
        </div>

        {/* Energy Percentage & Hold Prompt */}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center justify-center gap-3">
            <span className="font-luxury text-4xl sm:text-5xl font-semibold text-amber-200 tabular-nums drop-shadow-[0_0_12px_rgba(245,208,97,0.45)]">
              {progress}%
            </span>
          </div>

          <div className="w-64 sm:w-72 mx-auto h-2 rounded-full bg-white/10 overflow-hidden border border-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-violet-500 transition-all duration-75 shadow-[0_0_14px_rgba(52,211,153,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>

          {!isCompleted ? (
            <p className="text-sm sm:text-base text-emerald-100/80 tracking-wide pt-1">
              {isHolding ? 'Keep holding… our universe is awakening!' : universeConfig.heartGame.instruction}
            </p>
          ) : (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm sm:text-base text-amber-200 font-medium tracking-wide pt-1"
            >
              Our universe is ready for you ✨
            </motion.p>
          )}
        </div>
      </motion.div>

      {/* Enter Our World Button (Revealed at 100%) */}
      <div className="mt-8 min-h-[68px] flex items-center justify-center">
        <AnimatePresence>
          {isCompleted && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(245, 208, 97, 0.55)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                soundEngine.playMagicTransition();
                soundEngine.startBackgroundMusic();
                onComplete();
              }}
              className="group relative inline-flex items-center gap-3 rounded-full px-8 py-4 text-sm sm:text-base font-semibold uppercase tracking-[0.2em] text-slate-950 bg-gradient-to-r from-emerald-300 via-amber-200 to-violet-300 shadow-[0_0_32px_rgba(16,185,129,0.5)] cursor-pointer transition-all"
            >
              <span>{universeConfig.heartGame.buttonText}</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

