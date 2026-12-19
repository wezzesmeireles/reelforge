/**
 * Legendas dinâmicas sincronizadas com os timestamps reais da narração.
 * - palavra por palavra, máx. 2 linhas, dentro da área segura do Reels
 * - destaque de termos-chave (vermelho = alerta, dourado = conceito-chave)
 */
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SAFE } from "../config/brand";
import { FONTS } from "../config/fonts";
import { TimelineData, Word } from "../lib/timeline";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

export type CaptionTerm = { words: string[]; tone: "alert" | "gold" };

type CapWord = Word & { color: string | null };
type Page = { words: CapWord[]; start: number; end: number };

/** Cores de destaque das legendas; cada vídeo pode trazer as suas. */
export type CaptionPalette = { gold: string; red: string };

const buildPages = (TIMELINE: TimelineData, TERMS: CaptionTerm[], PAL: CaptionPalette): Page[] => {
  const words: CapWord[] = TIMELINE.scenes.flatMap((s) => s.words.map((w) => ({ ...w, color: null as string | null })));
  // marca os termos (inclui sequências de várias palavras)
  for (let i = 0; i < words.length; i++) {
    for (const term of TERMS) {
      if (term.words.every((tw, k) => words[i + k] && norm(words[i + k].text) === norm(tw))) {
        term.words.forEach((_, k) => (words[i + k].color = term.tone === "alert" ? PAL.red : PAL.gold));
      }
    }
  }
  const MAX_CHARS = 28;
  const pages: Page[] = [];
  let cur: CapWord[] = [];
  const flush = () => {
    if (cur.length) pages.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  words.forEach((w, i) => {
    const len = cur.map((x) => x.text).join(" ").length;
    if (cur.length && len + w.text.length + 1 > MAX_CHARS) flush();
    cur.push(w);
    const prev = words[i + 1];
    const sentenceEnd = /[.!?]$/.test(w.text);
    const longPause = prev && prev.start - w.end > 0.28;
    if (sentenceEnd || (longPause && cur.length > 2) || (/[,:]$/.test(w.text) && len > 14)) flush();
  });
  flush();
  return pages;
};

const cache = new WeakMap<TimelineData, Page[]>();

export const Captions: React.FC<{ timeline: TimelineData; terms: CaptionTerm[]; top?: number; palette?: CaptionPalette }> = ({ timeline, terms, top = 1330, palette = { gold: COLORS.gold, red: COLORS.red } }) => {
  if (!cache.has(timeline)) cache.set(timeline, buildPages(timeline, terms, palette));
  const PAGES = cache.get(timeline)!;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const idx = PAGES.findIndex((p, i) => t >= p.start - 0.08 && t < Math.min(p.end + 0.45, PAGES[i + 1]?.start - 0.08 || Infinity));
  if (idx < 0) return null;
  const page = PAGES[idx];
  const inP = spring({ frame: frame - Math.round((page.start - 0.08) * fps), fps, config: { damping: 18, stiffness: 220 } });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top,
          left: SAFE.left,
          right: SAFE.right - 40,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignContent: "flex-start",
          gap: "4px 18px",
          fontFamily: FONTS.caption,
          fontWeight: 800,
          fontSize: 66,
          lineHeight: 1.12,
          letterSpacing: -0.5,
          opacity: inP,
          transform: `translateY(${(1 - inP) * 24}px)`,
        }}
      >
        {page.words.map((w, i) => {
          const active = t >= w.start - 0.02;
          const pop = spring({ frame: frame - Math.round(w.start * fps), fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
          const speaking = t >= w.start && t <= w.end + 0.05;
          const color = w.color ?? COLORS.white;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: active ? color : "rgba(255,255,255,.42)",
                transform: `scale(${active ? 0.92 + pop * 0.08 + (speaking && w.color ? 0.06 : 0) : 0.92}) translateY(${active ? (1 - pop) * 10 : 6}px)`,
                textShadow: "0 4px 18px rgba(0,0,0,.85), 0 0 2px rgba(0,0,0,.9)",
                WebkitTextStroke: "1.5px rgba(0,0,0,.35)",
                padding: w.color && active ? "0 10px" : 0,
                borderRadius: 12,
                background: w.color && active ? `${w.color}26` : "transparent",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
