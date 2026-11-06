"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { ActivityData, Day } from "../lib/activity";
import { GITHUB_USERNAME, LEETCODE_USERNAME } from "../lib/activity";

gsap.registerPlugin(ScrollTrigger);

const PALETTES = {
  github: ["rgba(255,255,255,0.05)", "#0e4429", "#006d32", "#26a641", "#39d353"],
  leetcode: ["rgba(255,255,255,0.05)", "#4a3410", "#7a5310", "#c27f12", "#ffa116"],
} as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};
const fmtNum = (n: number) => n.toLocaleString("en-US");

/* ───────────────────────── Heatmap ───────────────────────── */

type Tooltip = { x: number; y: number; text: string } | null;

function Heatmap({
  days,
  palette,
  unit,
}: {
  days: Day[];
  palette: readonly string[];
  unit: [string, string];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tooltip>(null);

  // Start scrolled to the most recent weeks on narrow screens
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  // Hide the tooltip on scroll so it never floats away from its cell
  useEffect(() => {
    if (!tip) return;
    const hide = () => setTip(null);
    const events = ["scroll", "wheel", "touchmove"] as const;
    events.forEach((ev) => window.addEventListener(ev, hide, { passive: true }));
    return () => events.forEach((ev) => window.removeEventListener(ev, hide));
  }, [tip]);

  // Month labels: put a label above the first week that starts in a new month
  const monthLabels = useMemo(() => {
    const labels: { col: number; label: string }[] = [];
    let last = -1;
    for (let i = 0; i < days.length; i += 7) {
      const m = Number(days[i].date.slice(5, 7)) - 1;
      if (m !== last) {
        labels.push({ col: i / 7, label: MONTHS[m] });
        last = m;
      }
    }
    // Drop a cramped first label
    if (labels.length > 1 && labels[1].col - labels[0].col < 3) labels.shift();
    return labels;
  }, [days]);

  const weeks = Math.ceil(days.length / 7);

  const onOver = (e: React.MouseEvent<HTMLDivElement>) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-date]");
    if (!cell) return setTip(null);
    const count = Number(cell.dataset.count);
    const r = cell.getBoundingClientRect();
    setTip({
      x: r.left + r.width / 2,
      y: r.top,
      text: `${count === 0 ? "No" : fmtNum(count)} ${count === 1 ? unit[0] : unit[1]} on ${fmtDate(cell.dataset.date!)}`,
    });
  };

  return (
    <div className="relative">
      <div
        ref={scrollRef}
        className="overflow-x-auto pb-2 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]"
        onMouseOver={onOver}
        onMouseLeave={() => setTip(null)}
      >
        {/* Cells grow to fill the card, but never shrink below 11px (then the row scrolls) */}
        <div className="flex gap-2" style={{ minWidth: weeks * 14 + 32 }}>
          {/* Weekday labels */}
          <div className="grid grid-rows-7 gap-[3px] pt-5 text-[9px] font-mono text-white/30 leading-none">
            {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
              <span key={i} className="flex items-center">{d}</span>
            ))}
          </div>
          <div className="flex-1 min-w-0">
            {/* Month labels */}
            <div className="relative h-5 text-[9px] font-mono text-white/40">
              {monthLabels.map((m) => (
                <span key={m.col} className="absolute top-0" style={{ left: `${(m.col / weeks) * 100}%` }}>
                  {m.label}
                </span>
              ))}
            </div>
            <div
              className="grid grid-rows-7 grid-flow-col gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
            >
              {days.map((d) => (
                <div
                  key={d.date}
                  data-date={d.date}
                  data-count={d.count}
                  className="hm-cell aspect-square max-h-[18px] w-full rounded-[3px] transition-[outline-color] outline outline-1 outline-transparent hover:outline-white/60"
                  style={{ background: palette[d.level] }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] font-mono text-white/40">
        <span className="mr-1">Less</span>
        {palette.map((c) => (
          <span key={c} className="w-[11px] h-[11px] rounded-[3px]" style={{ background: c }} />
        ))}
        <span className="ml-1">More</span>
      </div>

      {/* Portal to <body>: the card's backdrop-filter/transform would otherwise
          become the containing block for `position: fixed` and offset the tooltip. */}
      {tip &&
        createPortal(
          <div
            className="fixed z-[70] pointer-events-none -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-white text-black text-[11px] font-medium px-2.5 py-1.5 shadow-xl"
            style={{ left: tip.x, top: tip.y - 8 }}
          >
            {tip.text}
          </div>,
          document.body
        )}
    </div>
  );
}

/* ───────────────────────── Bits ───────────────────────── */

function Stat({ value, label, accent }: { value: string; label: string; accent: string }) {
  return (
    <div className="act-reveal flex flex-col gap-1 px-5 py-5 md:px-6 md:py-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
      <span
        className="leading-none tabular-nums"
        style={{ fontFamily: "var(--font-bebas-neue), sans-serif", fontSize: "clamp(34px, 4vw, 52px)", color: accent }}
      >
        {value}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">{label}</span>
    </div>
  );
}

function CardHeader({
  icon,
  title,
  href,
  handle,
  meta,
}: {
  icon: React.ReactNode;
  title: string;
  href: string;
  handle: string;
  meta: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white">
          {icon}
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm">{title}</h3>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] text-white/45 hover:text-[#58a6ff] transition-colors"
          >
            @{handle} ↗
          </a>
        </div>
      </div>
      <span className="font-mono text-[11px] text-white/50">{meta}</span>
    </div>
  );
}

const GithubIcon = (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

const CodeIcon = (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="m8 9-4 3 4 3m8-6 4 3-4 3M13.5 5l-3 14" />
  </svg>
);

function DifficultyBar({
  label,
  solved,
  total,
  color,
}: {
  label: string;
  solved: number;
  total: number;
  color: string;
}) {
  const pct = total ? Math.max(2, (solved / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-xs font-medium" style={{ color }}>{label}</span>
        <span className="font-mono text-[11px] text-white/50">
          <span className="text-white">{solved}</span> / {fmtNum(total)}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
        <div className="act-bar h-full rounded-full origin-left" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

/* ───────────────────────── Section ───────────────────────── */

export default function ActivityBoard({ data }: { data: ActivityData }) {
  const ref = useRef<HTMLElement>(null);
  const { github, leetcode } = data;

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".act-reveal",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: ref.current, start: "top 75%" },
        }
      );
      gsap.utils.toArray<HTMLElement>(".act-card").forEach((card) => {
        gsap.fromTo(
          card.querySelectorAll(".hm-cell"),
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.35,
            ease: "back.out(2)",
            stagger: { each: 0.0018 },
            scrollTrigger: { trigger: card, start: "top 80%" },
          }
        );
      });
      gsap.fromTo(
        ".act-bar",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: ".act-bar", start: "top 90%" },
        }
      );
    },
    { scope: ref }
  );

  const stats = [
    github && { value: fmtNum(github.total), label: "GitHub contributions · 1y", accent: "#39d353" },
    leetcode && { value: fmtNum(leetcode.solved.all), label: "LeetCode problems solved", accent: "#ffa116" },
    github && { value: `${github.longestStreak}d`, label: "Longest commit streak", accent: "#f0ede8" },
    leetcode?.contest
      ? { value: fmtNum(leetcode.contest.rating), label: `Contest rating · top ${leetcode.contest.topPercentage}%`, accent: "#58a6ff" }
      : leetcode && { value: `${leetcode.activeDays}`, label: "LeetCode active days", accent: "#58a6ff" },
  ].filter(Boolean) as { value: string; label: string; accent: string }[];

  return (
    <section
      id="activity"
      ref={ref}
      className="relative w-full overflow-hidden bg-[#09090b] text-[#f0ede8] pt-12 pb-28 md:pb-36"
    >
      <div className="absolute -top-20 right-[-10%] w-[50vw] h-[50vw] max-w-[700px] max-h-[700px] rounded-full bg-[#39d353]/[0.05] blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-[-10%] w-[45vw] h-[45vw] max-w-[600px] max-h-[600px] rounded-full bg-[#ffa116]/[0.05] blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8">
        {/* Heading */}
        <div className="act-reveal flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-[#58a6ff] text-[10px] font-bold tracking-[0.25em] uppercase mb-4">
              [05] Activity · Live
            </p>
            <h2
              className="text-white leading-[0.9]"
              style={{ fontFamily: "var(--font-bebas-neue), sans-serif", fontSize: "clamp(48px, 6vw, 84px)" }}
            >
              Code, Every Day
            </h2>
          </div>
          <p className="text-white/55 text-sm md:text-base max-w-sm">
            A year of commits and problem-solving, pulled live from GitHub and LeetCode and refreshed every hour.
          </p>
        </div>

        {/* Stats */}
        {stats.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
            {stats.map((s) => (
              <Stat key={s.label} {...s} />
            ))}
          </div>
        )}

        <div className="flex flex-col gap-4 md:gap-6">
          {/* GitHub */}
          {github ? (
            <div className="act-card act-reveal rounded-3xl border border-white/[0.07] bg-white/[0.02] backdrop-blur-sm p-5 md:p-8">
              <CardHeader
                icon={GithubIcon}
                title="GitHub contributions"
                href={`https://github.com/${GITHUB_USERNAME}`}
                handle={GITHUB_USERNAME}
                meta={`${fmtNum(github.total)} in the last year${github.currentStreak ? ` · ${github.currentStreak}-day streak` : ""}`}
              />
              <Heatmap days={github.days} palette={PALETTES.github} unit={["contribution", "contributions"]} />
            </div>
          ) : (
            <Fallback label="GitHub" href={`https://github.com/${GITHUB_USERNAME}`} />
          )}

          {/* LeetCode */}
          {leetcode ? (
            <div className="act-card act-reveal rounded-3xl border border-white/[0.07] bg-white/[0.02] backdrop-blur-sm p-5 md:p-8">
              <CardHeader
                icon={CodeIcon}
                title="LeetCode submissions"
                href={`https://leetcode.com/u/${LEETCODE_USERNAME}/`}
                handle={LEETCODE_USERNAME}
                meta={`${fmtNum(leetcode.total)} submissions · ${leetcode.activeDays} active days`}
              />
              <div className="grid lg:grid-cols-[1fr_260px] gap-8 lg:gap-10 items-start">
                <div className="min-w-0">
                  <Heatmap days={leetcode.days} palette={PALETTES.leetcode} unit={["submission", "submissions"]} />
                </div>
                <div className="flex flex-col gap-4 lg:border-l lg:border-white/[0.07] lg:pl-10">
                  <div className="flex items-baseline gap-2">
                    <span
                      className="text-white leading-none"
                      style={{ fontFamily: "var(--font-bebas-neue), sans-serif", fontSize: 44 }}
                    >
                      {leetcode.solved.all}
                    </span>
                    <span className="font-mono text-[11px] text-white/45">
                      / {fmtNum(leetcode.available.all)} solved
                    </span>
                  </div>
                  <DifficultyBar label="Easy" solved={leetcode.solved.easy} total={leetcode.available.easy} color="#1cbaba" />
                  <DifficultyBar label="Medium" solved={leetcode.solved.medium} total={leetcode.available.medium} color="#ffb700" />
                  <DifficultyBar label="Hard" solved={leetcode.solved.hard} total={leetcode.available.hard} color="#f63737" />
                  {leetcode.contest && (
                    <p className="font-mono text-[11px] text-white/45 pt-1">
                      {leetcode.contest.attended} contests · max streak {leetcode.maxStreak}d
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <Fallback label="LeetCode" href={`https://leetcode.com/u/${LEETCODE_USERNAME}/`} />
          )}
        </div>
      </div>
    </section>
  );
}

function Fallback({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="act-reveal flex items-center justify-between rounded-3xl border border-dashed border-white/10 p-6 text-white/60 hover:text-white hover:border-white/25 transition-colors"
    >
      <span className="text-sm">{label} activity is unavailable right now. View it on {label} instead.</span>
      <span aria-hidden>↗</span>
    </a>
  );
}
