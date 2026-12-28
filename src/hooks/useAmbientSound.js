import { useCallback, useEffect, useRef, useState } from "react";

// Dreamy, light aesthetic progression: Fmaj9 -> Em7 -> Dm9 -> Cmaj9
const PROGRESSION = [
  {
    bass: 87.31, // F2
    keys: [174.61, 220.0, 261.63, 329.63, 392.0], // F3 A3 C4 E4 G4
    melody: [659.25, 783.99, 523.25, 440.0], // E5 G5 C5 A4
  },
  {
    bass: 82.41, // E2
    keys: [164.81, 196.0, 246.94, 293.66, 392.0], // E3 G3 B3 D4 G4
    melody: [587.33, 493.88, 659.25, 783.99], // D5 B4 E5 G5
  },
  {
    bass: 73.42, // D2
    keys: [146.83, 220.0, 261.63, 329.63, 349.23], // D3 A3 C4 E4 F4
    melody: [523.25, 659.25, 698.46, 440.0], // C5 E5 F5 A4
  },
  {
    bass: 65.41, // C2
    keys: [130.81, 196.0, 246.94, 293.66, 329.63], // C3 G3 B3 D4 E4
    melody: [587.33, 523.25, 493.88, 659.25], // D5 C5 B4 E5
  },
];

const BAR_DURATION_SEC = 3.4;
const MAX_GAIN = 0.56; // default slider 0.75 * 0.56 = 0.42 balanced volume

function createReverbImpulse(ctx, duration = 2.8, decay = 2.6) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      data[i] = (Math.random() * 2 - 1) * env * 0.46;
    }
  }
  return buffer;
}

function connectPanned(ctx, node, panValue, destination) {
  if (typeof ctx.createStereoPanner === "function") {
    const panner = ctx.createStereoPanner();
    panner.pan.value = panValue;
    node.connect(panner);
    panner.connect(destination);
    return panner;
  }
  node.connect(destination);
  return null;
}

function safeDisconnect(...nodes) {
  nodes.forEach((n) => {
    try {
      n?.disconnect?.();
    } catch {
      // node already disconnected
    }
  });
}

