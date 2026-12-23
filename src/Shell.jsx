import { useEffect, useLayoutEffect } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { holdLinkedSection, settle, startSmoothScroll } from "./motion.js";

// What every page shares: the skip link and scrolling.
export default function Shell() {
  const { pathname } = useLocation();
  useEffect(startSmoothScroll, []);
  useLayoutEffect(settle, [pathname]);
  useEffect(holdLinkedSection, []);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
