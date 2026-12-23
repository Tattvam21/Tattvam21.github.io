import { useEffect, useRef, useState } from "react";
import { reduce } from "./motion.js";

// A diagram that follows the scroll. Each step names the boxes at work (`lit`)
// and the wires a packet travels (`go`, where "-" runs a wire backwards), or
// the point where the packet waits (`at`).
export default function Journey({ title, lead, label, nodes, wires, notes, steps }) {
  const [step, setStep] = useState(0);
  const list = useRef(null);
  const packet = useRef(null);
  const paths = useRef({});
  const { lit, go = [], at } = steps[step];

  useEffect(() => {
    let ride = 0;
    const measure = () => {
      const line = innerHeight * (innerWidth > 800 ? 0.6 : 0.82);
      const passed = [...list.current.children].filter((li) => li.getBoundingClientRect().top < line).length;
      setStep(Math.max(0, passed - 1));
    };
    const onScroll = () => { cancelAnimationFrame(ride); ride = requestAnimationFrame(measure); };
    measure();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(ride);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const place = (x, y) => packet.current.setAttribute("transform", `translate(${x} ${y})`);
    const { go = [], at } = steps[step];
    if (at) return place(...at);
    const route = go.map((id) => {
      const path = paths.current[id.replace("-", "")];
      return { path, back: id[0] === "-", length: path.getTotalLength() };
    });
    const total = route.reduce((sum, wire) => sum + wire.length, 0);
    const spot = (t) => {
      let d = total * t, i = 0;
      while (i < route.length - 1 && d > route[i].length) d -= route[i++].length;
      const { path, back, length } = route[i];
      const p = path.getPointAtLength(back ? length - d : d);
      place(p.x, p.y);
    };
    if (reduce.matches) return spot(1);
    let ride = 0, began = 0;
    const time = 500 + total * 5;
    const move = (now) => {
      began ||= now;
      const t = Math.min(1, (now - began) / time);
      spot(t * t * (3 - 2 * t));
      if (t < 1) ride = requestAnimationFrame(move);
    };
    spot(0);
    ride = requestAnimationFrame(move);
    return () => cancelAnimationFrame(ride);
  }, [step, steps]);

  const live = go.map((id) => id.replace("-", ""));
  return (
    <section id="journey" className="wrap journey" aria-labelledby="journey-title">
      <h2 id="journey-title">{title}</h2>
      <p className="project-lead">{lead}</p>
      <div className="track">
        <div className="map">
          <svg viewBox="0 0 300 402" role="img" aria-label={label}>
            <g className="wires">
              {Object.entries(wires).map(([id, d]) => (
                <path key={id} d={d} ref={(el) => { paths.current[id] = el; }} className={live.includes(id) ? "live" : undefined} />
              ))}
            </g>
            <g className="wire-text">{notes.map(([x, y, text]) => <text key={text} x={x} y={y}>{text}</text>)}</g>
            {nodes.map(({ id, x, y, w, h, name, sub }) => (
              <g key={id} className={`node ${lit.includes(id) ? "live" : ""}`}>
                <rect x={x} y={y} width={w} height={h} />
                <text x={x + w / 2} y={y + h / 2 + (sub ? -2 : 5)}>{name}</text>
                {sub && <text className="sub" x={x + w / 2} y={y + h / 2 + 14}>{sub}</text>}
              </g>
            ))}
            <rect ref={packet} className="packet" x="-6" y="-6" width="12" height="12" />
          </svg>
        </div>
        <ol ref={list}>
          {steps.map(({ text }, i) => <li key={text} className={i === step ? "now" : undefined}><p>{text}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
