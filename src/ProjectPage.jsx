import { useEffect, useMemo, useRef } from "react";
import { EmailLink, PageLink, Panel, SectionLink, useTitle } from "./components.jsx";
import { reduce } from "./motion.js";
import { drawTile } from "./tiles.js";

function Backdrop({ kind }) {
  const ref = useRef(null);
  const tile = useMemo(() => drawTile(kind), [kind]);
  useEffect(() => {
    if (reduce.matches) return;
    let ride = 0;
    const move = () => { ref.current.style.transform = `translate3d(0, ${-((scrollY * 0.35) % tile.height)}px, 0)`; };
    const onScroll = () => { cancelAnimationFrame(ride); ride = requestAnimationFrame(move); };
    move();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(ride); removeEventListener("scroll", onScroll); };
  }, [tile]);
  return <div className="backdrop" aria-hidden="true"><div ref={ref} style={{ backgroundImage: `url(${tile.url})` }} /></div>;
}

// Shared frame for a detailed page. `links` are [section id, label] pairs.
export default function ProjectPage({ title, back, links, backdrop, children }) {
  useTitle(`${title}, by Tattvam Kajavadara`);
  return (
    <div className={`tower ${{ servers: "racks", shop: "racks", storm: "clouds", shelves: "library" }[backdrop] || ""}`}>
      <Backdrop kind={backdrop} />
      <header className="top">
        <nav aria-label="Main">
          <PageLink className="" to={back}>Back to portfolio</PageLink>
          {links.map(([id, label]) => <SectionLink key={id} to={id}>{label}</SectionLink>)}
        </nav>
      </header>
      <main id="main">{children}</main>
    </div>
  );
}

export function Section({ id, title, tone = "", opening = false, children }) {
  const Heading = opening ? "h1" : "h2";
  return (
    <section id={id} className={`wrap ${opening ? "opening" : ""}`} aria-labelledby={`${id}-title`}>
      <Panel className={`wide ${tone}`} boot={!opening}>
        <Heading id={`${id}-title`}>{title}</Heading>
        {children}
      </Panel>
    </section>
  );
}

export const Closing = ({ back }) => (
  <p className="actions">
    <PageLink to={back}>Back to portfolio</PageLink>
    <EmailLink className="button quiet">Email me</EmailLink>
  </p>
);
