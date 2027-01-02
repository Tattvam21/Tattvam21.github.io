import { useEffect, useRef, useState } from "react";
import { EMAIL, PageLink, RESUME, SectionLink } from "./components.jsx";

const places = [
  ["Projects", "#projects"], ["Experience", "#experience"], ["Education and awards", "#education"], ["Skills", "#skills"], ["Contact", "#contact"],
  ["Finance Operations AI Suite", "/finance/"], ["Retail Data Analyst Agent", "/retail/"], ["Legal Research Assistant", "/legal/"], ["Heavy rainfall nowcasting", "/rainfall/"], ["AI Persona Engine", "/persona/"], ["How I worked at Forestallers", "/internship/"],
  ["Resume (PDF)", RESUME], ["GitHub", "https://github.com/Tattvam21"], ["LinkedIn", "https://www.linkedin.com/in/tattvam-kajavadara"], ["Email", `mailto:${EMAIL}`],
];

// Jump to anything on the site. On a phone this is also the menu.
export default function Search() {
  const box = useRef(null), list = useRef(null);
  const [text, setText] = useState("");
  const open = () => { setText(""); box.current.showModal(); };
  const close = () => box.current.close();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      if (box.current.open) close(); else open();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const found = places.filter(([name]) => name.toLowerCase().includes(text.trim().toLowerCase()));
  return (
    <>
      <button type="button" className="tool" onClick={open}><span className="wide-only">Search</span><span className="narrow-only">Menu</span></button>
      <dialog ref={box} className="search" aria-label="Search this site" data-lenis-prevent onClick={(e) => { if (e.target === box.current) close(); }}>
        <form onSubmit={(e) => { e.preventDefault(); list.current.querySelector("a")?.click(); }}>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search" aria-label="Search" />
          <button type="button" className="tool" onClick={close}>Close</button>
        </form>
        <ul ref={list}>
          {found.map(([name, to]) => (
            <li key={name}>
              {to[0] === "#" ? <SectionLink to={to.slice(1)} onClick={close}>{name}</SectionLink>
                : to.endsWith("/") ? <PageLink className="" to={to}>{name}</PageLink>
                : <a href={to} target={to === RESUME ? "_blank" : undefined} rel="noopener" onClick={close}>{name}</a>}
            </li>
          ))}
          {!found.length && <li className="none">Nothing matches. Try “rain” or “resume”.</li>}
        </ul>
      </dialog>
    </>
  );
}
