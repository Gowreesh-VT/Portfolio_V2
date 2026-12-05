"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { soundManager } from "../utils/SoundEffects";

const HEY = "hey";
const NAME = "I'm Gowreesh";
const ROLE_LINES = ["i build and ship things", "full-stack, devops, cloud"];

/** The middle beat: the blob takes a new shape for each word. */
const VERBS = [
  { word: "i design.", shape: { width: 54, height: 54, borderRadius: 12, backgroundColor: "#1d1aff" } },
  { word: "i build.", shape: { width: 120, height: 34, borderRadius: 17, backgroundColor: "#ff4d3d" } },
  { word: "i ship.", shape: { width: 62, height: 62, borderRadius: 31, backgroundColor: "#7c5cff" } },
];

/** Colours for the finale burst and the dots that stay in orbit. */
const SPARKS = ["#1fd46c", "#7c5cff", "#ff4d3d", "#f0ede8", "#1fd46c", "#7c5cff", "#ff4d3d", "#f0ede8"];
const ORBIT = ["#7c5cff", "#ff4d3d", "#f0ede8"];

/** Faint code symbols drifting in the background: [symbol, left %, top %, size px]. */
const GLYPHS: [string, number, number, number][] = [
  ["{ }", 12, 18, 22], ["</>", 82, 14, 20], ["=>", 22, 72, 18], ["#", 74, 66, 24],
  ["$_", 8, 46, 18], ["&&", 90, 42, 18], ["[ ]", 34, 12, 16], ["//", 64, 84, 20],
];

const BLOB_DOT = 22;
const BLOB_CARD = { w: 112, h: 54 };
const BLOB_ORB = 50;

/** Splits a string into per-letter spans so GSAP can type it in. */
const Letters = ({ text, className }: { text: string; className: string }) => (
  <>
    {text.split("").map((ch, i) => (
      <span key={i} className={`${className} inline-block`} style={{ opacity: 0 }}>
        {ch === " " ? " " : ch}
      </span>
    ))}
  </>
);

/** Locks page scroll while the intro is on screen (Lenis listens for the event). */
const setScrollLock = (locked: boolean) => {
  document.documentElement.style.overflow = locked ? "hidden" : "";
  document.documentElement.dataset.scrollLocked = locked ? "true" : "";
  window.dispatchEvent(new CustomEvent("scroll-lock-change", { detail: locked }));
};

interface IntroOverlayProps {
  /** Fired once the exit wipe has covered the screen — start the hero reveal here. */
  onEnter: () => void;
}