export function useAmbientSound() {
  const [soundOn, setSoundOn] = useState(false);
  const engineRef = useRef(null);
  const volumeRef = useRef(0.75);
  const isPlayingRef = useRef(false);
  const hasInteractedRef = useRef(false);
  const fadeOutTimerRef = useRef(null);
  const mountedRef = useRef(true);

  const ensureEngine = useCallback(() => {
    if (engineRef.current) return engineRef.current;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();

    const master = ctx.createGain();
    master.gain.value = 0.0001;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 20;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.01;
    compressor.release.value = 0.2;

    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.72;

    const wetBus = ctx.createGain();
    wetBus.gain.value = 0.48;

    const convolver = ctx.createConvolver();
    convolver.buffer = createReverbImpulse(ctx);

    const reverbWarmth = ctx.createBiquadFilter();
    reverbWarmth.type = "lowpass";
    reverbWarmth.frequency.value = 2400;

    dryBus.connect(master);
    wetBus.connect(convolver);
    convolver.connect(reverbWarmth);
    reverbWarmth.connect(master);
    master.connect(compressor);
    compressor.connect(ctx.destination);

    engineRef.current = {
      ctx,
      master,
      dryBus,
      wetBus,
      timerId: null,
      barIndex: 0,
    };

    return engineRef.current;
  }, []);

  const playFeltChord = useCallback((eng, chord, barIdx) => {
    const { ctx, dryBus, wetBus } = eng;
    const now = ctx.currentTime + 0.03;

    // 1. Soft breathing sub-pad (root + gentle fifth)
    [
      { freq: chord.bass, peak: 0.06 },
      { freq: chord.bass * 1.5, peak: 0.025 },
    ].forEach(({ freq, peak }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(380, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.9);
      gain.gain.linearRampToValueAtTime(peak * 0.65, now + BAR_DURATION_SEC - 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + BAR_DURATION_SEC + 0.9);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dryBus);
      gain.connect(wetBus);

      osc.onended = () => safeDisconnect(osc, filter, gain);
      osc.start(now);
      osc.stop(now + BAR_DURATION_SEC + 1.0);
    });

    // 2. Rolled warm felt-piano keys
    chord.keys.forEach((freq, i) => {
      const t = now + i * 0.06;
      const dur = 3.2;

      const oscMain = ctx.createOscillator();
      const oscBody = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      oscMain.type = "sine";
      oscMain.frequency.setValueAtTime(freq, t);

      oscBody.type = "triangle";
      oscBody.frequency.setValueAtTime(freq * 1.0018, t);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1050, t);
      filter.frequency.exponentialRampToValueAtTime(420, t + dur);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.036, t + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      oscMain.connect(filter);
      oscBody.connect(filter);
      filter.connect(gain);

      const pan = (i - 2) * 0.14;
      const panDry = connectPanned(ctx, gain, pan, dryBus);
      const panWet = connectPanned(ctx, gain, pan, wetBus);

      oscMain.onended = () => safeDisconnect(oscMain, oscBody, filter, gain, panDry, panWet);
      oscMain.start(t);
      oscBody.start(t);
      oscMain.stop(t + dur + 0.08);
      oscBody.stop(t + dur + 0.08);
    });

    // 3. Delicate airy chime melody across stereo field
    [0.65, 1.7, 2.55].forEach((offset, idx) => {
      const freq = chord.melody[(barIdx + idx) % chord.melody.length];
      const t = now + offset;
      const dur = 2.1;

      const osc = ctx.createOscillator();
      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      const gain = ctx.createGain();
      const lightDry = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(freq * 2, t);
      shimmerGain.gain.value = 0.22;

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(idx === 1 ? 0.022 : 0.028, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      lightDry.gain.value = 0.35;

      osc.connect(gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);
      gain.connect(lightDry);

      const pan = idx === 0 ? -0.35 : idx === 1 ? 0.34 : -0.15;
      const panWet = connectPanned(ctx, gain, pan, wetBus);
      const panDry = connectPanned(ctx, lightDry, pan, dryBus);

      osc.onended = () => safeDisconnect(osc, shimmer, shimmerGain, gain, lightDry, panWet, panDry);
      osc.start(t);
      shimmer.start(t);
      osc.stop(t + dur + 0.08);
      shimmer.stop(t + dur + 0.08);
    });
  }, []);

  const startSound = useCallback(async () => {
    if (fadeOutTimerRef.current) {
      clearTimeout(fadeOutTimerRef.current);
      fadeOutTimerRef.current = null;
    }

    const eng = ensureEngine();
    if (!eng || !mountedRef.current) return false;

    if (eng.ctx.state === "suspended") {
      await eng.ctx.resume();
    }
    if (!mountedRef.current) return false;

    isPlayingRef.current = true;
    setSoundOn(true);

    const now = eng.ctx.currentTime;
    const targetLevel = Math.max(0.0001, volumeRef.current * MAX_GAIN);
    eng.master.gain.cancelScheduledValues(now);
    eng.master.gain.setValueAtTime(Math.max(0.0001, eng.master.gain.value), now);
    eng.master.gain.linearRampToValueAtTime(targetLevel, now + 0.85);

    const scheduleNextBar = () => {
      if (!isPlayingRef.current || document.hidden || eng.ctx.state !== "running") return;
      const idx = eng.barIndex;
      playFeltChord(eng, PROGRESSION[idx % PROGRESSION.length], idx);
      eng.barIndex += 1;
    };

    if (eng.timerId) clearInterval(eng.timerId);
    scheduleNextBar();
    eng.timerId = setInterval(scheduleNextBar, BAR_DURATION_SEC * 1000);
    return true;
  }, [ensureEngine, playFeltChord]);

  const stopSound = useCallback(() => {
    isPlayingRef.current = false;
    setSoundOn(false);

    const eng = engineRef.current;
    if (!eng) return;

    if (eng.timerId) {
      clearInterval(eng.timerId);
      eng.timerId = null;
    }

    const now = eng.ctx.currentTime;
    eng.master.gain.cancelScheduledValues(now);
    eng.master.gain.setValueAtTime(Math.max(0.0001, eng.master.gain.value), now);
    eng.master.gain.linearRampToValueAtTime(0.0001, now + 0.35);

    if (fadeOutTimerRef.current) clearTimeout(fadeOutTimerRef.current);
    fadeOutTimerRef.current = setTimeout(() => {
      if (!isPlayingRef.current && eng.ctx.state === "running") {
        eng.ctx.suspend?.().catch(() => {});
      }
      fadeOutTimerRef.current = null;
    }, 420);
  }, []);

  // StrictMode-safe toggle wired straight to Navbar Sound button
  const toggle = useCallback(() => {
    hasInteractedRef.current = true;
    if (isPlayingRef.current) {
      stopSound();
    } else {
      startSound().catch(() => {
        isPlayingRef.current = false;
        setSoundOn(false);
      });
    }
  }, [startSound, stopSound]);

  // Smoothly auto-start on first non-button click/tap or navigation key
  useEffect(() => {
    mountedRef.current = true;

    const removeListeners = () => {
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };

    const unlockOnce = (e) => {
      if (hasInteractedRef.current) {
        removeListeners();
        return;
      }
      if (
        e.type === "pointerdown" &&
        e.target instanceof Element &&
        e.target.closest("header, nav, button, a, input, select, textarea, [role='button']")
      ) {
        return;
      }
      if (e.type === "keydown" && e.key === "Escape") return;

      hasInteractedRef.current = true;
      removeListeners();
      startSound().catch(() => {
        hasInteractedRef.current = false;
        isPlayingRef.current = false;
        setSoundOn(false);
      });
    };

    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });

    return () => {
      mountedRef.current = false;
      removeListeners();
      if (fadeOutTimerRef.current) {
        clearTimeout(fadeOutTimerRef.current);
        fadeOutTimerRef.current = null;
      }
      const eng = engineRef.current;
      if (eng) {
        isPlayingRef.current = false;
        if (eng.timerId) clearInterval(eng.timerId);
        eng.ctx.close?.().catch(() => {});
        engineRef.current = null;
      }
    };
  }, [startSound]);

  // Sync live volume slider updates from Navbar
  useEffect(() => {
    const onVolume = (e) => {
      const v = Math.min(1, Math.max(0, Number(e.detail ?? 0.75)));
      volumeRef.current = v;
      const eng = engineRef.current;
      if (eng && isPlayingRef.current) {
        const now = eng.ctx.currentTime;
        eng.master.gain.cancelScheduledValues(now);
        eng.master.gain.setTargetAtTime(Math.max(0.0001, v * MAX_GAIN), now, 0.08);
      }
    };
    window.addEventListener("tz-ambient-volume", onVolume);
    return () => window.removeEventListener("tz-ambient-volume", onVolume);
  }, []);

  return { soundOn, toggle };
}