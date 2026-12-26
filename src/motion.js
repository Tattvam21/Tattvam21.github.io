// Motion preferences and smooth scrolling, shared by every page.
import Lenis from "lenis";

export const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let lenis = null;

let paused = reduce.matches;
export const isPaused = () => paused;
export const setMotionPaused = (value) => {
  paused = value;
  document.documentElement.classList.toggle("still", value); // stops the CSS ticker too
};

export function startSmoothScroll() {
  if (reduce.matches) return;
  const mine = lenis = new Lenis({ autoRaf: true, lerp: 0.11 });
  return () => { mine.destroy(); lenis = null; };
}

// Drop any leftover glide, so it cannot fight a jump to another page.
export function settle() {
  lenis?.reset();
}

export function glideTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  if (!lenis) return target.scrollIntoView();
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  lenis.scrollTo(target.getBoundingClientRect().top + scrollY - margin, { duration: 1.4 });
}

// The router saves one scroll position for every fresh visit in a tab. Only a
// reload or the Back button should bring it back.
const freshVisit = performance.getEntriesByType("navigation")[0]?.type === "navigate";
export function forgetOldPosition() {
  if (freshVisit) try { sessionStorage.removeItem("react-router-scroll-positions"); } catch { /* storage is blocked */ }
}

// On a first visit to a link such as /#finance the page still grows while its
// fonts load. Keep the section in place until it settles or the visitor moves.
export function holdLinkedSection() {
  const target = document.getElementById(location.hash.slice(1));
  if (!freshVisit || !target) return;
  const watch = new ResizeObserver(() => { settle(); target.scrollIntoView(); });
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown"];
  const release = () => {
    watch.disconnect();
    clearTimeout(timer);
    inputs.forEach((name) => removeEventListener(name, release));
  };
  const timer = setTimeout(release, 3000);
  inputs.forEach((name) => addEventListener(name, release, { passive: true }));
  watch.observe(document.body);
  return release;
}
