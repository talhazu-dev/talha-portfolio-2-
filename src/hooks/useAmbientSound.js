import { useRef, useState } from "react";

export function useAmbientSound() {
  const [soundOn, setSoundOn] = useState(false);
  const ctxRef = useRef(null);
  const gainRef = useRef(null);

  const toggle = () => {
    if (!soundOn) {
      if (!ctxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = "sine";
        osc1.frequency.value = 55;
        osc2.type = "triangle";
        osc2.frequency.value = 82.41;

        filter.type = "lowpass";
        filter.frequency.value = 180;

        gain.gain.value = 0.0;
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc1.start();
        osc2.start();
        ctxRef.current = ctx;
        gainRef.current = gain;
      }

      if (ctxRef.current.state === "suspended") ctxRef.current.resume();
      gainRef.current.gain.setTargetAtTime(0.035, ctxRef.current.currentTime, 0.3);
      setSoundOn(true);
    } else {
      if (ctxRef.current && gainRef.current) {
        gainRef.current.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.25);
      }
      setSoundOn(false);
    }
  };

  return { soundOn, toggle };
}