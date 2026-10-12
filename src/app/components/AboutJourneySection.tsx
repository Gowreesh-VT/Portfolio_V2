"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// ─── Types ────────────────────────────────────────────────────────────────────
type JourneyItem = {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  nodeSide: "left" | "right"; // which side the NODE/DOT sits on
  nodeXPct: number;           // exact x% of container (varies for "random" feel)
};

// ─── Palette (site blue, matches the other sections) ───────────────────────────
const ACCENT = "#58a6ff";   // site blue
const ACCENT_2 = "#d2a8ff"; // soft lavender

// ─── Content ──────────────────────────────────────────────────────────────────
// Who I am — one statement; accent segments are highlighted in green.
const STATEMENT: { text: string; accent?: boolean }[] = [
  { text: "Born in 2007, writing code since 2023. I build" },
  { text: "both sides of the stack", accent: true },
  { text: "— React, Next.js and Node.js up front, MongoDB, REST APIs and TypeScript behind — and" },
  { text: "the cloud it runs on:", accent: true },
  { text: "AWS, Docker, CI/CD and Linux. One person," },
  { text: "the whole pipeline.", accent: true },
];

// Where I've been — chronological by start date.
// nodeSide = where the dot sits; card is always on the OPPOSITE side.
const journeyItems: JourneyItem[] = [
  {
    id: "e1", index: "01",
    title: "CS Academy, Erode", subtitle: "2018 — 2025",
    description: "Schooling. Completed secondary education with a core focus on computer science, physics, and mathematics.",
    tags: ["High School", "Basic Coding", "CS Foundations"],
    nodeSide: "right", nodeXPct: 73,
  },
  {
    id: "e4", index: "02",
    title: "Microsoft Innovations Club", subtitle: "Oct 2024 — Present",
    description: "Web Development Lead at VIT Chennai. Led architecture and development of the official website, admin portal, and event systems.",
    tags: ["React", "Next.js", "Firebase", "Leadership"],
    nodeSide: "left", nodeXPct: 27,
  },
  {
    id: "e2", index: "03",
    title: "VIT Chennai", subtitle: "2025 — 2029",
    description: "B.Tech in Computer Science Engineering. Active member of the coding club, organising hackathons, and shipping portals.",
    tags: ["Computer Science", "Algorithms", "Java", "Web Dev"],
    nodeSide: "right", nodeXPct: 75,
  },
  {
    id: "e3", index: "04",
    title: "IIT Madras", subtitle: "2025 — 2029",
    description: "Bachelor of Science, Data Science and Applications. Pursuing core data science, machine learning workflows, and database architectures.",
    tags: ["Data Science", "ML", "Python", "SQL"],
    nodeSide: "left", nodeXPct: 25,
  },
  {
    id: "e5", index: "05",
    title: "Turfingo", subtitle: "Dec 2025 — Present",
    description: "SDE Intern. Designed and developed multiple full-stack applications with responsive UI, auth, and multi-cloud deployments.",
    tags: ["React", "Next.js", "MongoDB", "MySQL", "Firebase"],
    nodeSide: "right", nodeXPct: 72,
  },
];

// ─── SVG path builder ─────────────────────────────────────────────────────────
// Builds a smooth S/zigzag cubic-bezier path through all node points.
// viewBox width = SVG_W, height = numItems * ROW_H
const SVG_W = 1000;
const ROW_H = 320; // CSS px per row (also SVG units — 1:1 in y axis)
const TOTAL_H = journeyItems.length * ROW_H;

function buildPath(): string {
  const cx = SVG_W / 2; // center x = 500
  // Node center coordinates in viewBox units
  const pts = journeyItems.map((item, i) => ({
    x: (item.nodeXPct / 100) * SVG_W,
    y: i * ROW_H + ROW_H / 2,
  }));

  let d = `M ${cx} 0`;

  pts.forEach((pt, i) => {
    const prevX = i === 0 ? cx : pts[i - 1].x;
    const prevY = i === 0 ? 0 : pts[i - 1].y;
    const midY = (prevY + pt.y) / 2;
    // Cubic bezier: hold prev-x until midpoint, then pull to node-x
    d += ` C ${prevX} ${midY} ${pt.x} ${midY} ${pt.x} ${pt.y}`;
  });

  // Tail back to center
  const last = pts[pts.length - 1];
  const midY = (last.y + TOTAL_H) / 2;
  d += ` C ${last.x} ${midY} ${cx} ${midY} ${cx} ${TOTAL_H}`;

  return d;
}

