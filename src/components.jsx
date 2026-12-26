import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { glideTo } from "./motion.js";

export const EMAIL = "tattvam74@gmail.com";
export const RESUME = `${import.meta.env.BASE_URL}assets/tattvam-kajavadara-resume.pdf`;

export function useTitle(title) {
  useEffect(() => { document.title = title; }, [title]);
}

// A pixel box that draws itself in the first time it is seen.
export function Panel({ as: Tag = "div", className = "", boot = true, children, ...rest }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!boot) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setOn(true); seen.disconnect(); }
    }, { rootMargin: "0px 0px -15% 0px" });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [boot]);
  return <Tag ref={ref} className={`panel ${className} ${boot ? "boot" : ""} ${on ? "on" : ""}`} {...rest}>{children}</Tag>;
}

// Glides to a section of the same page.
export function SectionLink({ to, onClick, children, ...rest }) {
  return <Link to={`#${to}`} preventScrollReset onClick={() => { onClick?.(); glideTo(to); }} {...rest}>{children}</Link>;
}

// Opens the visitor's mail app and also copies the address, because a mail link
// does nothing on a computer without a mail app.
export function EmailLink({ className, children }) {
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(""), 4000);
    return () => clearTimeout(timer);
  }, [note]);
  const copy = () => {
    const done = navigator.clipboard?.writeText(EMAIL) ?? Promise.reject();
    done.then(() => setNote("Email address copied"), () => setNote(EMAIL));
  };
  return (
    <>
      <a className={className} href={`mailto:${EMAIL}`} onClick={copy}>{note || children}</a>
      <span className="sr" role="status">{note}</span>
    </>
  );
}

// Opens another page of the site without a reload.
export function PageLink({ className = "button", ...props }) {
  return <Link className={className} viewTransition {...props} />;
}

export const Chips = ({ items, label }) => (
  <ul className="chips" aria-label={label}>{items.map((item) => <li key={item}>{item}</li>)}</ul>
);

export const Parts = ({ items }) => (
  <dl className="parts">{items.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
);

export const Bullets = ({ items }) => <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;
