"use client";

import { useEffect } from "react";

// The shorter print page may clamp the scroll position before WebKit
// reports the media change. Keep the last position measured on screen.
export function retainRecipePosition() {
  const page = document.scrollingElement;
  if (!page) return;
  const print = window.matchMedia("print");
  let top = page.scrollTop;
  let printing = false;
  const remember = () => {
    if (!printing && !print.matches) top = page.scrollTop;
  };
  const change = () => {
    if (printing && !print.matches && page.scrollTop < top) page.scrollTop = top;
    printing = print.matches;
  };
  window.addEventListener("beforeprint", remember);
  document.addEventListener("scroll", remember, { passive: true });
  print.addEventListener("change", change);
  return () => {
    window.removeEventListener("beforeprint", remember);
    document.removeEventListener("scroll", remember);
    print.removeEventListener("change", change);
  };
}

export default function RecipePrintPosition() {
  useEffect(retainRecipePosition, []);
  return null;
}
