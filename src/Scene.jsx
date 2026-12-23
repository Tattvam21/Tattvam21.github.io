import { useEffect, useRef } from "react";
import { isPaused } from "./motion.js";
import { SIZE, scenes } from "./scenes.js";

// A looping pixel picture. It only runs while it is on screen, and it stops
// with the Pause button.
export default function Scene({ kind, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const g = ref.current.getContext("2d");
    let ride = 0, clock = 5.4, last = 0;
    const draw = (now) => {
      ride = requestAnimationFrame(draw);
      if (now - last < 32) return;
      if (!isPaused()) { clock += Math.min(now - last, 60) / 1000; scenes[kind](g, clock); }
      last = now;
    };
    scenes[kind](g, clock);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(ride);
      if (entry.isIntersecting) ride = requestAnimationFrame(draw);
    });
    seen.observe(ref.current);
    return () => { seen.disconnect(); cancelAnimationFrame(ride); };
  }, [kind]);
  return <canvas ref={ref} className="scene" width={SIZE[0]} height={SIZE[1]} role="img" aria-label={label} />;
}
