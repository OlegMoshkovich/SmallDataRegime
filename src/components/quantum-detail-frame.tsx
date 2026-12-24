"use client";

import { useEffect, useRef } from "react";

function fontFaces() {
  const css: string[] = [];
  for (const sheet of document.styleSheets) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    const base = sheet.href;
    for (const rule of rules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      let text = rule.cssText;
      if (base) {
        text = text.replace(/url\((['"]?)([^'")]+)\1\)/g, (match, _quote: string, url: string) => {
          if (/^(data:|https?:|\/)/.test(url)) return match;
          return `url("${new URL(url, base).href}")`;
        });
      }
      css.push(text);
    }
  }
  return css.join("\n");
}

function applyAppFonts(frame: HTMLIFrameElement) {
  const doc = frame.contentDocument;
  if (!doc?.body) return;
  const root = getComputedStyle(document.documentElement);
  const sans = root.getPropertyValue("--font-geist-sans").trim() || "Geist";
  const mono = root.getPropertyValue("--font-geist-mono").trim() || '"Geist Mono"';
  let style = doc.getElementById("app-fonts");
  if (!style) {
    style = doc.createElement("style");
    style.id = "app-fonts";
    doc.body.appendChild(style);
  }
  style.textContent = `${fontFaces()}
    :root { --mono: ${mono}, "Geist Mono Fallback", ui-monospace, monospace; }
    html { font-size: ${root.fontSize}; }
    html, body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
    body, h1, h2, h3, p, li, td, th, label, .row, .find {
      font-family: ${sans}, "Geist Fallback", sans-serif;
      font-weight: 400;
    }
    .m, #lab button, #lab span, #cam button, #ctl button, #clock, .sl label, .sl output, .ck, .ch text, #side .sc text, #tags span, #tags button, .row span, #back, #side dt {
      font-family: ${mono}, "Geist Mono Fallback", ui-monospace, monospace;
      font-weight: 400;
      letter-spacing: -0.015rem;
    }
    body { font-size: 0.875rem; }
    #top h1, #side h2, #ctl h2, .sec h2, .find, #kp b {
      font-size: 1.25rem;
      font-weight: 300;
      letter-spacing: -0.03em;
      font-synthesis: none;
    }
    .m, #back, #top .m { font-size: 0.7rem; }
    #kp .m { font-size: 0.65rem; }
    #cam button, #ctl button, #side .bt button, #side .go {
      font-size: 0.75rem;
      text-transform: uppercase;
      min-height: 1.9375rem;
    }
    #lab button, #tags span, #tags button {
      font-size: 10px;
      text-transform: uppercase;
    }
    #lab span { font-size: 9px; text-transform: uppercase; }
    .row { font-size: 0.875rem; text-transform: none; letter-spacing: normal; }
    .row span, .sl output { font-size: 0.7rem; }
    #clock { font-size: 0.85rem; }
    #side { color: #020202; }
    #side h2 { font-size: 1.25rem; font-weight: 400; line-height: 1.4; letter-spacing: -0.03em; color: #020202; }
    #side h2#bh, #ctl h2, .sec h2 { font-family: ${mono}, "Geist Mono Fallback", ui-monospace, monospace; font-size: 0.7rem; font-weight: 400; line-height: 1.5; letter-spacing: -0.015rem; text-transform: uppercase; color: #FF5C00; margin: 0 0 12px; }
    #side p, #side li { font-size: 0.875rem; font-weight: 400; line-height: 1.625; color: #020202; }
    #side li { line-height: 1.428; }
    #side p.m { font-family: ${mono}, "Geist Mono Fallback", ui-monospace, monospace; font-size: 0.7rem; line-height: 1.5; color: #8a8380; letter-spacing: normal; text-transform: none; }
    #side h3.m { font-family: ${mono}, "Geist Mono Fallback", ui-monospace, monospace; font-size: 0.68rem; font-weight: 400; line-height: 1.5; color: #FF5C00; letter-spacing: normal; text-transform: uppercase; }
    #side dd, .row { font-size: 0.875rem; font-weight: 400; line-height: 1.428; color: #020202; }
    #side dt { font-size: 0.68rem; color: #8a8380; }
    #side b, strong { font-weight: 400; }
    #view, #ctl { background: #fff; }
    #ctl .bt button, #flt button { color: #0c0a09; background: #fff; }
    #ctl .bt button[aria-pressed="true"], #flt button[aria-pressed="true"] {
      color: #fff;
      background: #d14a10;
      border-color: #d14a10;
    }
    #cam button[aria-pressed="true"] { color: #fff; background: #0c0a09; border-color: #0c0a09; }
  `;
}

export function QuantumDetailFrame() {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const apply = () => applyAppFonts(el);
    el.addEventListener("load", apply);
    if (el.contentDocument?.readyState === "complete") apply();
    return () => el.removeEventListener("load", apply);
  }, []);

  return (
    <iframe
      ref={frame}
      title="İskenderun Quantum detailed twin"
      src="/quantum-twin/detail.html?v=seckicker"
      className="h-[calc(100svh-7.5rem)] w-full border-0"
    />
  );
}
