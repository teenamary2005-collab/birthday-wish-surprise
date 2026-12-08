/**
 * Romantic Web Audio API Sound & Music Engine
 * -------------------------------------------
 * Generates warm romantic ambient piano/pad music, heartbeat pulses,
 * magical chimes, and celebration sparkles completely offline with zero
 * broken audio links. Also supports an optional custom MP3 file if set
 * in universeConfig.backgroundMusicUrl.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.isMuted = false;
    this.isMusicPlaying = false;
    this.musicTimer = null;
    this.chordIndex = 0;
    this.customAudio = null;
    this.customMusicUrl = null;
    this.hasUserInteracted = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.hasUserInteracted = true;
    return Boolean(this.ctx);
  }

  setCustomMusicUrl(url) {
    this.customMusicUrl = url || null;
  }

  startBackgroundMusic() {
    if (!this.init()) return;
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;

    if (this.customMusicUrl) {
      try {
        this.customAudio = new Audio(this.customMusicUrl);
        this.customAudio.loop = true;
        this.customAudio.volume = this.isMuted ? 0 : 0.45;
        this.customAudio.play().catch(() => {
          this._startAmbientLoop();
        });
        return;
      } catch {
        // Fallback to synthesized ambient music
      }
    }

    this._startAmbientLoop();
  }

  _startAmbientLoop() {
    if (!this.ctx) return;

    // Dreamy romantic progression: Dmaj9 -> Bm7 -> Gmaj9 -> A6/9
    const progressions = [
      { pad: [146.83, 220.0, 277.18, 329.63], arp: [293.66, 369.99, 440.0, 554.37, 659.25] },
      { pad: [123.47, 185.0, 246.94, 293.66], arp: [246.94, 329.63, 369.99, 440.0, 587.33] },
      { pad: [98.0, 146.83, 196.0, 246.94], arp: [293.66, 369.99, 493.88, 587.33, 739.99] },
      { pad: [110.0, 164.81, 220.0, 277.18], arp: [277.18, 329.63, 440.0, 554.37, 659.25] },
    ];

    const playBar = () => {
      if (!this.isMusicPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const chord = progressions[this.chordIndex % progressions.length];
      this.chordIndex += 1;

      // Soft warm pad
      chord.pad.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(620, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.065, now + 1.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 4.4);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);

        osc.start(now);
        osc.stop(now + 4.5);
      });

      // Delicate music-box / harp arpeggio notes
      chord.arp.forEach((freq, idx) => {
        const start = now + idx * 0.68 + 0.15;
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 2, start);

        const overtoneGain = this.ctx.createGain();
        overtoneGain.gain.value = 0.14;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.075, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 2.4);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(this.musicGain);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 2.5);
        overtone.stop(start + 2.5);
      });
    };

    playBar();
    this.musicTimer = window.setInterval(playBar, 4000);
  }

  stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime, 0.05);
    }
    if (this.customAudio) {
      this.customAudio.volume = this.isMuted ? 0 : 0.45;
    }
    if (!this.isMuted && !this.isMusicPlaying) {
      this.startBackgroundMusic();
    }
    return this.isMuted;
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.05);
    }
    if (this.customAudio) {
      this.customAudio.volume = muted ? 0 : 0.45;
    }
  }

  /**
   * Realistic gentle lub-dub heartbeat during Heart Game hold
   */
  playHeartbeat(progress = 0) {
    if (!this.init() || this.isMuted) return;
    const now = this.ctx.currentTime;
    const intensity = 0.28 + (progress / 100) * 0.35;

    const pulse = (offset, baseFreq, peakFreq, vol) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(peakFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + offset + 0.14);

      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(vol, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.18);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.2);
    };

    pulse(0, 42, 74, intensity);
    pulse(0.17, 38, 62, intensity * 0.72);
  }

  /**
   * Magical ascending crystalline transition sound
   */
  playMagicTransition() {
    if (!this.init() || this.isMuted) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1108.73, 1318.51];

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 1.25);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.3);
    });
  }

  /**
   * Joyful celebratory sparkle fanfare when Birthday Surprise opens
   */
  playCelebration() {
    if (!this.init() || this.isMuted) return;
    const now = this.ctx.currentTime;
    const sparkle = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];

    sparkle.forEach((freq, i) => {
      const t = now + i * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.4);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.45);
    });
  }

  /**
   * Soft chime when zooming into a memory photograph
   */
  playPhotoFocus() {
    if (!this.init() || this.isMuted) return;
    const now = this.ctx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.75);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }
}

export const soundEngine = new SoundEngine();