const PATH_D = buildPath();

// ─── Component ────────────────────────────────────────────────────────────────
export default function AboutJourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);

    const pathEl = pathRef.current;
    if (!pathEl || !trackRef.current) return;

    // ── Draw the S-curve as user scrolls ─────────────────────────────────────
    const pathLen = pathEl.getTotalLength();
    gsap.set(pathEl, { strokeDasharray: pathLen, strokeDashoffset: pathLen });

    gsap.to(pathEl, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: trackRef.current,
        start: "top 55%",
        end: "bottom 80%",
        scrub: true,
      },
    });

    // ── Statement words light up as you read down ───────────────────────────
    gsap.fromTo(".about-word",
      { opacity: 0.18 },
      {
        opacity: 1, stagger: 0.1, ease: "none",
        scrollTrigger: { trigger: ".about-statement", start: "top 78%", end: "bottom 45%", scrub: true },
      }
    );

    // ── Per-row reveal animations ─────────────────────────────────────────────
    const rows = gsap.utils.toArray<HTMLElement>(".journey-row");
    rows.forEach((row) => {
      const dot = row.querySelector(".journey-dot");
      const card = row.querySelector(".journey-card");
      const ghost = row.querySelector(".journey-ghost");
      const nodeIsRight = row.dataset.nodeSide === "right";
      // Card is on opposite side from node
      const cardFromX = nodeIsRight ? -20 : 20;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: row,
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });

      tl.fromTo(dot,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" }
      );
      tl.fromTo(card,
        { x: cardFromX, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        "-=0.2"
      );
      if (ghost) {
        tl.fromTo(ghost,
          { opacity: 0 },
          { opacity: 1, duration: 0.5 },
          "-=0.4"
        );
      }
    });
  }, { scope: sectionRef });


  // Dark sheet slides up over the end of the hero: it overlaps the hero by
  // the corner radius, so the rounded corners reveal cream behind them.
  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 -mt-6 md:-mt-8 w-full rounded-t-[24px] md:rounded-t-[32px] bg-[#09090b] text-[#f0ede8] py-28 md:py-36 overflow-hidden shadow-[0_-24px_60px_rgba(0,0,0,0.18)]"
    >

      {/* Ambient centre glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(88,166,255,0.035) 0%, transparent 70%)" }}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-16 relative z-10">

        {/* ── Section header ──────────────────────────────────────────────────── */}
        <div className="flex flex-col items-center text-center mb-14 md:mb-20">
          <p
            className="text-[11px] font-bold tracking-[0.3em] uppercase mb-4"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: ACCENT }}
          >
            [02] Story &amp; Journey
          </p>
          <h2
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(52px, 8vw, 110px)",
              lineHeight: 1,
            }}
          >
            Who I Am &amp; Where I&apos;ve Been
          </h2>
        </div>

        {/* ── Who I am: one statement ────────────────────────────────────────── */}
        <p
          className="about-statement font-serif max-w-[820px] mx-auto text-center mb-24 md:mb-32"
          style={{ fontSize: "clamp(21px, 2.4vw, 34px)", lineHeight: 1.35 }}
        >
          {STATEMENT.flatMap((seg, si) =>
            seg.text.split(" ").map((word, wi) => (
              <span
                key={`${si}-${wi}`}
                className="about-word"
                style={seg.accent ? { color: ACCENT } : undefined}
              >
                {word}{" "}
              </span>
            ))
          )}
        </p>

        {/* ── Where I've been: the journey ────────────────────────────────────── */}
        <p
          className="text-center text-[11px] tracking-[0.3em] uppercase text-[#f0ede8]/45 mb-6"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          — The Journey —
        </p>

        <div id="about-story">
          {/* ── Desktop timeline ────────────────────────────────────────────────── */}
          <div
            ref={trackRef}
            className="relative hidden sm:block"
            style={{ height: TOTAL_H }}
          >
            {/* SVG zigzag overlay */}
            <svg
              className="absolute inset-0 w-full pointer-events-none"
              style={{ height: TOTAL_H }}
              viewBox={`0 0 ${SVG_W} ${TOTAL_H}`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="zigGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f0ede8" />
                  <stop offset="45%" stopColor={ACCENT_2} />
                  <stop offset="100%" stopColor={ACCENT} />
                </linearGradient>
              </defs>

              {/* Ghost (dim) path — always visible as guide */}
              <path
                d={PATH_D}
                fill="none"
                stroke="rgba(240,237,232,0.07)"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Animated glowing path */}
              <path
                ref={pathRef}
                d={PATH_D}
                fill="none"
                stroke="url(#zigGrad)"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 5px rgba(88,166,255,0.55))" }}
              />
            </svg>

            {/* Journey rows — absolutely positioned */}
            {journeyItems.map((item, i) => {
              const isNodeRight = item.nodeSide === "right";
              // Card is on opposite side from node
              const cardOnRight = !isNodeRight;

              return (
                <div
                  key={item.id}
                  className="journey-row absolute w-full flex items-center"
                  data-node-side={item.nodeSide}
                  style={{ top: i * ROW_H, height: ROW_H }}
                >
                  {/* ── Ghost chapter number (behind card, outside it) ──────── */}
                  <div
                    className="journey-ghost absolute bottom-0 pointer-events-none select-none z-0"
                    style={{
                      [cardOnRight ? "right" : "left"]: 0,
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "clamp(90px, 13vw, 180px)",
                      lineHeight: 1,
                      color: "rgba(240,237,232,0.07)",
                      opacity: 0,
                    }}
                  >
                    {item.index}
                  </div>

                  {/* ── Node dot (sits exactly on the path kink) ───────────── */}
                  <div
                    className="journey-dot absolute z-20 w-4 h-4 rounded-full border-2 bg-[#09090b]"
                    style={{
                      left: `${item.nodeXPct}%`,
                      top: "50%",
                      transform: "translate(-50%, -50%)",
                      borderColor: ACCENT,
                      boxShadow: "0 0 16px rgba(88,166,255,0.7), 0 0 4px rgba(88,166,255,0.4)",
                      opacity: 0,
                    }}
                  />

                  {/* ── Card (opposite side from node) ─────────────────────── */}
                  <div
                    className="journey-card absolute top-1/2 -translate-y-1/2 z-10"
                    style={{
                      ...(cardOnRight
                        ? { right: 0, left: "auto" }
                        : { left: 0, right: "auto" }),
                      width: "45%",
                      opacity: 0,
                    }}
                  >
                    <JourneyCard item={item} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Mobile: stacked list with left border ───────────────────────────── */}
          <div className="sm:hidden flex flex-col gap-8 border-l-2 border-white/10 pl-6">
            {journeyItems.map((item) => (
              <div key={item.id} className="relative">
                {/* Mobile dot */}
                <div
                  className="absolute -left-[31px] top-7 w-3 h-3 rounded-full border-2 bg-[#09090b]"
                  style={{ borderColor: ACCENT, boxShadow: "0 0 10px rgba(88,166,255,0.6)" }}
                />
                <JourneyCard item={item} />
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
function JourneyCard({ item }: { item: JourneyItem }) {
  return (
    <div className="group relative overflow-hidden bg-white/[0.03] border border-white/10 rounded-2xl p-6 md:p-8 hover:bg-white/[0.05] hover:border-white/15 transition-colors duration-300 backdrop-blur-sm">
      {/* Index + dates */}
      <div
        className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase mb-4"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        <span className="text-[#f0ede8]/45">{item.index}</span>
        <span style={{ color: ACCENT }}>{item.subtitle}</span>
      </div>

      {/* Title */}
      <h3
        className="leading-none mb-4 transition-colors duration-300 group-hover:text-[#58a6ff]"
        style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(30px, 3.5vw, 46px)" }}
      >
        {item.title}
      </h3>

      {/* Description */}
      <p className="text-[15px] leading-relaxed text-[#f0ede8]/75 mb-5">{item.description}</p>

      {/* Tags */}
      {item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] text-[#f0ede8]/65 px-2.5 py-1 rounded-md border border-white/15 bg-white/[0.04]"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