export default function IntroOverlay({ onEnter }: IntroOverlayProps) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const exiting = useRef(false);
  const idleRef = useRef<gsap.core.Animation[]>([]);
  const flipRef = useRef<gsap.core.Timeline | null>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      // Returning visitors skip the intro (the inline script in layout.tsx
      // already hid the overlay before first paint).
      if (document.documentElement.classList.contains("intro-seen")) {
        setDone(true);
        return;
      }
      sessionStorage.setItem("introAnimationPlayed", "true");

      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
      setScrollLock(true);

      gsap.set("#intro-blob", { xPercent: -50, yPercent: -50, transformOrigin: "50% 100%" });

      const tl = gsap.timeline({ delay: 0.35, onComplete: startIdle });
      tlRef.current = tl;

      // ── Beat 1: the dot drops in and says hey ──────────────────────────
      tl.fromTo(
        "#intro-blob",
        { y: -160, opacity: 0, scaleX: 0.8, scaleY: 1.25 },
        { y: 0, opacity: 1, duration: 0.42, ease: "power2.in" }
      )
        .to("#intro-blob", { scaleX: 1.4, scaleY: 0.65, duration: 0.07, ease: "power1.out" })
        .to("#intro-blob", { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1, 0.35)" })
        .fromTo(
          ".intro-hey-char",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.3, stagger: 0.06, ease: "back.out(2.4)" },
          "<"
        )
        .fromTo(
          "#intro-bang",
          { opacity: 0, y: 10, scale: 0.4 },
          { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(3)" },
          "-=0.15"
        )

        // Little hop — anticipation before the transformation
        .to("#intro-blob", { scaleX: 1.25, scaleY: 0.75, duration: 0.1, ease: "power1.out" }, "+=0.35")
        .to("#intro-blob", { y: -70, scaleX: 0.55, scaleY: 0.7, duration: 0.3, ease: "power2.out" })
        .to("#intro-hey", { opacity: 0, y: -8, duration: 0.2, ease: "power1.in" }, "<0.05")
        .to("#intro-blob", { y: 0, scaleX: 1, scaleY: 1, duration: 0.28, ease: "power2.in" })

        // ── Beat 2: the dot stretches into a card — "I'm Gowreesh" ──────────
        .to("#intro-blob", {
          width: BLOB_CARD.w,
          height: BLOB_CARD.h,
          borderRadius: 9,
          duration: 0.5,
          ease: "back.out(1.7)",
        })
        .fromTo("#shape-panel", { xPercent: -100 }, { xPercent: 0, duration: 0.45, ease: "power3.out" }, "<0.05")
        .fromTo("#shape-moon", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(2)" }, "<0.08")
        .fromTo("#shape-wedge", { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(2)" }, "<0.06")
        .fromTo("#shape-dot", { scale: 0, x: 0, y: -22 }, { scale: 1, duration: 0.4, ease: "back.out(2.5)" }, "<0.06")
        .fromTo(
          ".intro-name-char",
          { opacity: 0, y: 8, scale: 0.6 },
          { opacity: 1, y: 0, scale: 1, duration: 0.28, stagger: 0.045, ease: "back.out(2)" },
          "<"
        )

        // Shapes shuffle around inside the card
        .to("#shape-dot", { x: -14, y: 4, duration: 0.45, ease: "power3.inOut" }, "+=0.1")
        .to("#shape-wedge", { rotate: 35, x: -6, duration: 0.45, ease: "power3.inOut" }, "<")
        .to("#shape-panel", { xPercent: 20, duration: 0.45, ease: "power3.inOut" }, "<")
        .to("#shape-dot", { x: -26, y: 14, duration: 0.4, ease: "power3.inOut" }, "+=0.05")
        .to("#shape-moon", { x: 8, duration: 0.4, ease: "power3.inOut" }, "<")

        // ── Beat 3: one shape per verb ─────────────────────────────────────
        .to(".intro-shape", { opacity: 0, duration: 0.18 }, "+=0.35")
        .to("#intro-name", { opacity: 0, y: -6, duration: 0.2 }, "<")
        .set("#intro-blob", { transformOrigin: "50% 50%" });

      VERBS.forEach(({ shape }, i) => {
        const word = `#intro-verb-${i}`;
        tl.to("#intro-blob", { ...shape, rotate: (i + 1) * 180, duration: 0.55, ease: "back.out(1.8)" })
          .fromTo(word, { opacity: 0, y: 14, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.3, ease: "power2.out" }, "<0.08")
          .to(word, { opacity: 0, y: -12, filter: "blur(6px)", duration: 0.22, ease: "power1.in" }, "+=0.35");
      });

      tl
        // ── Beat 4: it all collapses into a glossy orb ──────────────────────
        .to(
          "#intro-blob",
          {
            width: BLOB_ORB,
            height: BLOB_ORB,
            borderRadius: BLOB_ORB / 2,
            backgroundColor: "#1fd46c",
            rotate: 720,
            duration: 0.55,
            ease: "back.inOut(2)",
          }
        )
        .set("#intro-blob", { rotate: 0, transformOrigin: "50% 100%" })
        .to("#intro-gloss", { opacity: 1, duration: 0.35 }, "<0.15")
        .fromTo(
          "#intro-smile",
          { opacity: 0, x: -16, rotate: -50 },
          { opacity: 1, x: 0, rotate: 0, duration: 0.7, ease: "back.out(2.2)" },
          "-=0.1"
        )

        // ── Beat 5: what I do + the way in ──────────────────────────────────
        .fromTo(
          ".intro-role-line",
          { opacity: 0, y: 10, filter: "blur(6px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, stagger: 0.15, ease: "power2.out" },
          "-=0.35"
        )
        .fromTo(
          "#intro-enter",
          { opacity: 0, scale: 0.7 },
          { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.2)" },
          "-=0.25"
        )
        .fromTo("#intro-mute", { opacity: 0 }, { opacity: 1, duration: 0.5 }, "<0.1")

        // ── Beat 6: celebration — ring, burst, wink, dots fall into orbit ───
        .to("#intro-blob", { scale: 1.18, duration: 0.18, ease: "power2.out" }, "+=0.1")
        .fromTo(
          "#intro-ring",
          { scale: 1, opacity: 0.9 },
          { scale: 4, opacity: 0, duration: 0.9, ease: "power2.out", immediateRender: false },
          "<"
        )
        .fromTo(
          ".intro-spark",
          { x: 0, y: 0, scale: 1, opacity: 1 },
          {
            x: (i) => Math.cos((i / SPARKS.length) * Math.PI * 2) * 86,
            y: (i) => Math.sin((i / SPARKS.length) * Math.PI * 2) * 86,
            scale: 0,
            duration: 0.85,
            ease: "power2.out",
            immediateRender: false,
          },
          "<"
        )
        .to("#intro-blob", { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }, "<0.18")
        .to("#intro-eye-right", { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.1, repeat: 1, yoyo: true }, "<0.15")
        .fromTo(
          ".intro-orbit-dot",
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4, stagger: 0.1, ease: "back.out(3)" },
          "<"
        );

      // Background symbols fade in early, then keep drifting
      tl.fromTo(".intro-glyph", { opacity: 0, scale: 0.4 }, { opacity: 0.16, scale: 1, duration: 0.8, stagger: 0.18, ease: "back.out(2)" }, 0.6);

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) tl.progress(1);
      else
        gsap.utils.toArray<HTMLElement>(".intro-glyph").forEach((glyph, i) => {
          gsap.to(glyph, {
            y: i % 2 ? 22 : -22,
            rotate: i % 2 ? -14 : 14,
            duration: 2.4 + (i % 3) * 0.6,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        });

      function startIdle() {
        if (reducedMotion) return;
        idleRef.current = [
          gsap.to("#intro-blob", { y: -5, duration: 1.6, ease: "sine.inOut", repeat: -1, yoyo: true }),
          gsap.to("#intro-orbit", { rotate: 360, duration: 9, ease: "none", repeat: -1 }),
          gsap
            .timeline({ repeat: -1, repeatDelay: 2.6, delay: 1.4 })
            .to(".intro-eye", { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.09, repeat: 1, yoyo: true }),
        ];
      }
    },
    { scope: root }
  );

  /** Clicking anywhere (or any key) during the animation jumps straight to the gate. */
  const skipToGate = () => {
    const tl = tlRef.current;
    if (tl && tl.progress() < 1) tl.progress(1);
  };

  /** True once the intro has settled and the orb is free to react. */
  const canReact = () =>
    !exiting.current &&
    tlRef.current?.progress() === 1 &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** The orb's face looks towards the cursor. */
  const lookAt = (e: React.PointerEvent) => {
    const blob = document.getElementById("intro-blob");
    if (!blob || !canReact()) return;
    const rect = blob.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const reach = Math.min(1, Math.hypot(dx, dy) / 160);
    const angle = Math.atan2(dy, dx);
    gsap.to(".intro-face", {
      x: Math.cos(angle) * 5 * reach,
      y: Math.sin(angle) * 4 * reach,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  /** The orb perks up while the enter button is hovered. */
  const setExcited = (excited: boolean) => {
    if (!canReact()) return;
    gsap.to("#intro-blob", {
      scale: excited ? 1.25 : 1,
      duration: 0.6,
      ease: "elastic.out(1, 0.4)",
      overwrite: "auto",
    });
    gsap.to("#intro-orbit", { scale: excited ? 1.35 : 1, duration: 0.4, ease: "back.out(2)" });
  };

  /** Easter egg: clicking the orb makes it do a flip. */
  const flip = () => {
    if (!canReact() || flipRef.current?.isActive()) return;
    soundManager.playHover();
    flipRef.current = gsap
      .timeline()
      .set("#intro-blob", { transformOrigin: "50% 50%" })
      .to("#intro-blob", { yPercent: -160, rotate: 180, duration: 0.32, ease: "power2.out" })
      .to("#intro-blob", { yPercent: -50, rotate: 360, duration: 0.32, ease: "power2.in" })
      .set("#intro-blob", { rotate: 0, transformOrigin: "50% 100%" })
      .to("#intro-blob", { scaleX: 1.3, scaleY: 0.72, duration: 0.08 })
      .to("#intro-blob", { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1, 0.35)" });
  };

  const enter = (withSound: boolean) => {
    if (exiting.current) return;
    exiting.current = true;

    soundManager.setEnabled(withSound);
    soundManager.playClick();
    soundManager.playWhoosh();
    skipToGate();

    const blob = document.getElementById("intro-blob");
    if (!blob) return;
    flipRef.current?.progress(1).kill();
    gsap.killTweensOf(blob);
    idleRef.current.forEach((animation) => animation.kill());

    // The orb turns cream, then a full-screen clip-path circle grows out of
    // its centre. Clip-path re-rasterises every frame, so the edge stays crisp
    // (scaling the 50px orb itself would blur it).
    const rect = blob.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const coverRadius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );
    const circle = (r: number) => `circle(${r}px at ${cx}px ${cy}px)`;

    gsap
      .timeline({
        onComplete: () => {
          setScrollLock(false);
          setDone(true);
        },
      })
      .to(["#intro-copy", "#intro-mute"], { opacity: 0, y: 8, duration: 0.25, ease: "power2.in" })
      .to("#intro-orbit", { scale: 0, opacity: 0, duration: 0.3, ease: "back.in(2)" }, "<")
      .to(["#intro-gloss", "#intro-smile"], { opacity: 0, duration: 0.2 }, "<")
      // Anticipation: the orb squashes around its centre and turns cream
      .to(blob, { transformOrigin: "50% 50%", scaleX: 1.2, scaleY: 0.82, duration: 0.14, ease: "power2.out" }, "<")
      .to(blob, { backgroundColor: "#f0ede8", duration: 0.25 }, "<")
      .to(blob, { scaleX: 1, scaleY: 1, duration: 0.14, ease: "power2.in" })
      // Hand off to the wipe at exactly the orb's size, then grow to cover
      .set("#intro-wipe", { clipPath: circle(BLOB_ORB / 2), visibility: "visible" })
      .set(blob, { opacity: 0 })
      .to("#intro-wipe", { clipPath: circle(coverRadius), duration: 0.85, ease: "expo.inOut" })
      .call(onEnter, [], "-=0.2")
      .to(root.current, { opacity: 0, duration: 0.35, ease: "power1.out" });
  };

  if (done) return null;

  return (
    <div
      id="intro-overlay"
      ref={root}
      onPointerDown={skipToGate}
      onKeyDown={skipToGate}
      onPointerMove={lookAt}
      className="fixed inset-0 z-[60] overflow-hidden bg-[#0a0a0a] font-sans text-[#f0ede8] select-none"
      role="dialog"
      aria-label="Welcome"
    >
      {/* Drifting background symbols */}
      {GLYPHS.map(([symbol, left, top, size]) => (
        <span
          key={symbol}
          aria-hidden
          className="intro-glyph pointer-events-none absolute font-mono text-[#f0ede8]"
          style={{ left: `${left}%`, top: `${top}%`, fontSize: size, opacity: 0 }}
        >
          {symbol}
        </span>
      ))}

      {/* Stage — everything lives around the blob's centre point */}
      <div className="absolute left-1/2 top-[44%] -translate-x-1/2">
        {/* Finale ring, burst and orbit — all centred on the blob */}
        <div
          id="intro-ring"
          className="pointer-events-none absolute rounded-full border border-[#1fd46c]"
          style={{ width: BLOB_ORB, height: BLOB_ORB, left: -BLOB_ORB / 2, top: -BLOB_ORB / 2, opacity: 0 }}
        />
        {SPARKS.map((color, i) => (
          <span
            key={i}
            className="intro-spark pointer-events-none absolute -left-1 -top-1 h-2 w-2 rounded-full"
            style={{ backgroundColor: color, opacity: 0 }}
          />
        ))}
        <div id="intro-orbit" className="pointer-events-none absolute left-0 top-0 h-0 w-0">
          {ORBIT.map((color, i) => (
            <div key={i} className="absolute" style={{ transform: `rotate(${(i * 360) / ORBIT.length - 90}deg)` }}>
              <span
                className="intro-orbit-dot absolute -top-[3px] left-[38px] h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: color, opacity: 0 }}
              />
            </div>
          ))}
        </div>

        {/* The shape-shifting blob: dot → card → shapes → orb */}
        <div
          id="intro-blob"
          onClick={flip}
          className="absolute left-0 top-0 cursor-pointer overflow-hidden"
          style={{
            width: BLOB_DOT,
            height: BLOB_DOT,
            borderRadius: BLOB_DOT / 2,
            backgroundColor: "#1d1aff",
            opacity: 0,
            willChange: "transform",
          }}
        >
          {/* Card shapes */}
          <div id="shape-panel" className="intro-shape absolute inset-y-0 left-0 w-1/2 bg-[#7c5cff]" />
          <div
            id="shape-moon"
            className="intro-shape absolute rounded-full bg-[#0c0a4a]"
            style={{ width: 42, height: 42, left: -14, top: -6 }}
          />
          <div
            id="shape-wedge"
            className="intro-shape absolute bg-[#ff4d3d]"
            style={{ width: 30, height: 30, right: 2, bottom: -4, clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
          />
          <div
            id="shape-dot"
            className="intro-shape absolute rounded-full bg-[#1fd46c]"
            style={{ width: 20, height: 20, left: 62, top: 22 }}
          />

          {/* Orb gloss + smile */}
          <div
            id="intro-gloss"
            className="absolute inset-0 rounded-full"
            style={{
              opacity: 0,
              background:
                "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.45) 12%, transparent 34%), radial-gradient(circle at 50% 45%, transparent 38%, rgba(0,45,20,0.55) 78%, rgba(0,20,8,0.85) 100%)",
              boxShadow: "inset -4px -6px 10px rgba(0,30,12,0.45)",
            }}
          />
          <svg id="intro-smile" viewBox="0 0 50 50" className="absolute inset-0 h-full w-full" style={{ opacity: 0 }}>
            <g className="intro-face">
              <circle className="intro-eye" cx="20" cy="21" r="2.4" fill="#06301a" />
              <circle id="intro-eye-right" className="intro-eye" cx="31" cy="21" r="2.4" fill="#06301a" />
              <path d="M16 28 Q25.5 36 35 28" fill="none" stroke="#06301a" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Text slot under the blob — the hey / name / role layers stack here */}
        <div className="absolute left-1/2 top-[48px] w-[340px] -translate-x-1/2 text-center">
          <p id="intro-hey" className="absolute inset-x-0 top-0 text-[17px] font-medium tracking-tight">
            <Letters text={HEY} className="intro-hey-char" />
            <span id="intro-bang" className="ml-1 inline-block" style={{ opacity: 0 }}>
              !
            </span>
          </p>

          <p id="intro-name" className="absolute inset-x-0 top-0 text-[15px] font-medium tracking-[0.14em]">
            <Letters text={NAME} className="intro-name-char" />
          </p>

          {VERBS.map(({ word }, i) => (
            <p
              key={word}
              id={`intro-verb-${i}`}
              className="pointer-events-none absolute inset-x-0 top-0 text-[17px] font-medium tracking-tight"
              style={{ opacity: 0 }}
            >
              {word}
            </p>
          ))}

          <div id="intro-copy" className="absolute inset-x-0 top-0 flex flex-col items-center">
            {ROLE_LINES.map((line) => (
              <p
                key={line}
                className="intro-role-line text-[15px] leading-[1.35] tracking-tight"
                style={{ opacity: 0 }}
              >
                {line}
              </p>
            ))}
            <button
              id="intro-enter"
              type="button"
              onClick={() => enter(true)}
              onPointerEnter={() => setExcited(true)}
              onPointerLeave={() => setExcited(false)}
              className="mt-5 flex cursor-pointer items-center gap-2 rounded-full bg-[#f0ede8] px-5 py-2 text-[13px] font-medium text-[#0a0a0a] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1fd46c]"
              style={{ opacity: 0 }}
            >
              come on in
              <span className="h-1.5 w-1.5 rounded-full bg-[#0a0a0a]" />
            </button>
          </div>
        </div>
      </div>

      {/* Exit wipe — revealed as a growing circle from the orb's centre */}
      <div id="intro-wipe" className="absolute inset-0 bg-[#f0ede8]" style={{ visibility: "hidden" }} />

      <button
        id="intro-mute"
        type="button"
        onClick={() => enter(false)}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 cursor-pointer text-[12px] text-[#f0ede8]/55 underline-offset-4 transition-colors hover:text-[#f0ede8] hover:underline"
        style={{ opacity: 0 }}
      >
        enter on mute
      </button>
    </div>
  );
}
