"use client";

import React, { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Pipeline Stages ────────────────────────────────────────────────────────
// Colours step from the site blue (#58a6ff) to soft lavender (#d2a8ff).
const stages = [
  {
    id: "code",
    num: "01",
    title: "Code",
    description:
      "Where it all starts. React, Next.js, and TypeScript power the interfaces people actually touch — fast, typed, and pixel-perfect.",
    techs: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    color: "#58a6ff",
    rgb: "88,166,255",
  },
  {
    id: "build",
    num: "02",
    title: "Build",
    description:
      "Scalable APIs and databases behind the UI. Node.js, Express.js, and GraphQL handle backend flows; MongoDB and PostgreSQL store it.",
    techs: ["Node.js", "GraphQL", "PostgreSQL", "MongoDB"],
    color: "#77a7ff",
    rgb: "119,167,255",
  },
  {
    id: "test",
    num: "03",
    title: "Test",
    description:
      "Automated testing and DevOps practices that validate and prepare the codebase. Containers and pipelines make every release reproducible.",
    techs: ["Docker", "Kubernetes", "GitHub Actions", "CI/CD"],
    color: "#95a7ff",
    rgb: "149,167,255",
  },
  {
    id: "deploy",
    num: "04",
    title: "Deploy",
    description:
      "Production-grade infrastructure that scales without breaking. AWS, GCP, and Firebase environments provisioned via Terraform.",
    techs: ["AWS", "GCP", "Firebase", "Terraform"],
    color: "#b4a8ff",
    rgb: "180,168,255",
  },
  {
    id: "live",
    num: "05",
    title: "Live",
    description:
      "Delivered to users — monitored, fast, and always on. Prometheus, Grafana, and CloudWatch keep production environments observable.",
    techs: ["Vercel", "Prometheus", "Grafana", "CloudWatch"],
    color: "#d2a8ff",
    rgb: "210,168,255",
  },
];

const rgba = (rgb: string, a: number) => `rgba(${rgb},${a})`;

export default function TechStackSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const descRef = useRef<HTMLParagraphElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // ── Three.js background ────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09090b);
    scene.fog = new THREE.FogExp2(0x09090b, 0.035);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Everything we allocate, so cleanup can free it all
    const disposables: { dispose: () => void }[] = [];

    // ── Pipeline Geometry (CatmullRomCurve3) ─────────────────────────────
    const points = [
      new THREE.Vector3(0, 0, 10),
      new THREE.Vector3(5, 2, 0),
      new THREE.Vector3(15, -4, -15),
      new THREE.Vector3(5, -8, -30),
      new THREE.Vector3(-10, 0, -45),
      new THREE.Vector3(-25, 10, -60),
      new THREE.Vector3(-10, 20, -75),
      new THREE.Vector3(10, 10, -90),
      new THREE.Vector3(25, -5, -110),
      new THREE.Vector3(10, -15, -130),
      new THREE.Vector3(0, 0, -150),
    ];
    const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.6);
    const tubeGeo = new THREE.TubeGeometry(curve, 300, 2.5, 16, false);
    disposables.push(tubeGeo);

    // ── Flowing Energy Material (Shader) ──────────────────────────────────
    const tubeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x3b82f6) }, // Blue glow
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          // vUv.x is along tube length, vUv.y is around tube radius
          float flow = sin(vUv.x * 60.0 - uTime * 8.0) * 0.5 + 0.5;
          float lines = sin(vUv.y * 50.0) * 0.5 + 0.5;
          float intensity = flow * lines;
          // Soft edge glow to make it look like a tube
          float edge = pow(1.0 - abs(vUv.y - 0.5) * 2.0, 2.0);
          vec3 finalColor = uColor * (intensity * 1.5 + 0.5);
          gl_FragColor = vec4(finalColor, (intensity * 0.6 + 0.1) * edge);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    disposables.push(tubeMat);
    scene.add(new THREE.Mesh(tubeGeo, tubeMat));

    // Outer wireframe for structure
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x1e3a8a, wireframe: true, transparent: true, opacity: 0.15 });
    disposables.push(wireMat);
    scene.add(new THREE.Mesh(tubeGeo, wireMat));

    // ── Checkpoint rings, one per stage ──────────────────────────────────
    // Kept thin and translucent so they mark the stages without filling the screen.
    const rings: THREE.Mesh[] = [];
    const ringGeo = new THREE.TorusGeometry(3.2, 0.08, 16, 64);
    disposables.push(ringGeo);
    stages.forEach((stage, i) => {
      // 0.1, 0.3, 0.5, 0.7, 0.9 — centres of the 5 scroll zones
      const t = 0.1 + i * 0.2;
      const pt = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const ringMat = new THREE.MeshBasicMaterial({ color: stage.color, transparent: true, opacity: 0.55 });
      disposables.push(ringMat);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pt);
      ring.lookAt(pt.clone().add(tangent));
      scene.add(ring);
      rings.push(ring);
    });

    // ── Scroll → camera position along the curve ─────────────────────────
    let scrollProg = 0;
    let targetScroll = 0;
    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        scrollProg = self.progress;
      },
    });

    // ── Animation loop (only runs while the section is on screen) ────────
    const startTime = performance.now();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = (performance.now() - startTime) / 1000;

      tubeMat.uniforms.uTime.value = t;
      rings.forEach((ring) => {
        ring.rotation.z = t * 0.5;
      });

      // Smooth camera interpolation; stop short of the curve's end
      targetScroll += (scrollProg - targetScroll) * 0.08;
      const camT = Math.min(targetScroll * 0.98, 0.98);
      camera.position.copy(curve.getPointAt(camT));
      camera.position.x += Math.sin(t * 1.2) * 0.2;
      camera.position.y += Math.cos(t * 1.5) * 0.2;
      camera.lookAt(curve.getPointAt(Math.min(camT + 0.02, 1.0)));
      camera.rotation.z += Math.sin(t * 0.8) * 0.05;

      renderer.render(scene, camera);
    };
    const start = () => {
      if (!raf) tick();
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(section);

    // ── Resize ───────────────────────────────────────────────────────────
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      io.disconnect();
      st.kill();
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  // ── GSAP: entry, active stage tracking, connector packets ──────────────────
  useGSAP(
    () => {
      // All cards rise in together as the section arrives
      gsap.fromTo(
        ".ts-node",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 60%", toggleActions: "play none none reverse" },
        }
      );

      // Active stage follows scroll progress (only re-render when it changes)
      let current = 0;
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const idx = Math.min(Math.max(Math.floor(self.progress * stages.length), 0), stages.length - 1);
          if (idx !== current) {
            current = idx;
            setActiveIndex(idx);
          }
        },
      });

      // Data packets flowing along the connectors
      const tl = gsap.timeline({ repeat: -1 });
      dotRefs.current.forEach((dot, i) => {
        if (!dot) return;
        tl.to(dot, { left: "100%", duration: 1.5, ease: "none" }, i * 0.8);
      });
    },
    { scope: sectionRef }
  );

  // Description cross-fades whenever the active stage changes
  useGSAP(
    () => {
      if (!descRef.current) return;
      gsap.fromTo(
        descRef.current,
        { opacity: 0, y: 10, filter: "blur(4px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "power2.out" }
      );
    },
    { dependencies: [activeIndex], scope: sectionRef }
  );

  const onNodeMove = (e: React.MouseEvent<HTMLDivElement>, i: number) => {
    const card = nodeRefs.current[i];
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Tilts card towards cursor
    gsap.to(card, {
      rotateY: x * 0.12,
      rotateX: -y * 0.12,
      transformPerspective: 600,
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const onNodeLeave = (i: number) => {
    const card = nodeRefs.current[i];
    if (!card) return;
    gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.5, ease: "power2.out" });
  };

  const active = stages[activeIndex];

  return (
    <section
      id="tech-stack"
      ref={sectionRef}
      className="relative"
      style={{ height: "300vh", background: "#09090b" }}
    >
      {/* ── Sticky viewport ─────────────────────────────────────────────── */}
      <div className="sticky top-0 w-full overflow-hidden" style={{ height: "100vh" }}>
        {/* Three.js canvas — the living background */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }} />

        {/* Vignette keeps edges dark and the cards readable */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: 1,
            background: "radial-gradient(circle at center, rgba(9,9,11,0.25) 25%, rgba(9,9,11,0.9) 100%)",
          }}
        />

        {/* ── Content layer ─────────────────────────────────────────────── */}
        <div className="absolute inset-0 flex flex-col pt-24 md:pt-28 pb-8" style={{ zIndex: 2 }}>
          {/* Section headline */}
          <div className="flex flex-col items-center text-center px-6">
            <p className="font-mono text-[#58a6ff] text-[11px] font-bold tracking-[0.3em] uppercase mb-3">
              [03] Tech Stack
            </p>
            <h2
              className="text-white leading-none"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(40px, 5.5vw, 76px)" }}
            >
              What I Use &amp; How I Build
            </h2>
          </div>

          {/* ── Desktop: pipeline row ─────────────────────────────────────── */}
          <div className="hidden md:flex items-center justify-center px-6 mt-auto">
            {stages.map((stage, i) => {
              const isActive = i === activeIndex;
              const isPast = i < activeIndex;

              return (
                <React.Fragment key={stage.id}>
                  <div
                    ref={(el) => { nodeRefs.current[i] = el; }}
                    className="ts-node relative flex-shrink-0 cursor-pointer"
                    style={{ opacity: 0, transformStyle: "preserve-3d" }}
                    onMouseMove={(e) => onNodeMove(e, i)}
                    onMouseLeave={() => onNodeLeave(i)}
                  >
                    <StageCard stage={stage} isActive={isActive} isPast={isPast} />
                  </div>

                  {/* Connection between nodes */}
                  {i < stages.length - 1 && (
                    <div
                      className="relative flex-shrink-0 flex items-center overflow-hidden"
                      style={{ width: "clamp(20px, 3vw, 48px)", height: "2px" }}
                    >
                      <div
                        className="absolute inset-0 transition-colors duration-500"
                        style={{
                          background:
                            i < activeIndex
                              ? `linear-gradient(90deg, ${stage.color}88, ${stages[i + 1].color}88)`
                              : "rgba(255,255,255,0.12)",
                        }}
                      />
                      {/* Travelling data packet */}
                      <div
                        ref={(el) => { dotRefs.current[i] = el; }}
                        className="absolute top-1/2 -translate-y-1/2"
                        style={{
                          width: "clamp(16px, 2.5vw, 28px)",
                          height: "1.5px",
                          left: "-30px",
                          background: `linear-gradient(90deg, transparent, ${stage.color}, ${stages[i + 1].color}, transparent)`,
                          boxShadow: `0 0 8px ${stage.color}`,
                        }}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* ── Mobile: vertical pipeline ─────────────────────────────────── */}
          <div className="md:hidden flex flex-col gap-2 px-5 mt-8">
            {stages.map((stage, i) => {
              const isActive = i === activeIndex;
              return (
                <div
                  key={stage.id}
                  className="ts-node rounded-xl border px-4 py-3 transition-[border-color,background] duration-500"
                  style={{
                    opacity: 0,
                    borderColor: isActive ? stage.color : "rgba(255,255,255,0.1)",
                    background: isActive ? rgba(stage.rgb, 0.1) : "rgba(9,9,11,0.7)",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] tracking-[0.15em]" style={{ color: stage.color }}>
                      {stage.num}
                    </span>
                    <h3
                      className="font-bebas leading-none text-[24px] transition-colors duration-500"
                      style={{ color: isActive ? stage.color : "rgba(255,255,255,0.85)" }}
                    >
                      {stage.title}
                    </h3>
                  </div>
                  <p className="font-mono text-[11.5px] mt-1.5 text-white/65">{stage.techs.join(" · ")}</p>
                </div>
              );
            })}
          </div>

          {/* ── Active stage description ──────────────────────────────────── */}
          <div className="text-center mt-6 md:mt-10 px-6 md:px-8 min-h-[4.5rem]">
            <p
              ref={descRef}
              className="font-sans text-white/80 mx-auto leading-relaxed text-[14px] md:text-[17px]"
              style={{ maxWidth: "600px" }}
            >
              {active.description}
            </p>
          </div>

          {/* Stage indicator */}
          <p
            className="hidden md:block font-mono text-[11px] tracking-[0.25em] uppercase text-center mt-auto transition-colors duration-500"
            style={{ color: active.color }}
          >
            Stage {active.num} / {active.title}
          </p>
        </div>
      </div>

      {/* Keyframe for the active pulse dot */}
      <style>{`
        @keyframes ping-dot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.8); opacity: 0.4; }
        }
      `}</style>
    </section>
  );
}

// ─── Desktop stage card ───────────────────────────────────────────────────────
function StageCard({
  stage,
  isActive,
  isPast,
}: {
  stage: (typeof stages)[number];
  isActive: boolean;
  isPast: boolean;
}) {
  return (
    <div
      className="relative rounded-2xl transition-[border-color,box-shadow,background] duration-500"
      style={{
        width: "clamp(150px, 15vw, 200px)",
        padding: "clamp(14px, 1.8vw, 22px)",
        background: isActive
          ? `radial-gradient(ellipse at 50% 0%, ${rgba(stage.rgb, 0.28)} 0%, rgba(9,9,11,0.95) 70%)`
          : "rgba(9,9,11,0.82)",
        border: `1px solid ${isActive ? stage.color : isPast ? rgba(stage.rgb, 0.35) : "rgba(255,255,255,0.12)"}`,
        boxShadow: isActive ? `0 0 28px ${rgba(stage.rgb, 0.3)}, 0 0 56px ${rgba(stage.rgb, 0.12)}` : "none",
        backdropFilter: "blur(14px)",
      }}
    >
      {/* Active pulse indicator */}
      {isActive && (
        <div
          className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full"
          style={{
            background: stage.color,
            boxShadow: `0 0 8px ${stage.color}, 0 0 16px ${stage.color}`,
            animation: "ping-dot 1.5s ease-in-out infinite",
          }}
        />
      )}

      <p className="font-mono mb-2 text-[11px] tracking-[0.18em]" style={{ color: stage.color }}>
        {stage.num}
      </p>

      <h3
        className="font-bebas leading-none mb-3.5 transition-colors duration-500"
        style={{
          fontSize: "clamp(26px, 2.6vw, 34px)",
          color: isActive ? stage.color : "rgba(255,255,255,0.9)",
        }}
      >
        {stage.title}
      </h3>

      <ul className="flex flex-col gap-1">
        {stage.techs.map((tech) => (
          <li
            key={tech}
            className="font-mono transition-colors duration-500"
            style={{
              fontSize: "clamp(11px, 0.95vw, 13px)",
              color: isActive ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.62)",
            }}
          >
            {tech}
          </li>
        ))}
      </ul>
    </div>
  );
}
