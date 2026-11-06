"use client";

import React, { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

const badges = [
  { id: 1, name: "AWS Educate Introduction to Generative AI", issuer: "Amazon Web Services", image: "https://images.credly.com/images/e50c657a-edd9-4c93-b1cf-2b6634b54abf/blob", url: "https://www.credly.com/badges/f201db70-adcf-4d37-ada0-5d636f4600a1/public_url" },
  { id: 2, name: "Analyze Speech and Language with Google APIs", issuer: "Google Cloud", image: "https://images.credly.com/images/b82729b9-8f1f-4362-8b71-fb08f2cea6c2/image.png", url: "https://www.credly.com/badges/2e8b5556-fac0-4078-b2e3-5660b4d4f879/public_url" },
  { id: 3, name: "App Engine: 3 Ways", issuer: "Google Cloud", image: "https://images.credly.com/images/3f7aa8de-4e83-4fc8-95a8-ff28ec3cdb61/blob", url: "https://www.credly.com/badges/9cdf56e2-c295-42a7-8d08-37c351e24eaa/public_url" },
  { id: 4, name: "Cloud Functions: 3 Ways", issuer: "Google Cloud", image: "https://images.credly.com/images/68d09678-1374-4c02-a021-13657a5431c7/blob", url: "https://www.credly.com/badges/894e2631-cbcc-4a04-94bd-15745fac4bcb/public_url" },
  { id: 5, name: "Develop GenAI Apps with Gemini and Streamlit", issuer: "Google Cloud", image: "https://images.credly.com/images/1dbef1bd-cdb0-40e1-bff4-8200448c3161/blob", url: "https://www.credly.com/badges/7595a2d0-d59e-42c2-9e03-1e2b09965b2f/public_url" },
  { id: 6, name: "Monitoring in Google Cloud", issuer: "Google Cloud", image: "https://images.credly.com/images/5a9654e8-37e5-4043-8a94-eeb0f98a2a9c/image.png", url: "https://www.credly.com/badges/4e5117ef-8db9-4583-ac5c-ac3ca9932b9a/public_url" },
  { id: 7, name: "Prompt Design in Vertex AI", issuer: "Google Cloud", image: "https://images.credly.com/images/cef82b2e-970a-4318-8e59-c3e26b7f5c19/image.png", url: "https://www.credly.com/badges/83d8be48-b17a-4d87-9432-f7517c51dfec/public_url" },
  { id: 8, name: "Build a Website on Google Cloud", issuer: "Google Cloud", image: "https://images.credly.com/images/cfcacbf1-1f76-40ad-be09-a5b057e31ebf/image.png", url: "https://www.credly.com/badges/b8bc331b-0826-477e-8e87-d9df4fbf3306/public_url" },
  { id: 9, name: "Cloud Speech API: 3 Ways", issuer: "Google Cloud", image: "https://images.credly.com/images/1e28665a-38ab-4569-bdcb-706cbcbd9b63/blob", url: "https://www.credly.com/badges/e4231447-9f7d-45c3-a5c4-cbd121a99544/public_url" },
  { id: 10, name: "Set Up a Google Cloud Network", issuer: "Google Cloud", image: "https://images.credly.com/images/189c5c31-67c6-4eae-87dc-3b8185a99043/image.png", url: "https://www.credly.com/badges/4b3b0501-21b3-4c1b-8fc7-fb31b576e526/public_url" },
  { id: 11, name: "App Building with AppSheet", issuer: "Google Cloud", image: "https://images.credly.com/images/cdd80963-5ccb-4981-b01c-5344a9a3e8df/image.png", url: "https://www.credly.com/badges/776ef4cc-417b-4838-9f15-dd80fa9b6ee7/public_url" },
  { id: 12, name: "Develop with Apps Script and AppSheet", issuer: "Google Cloud", image: "https://images.credly.com/images/c99de4cf-a2fe-4c34-9b38-43ea165ea0f4/image.png", url: "https://www.credly.com/badges/2a1310d7-6922-4aa6-9deb-4c5e86bd3351/public_url" },
  { id: 13, name: "Get Started with Dataplex", issuer: "Google Cloud", image: "https://images.credly.com/images/1aa38026-5e9d-45f5-becc-288601568ad5/image.png", url: "https://www.credly.com/badges/138de6ab-38c4-418b-856d-eb5c4a868d7d/public_url" },
  { id: 14, name: "Get Started with Google Workspace Tools", issuer: "Google Cloud", image: "https://images.credly.com/images/b104c89f-3aae-4594-8f54-38c645e43d07/blob", url: "https://www.credly.com/badges/25f8df79-e516-4adf-91fa-962b7f00ad01/public_url" },
  { id: 15, name: "Store, Process, and Manage Data on Google Cloud - Console", issuer: "Google Cloud", image: "https://images.credly.com/images/449ee94a-268c-4a6d-9983-0507fbdeaf46/image.png", url: "https://www.credly.com/badges/d9264504-7dd9-46a6-ad87-c623fb9354d7/public_url" },
  { id: 16, name: "Get Started with Looker", issuer: "Google Cloud", image: "https://images.credly.com/images/6f45928f-206d-4340-98fd-ef9605fd8606/image.png", url: "https://www.credly.com/badges/f90eae44-a8c6-44cb-9d4f-feab0049e0e0/public_url" },
  { id: 17, name: "Get Started with API Gateway", issuer: "Google Cloud", image: "https://images.credly.com/images/bb5df9eb-54d0-4671-bed3-efb034c0682d/blob", url: "https://www.credly.com/badges/14550c67-72cb-4e65-b5f3-0d6dbfea6e45/public_url" },
  { id: 18, name: "Get Started with Cloud Storage", issuer: "Google Cloud", image: "https://images.credly.com/images/88e2d83e-e9ab-4615-a98b-c8536869e4e6/blob", url: "https://www.credly.com/badges/18028e19-2182-4723-9fef-a8ed6af4c13d/public_url" },
  { id: 19, name: "Get Started with Pub/Sub", issuer: "Google Cloud", image: "https://images.credly.com/images/81d18a6f-00e5-42bf-83ca-c05f61b72f84/blob", url: "https://www.credly.com/badges/32df1846-3d35-4602-9809-5a55c0821374/public_url" },
  { id: 20, name: "Meta Full-Stack Engineer Certificate", issuer: "Coursera", image: "https://images.credly.com/images/997d4586-e7b2-4174-9c76-5c7304953e2c/image.png", url: "https://www.credly.com/badges/086f259b-45a8-4ee4-8472-efc57ef7e4e7/public_url" },
  { id: 21, name: "The Basics of Google Cloud Compute", issuer: "Google Cloud", image: "https://images.credly.com/images/7623fefd-ebbd-4d8f-a053-f41dca852d9e/image.png", url: "https://www.credly.com/badges/fa0ebf5c-b6f8-4584-980d-4235b40b7838/public_url" },
  { id: 22, name: "Meta Front-End Developer Professional Certificate", issuer: "Coursera", image: "https://images.credly.com/images/99da6577-cbee-4a69-9ee9-0680a44649de/blob", url: "https://www.credly.com/badges/d1f8e75f-8695-4f4b-a559-9dff5228d35e/public_url" },
  { id: 23, name: "GitHub Foundations", issuer: "GitHub", image: "https://images.credly.com/images/024d0122-724d-4c5a-bd83-cfe3c4b7a073/image.png", url: "https://www.credly.com/badges/0367b736-4d40-4024-bc7a-311b07103795/public_url" },
];

type Badge = (typeof badges)[number];

// Headline credentials shown large at the top
const FEATURED_IDS = [20, 22, 1, 23];

const ISSUERS: Record<string, { label: string; color: string }> = {
  "Google Cloud": { label: "Google Cloud", color: "#4285f4" },
  Coursera: { label: "Meta · Coursera", color: "#0866ff" },
  "Amazon Web Services": { label: "AWS", color: "#ff9900" },
  GitHub: { label: "GitHub", color: "#a371f7" },
};

const COLLAPSED_COUNT = 9;

function BadgeImage({ badge, size }: { badge: Badge; size: "lg" | "sm" }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={badge.image}
      alt={badge.name}
      loading="lazy"
      className={`object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] transition-transform duration-500 ${
        size === "lg" ? "w-28 h-28 md:w-32 md:h-32 group-hover:scale-110 group-hover:-rotate-3" : "w-14 h-14 group-hover:scale-110"
      }`}
    />
  );
}

function FeaturedCard({ badge }: { badge: Badge }) {
  const issuer = ISSUERS[badge.issuer];
  return (
    <a
      href={badge.url}
      target="_blank"
      rel="noopener noreferrer"
      className="cert-reveal group relative flex flex-col items-center text-center rounded-3xl border border-white/[0.07] bg-white/[0.02] px-5 pt-8 pb-6 overflow-hidden transition-colors duration-300 hover:border-white/20"
    >
      <div
        className="absolute inset-x-0 top-0 h-2/3 opacity-25 group-hover:opacity-50 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(60% 70% at 50% 25%, ${issuer?.color ?? "#58a6ff"}55, transparent 70%)` }}
      />
      <div className="relative mb-6">
        <BadgeImage badge={badge} size="lg" />
      </div>
      <span
        className="relative font-mono text-[10px] uppercase tracking-[0.18em] mb-2"
        style={{ color: issuer?.color ?? "#58a6ff" }}
      >
        {issuer?.label ?? badge.issuer}
      </span>
      <h3 className="relative text-[#f0ede8] font-semibold text-sm md:text-[15px] leading-snug">{badge.name}</h3>
      <span className="relative mt-4 font-mono text-[10px] uppercase tracking-widest text-white/35 group-hover:text-white/80 transition-colors">
        Verify ↗
      </span>
    </a>
  );
}

function BadgeRow({ badge }: { badge: Badge }) {
  const issuer = ISSUERS[badge.issuer];
  return (
    <motion.a
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      href={badge.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3 pr-4 hover:bg-white/[0.05] hover:border-white/15 transition-colors"
    >
      <div className="flex-shrink-0 w-[68px] h-[68px] rounded-xl bg-white/[0.04] flex items-center justify-center">
        <BadgeImage badge={badge} size="sm" />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-[#f0ede8] text-[13px] font-medium leading-snug line-clamp-2">{badge.name}</h4>
        <p className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-white/45">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: issuer?.color ?? "#58a6ff" }} />
          {issuer?.label ?? badge.issuer}
        </p>
      </div>
      <span className="text-white/20 group-hover:text-white/80 group-hover:translate-x-0.5 transition-all" aria-hidden>
        ↗
      </span>
    </motion.a>
  );
}

export default function CertificatesSection() {
  const containerRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<string>("All");
  const [expanded, setExpanded] = useState(false);

  const featured = FEATURED_IDS.map((id) => badges.find((b) => b.id === id)!).filter(Boolean);

  const filters = useMemo(() => {
    const counts = new Map<string, number>();
    badges.forEach((b) => counts.set(b.issuer, (counts.get(b.issuer) ?? 0) + 1));
    return [
      { key: "All", label: "All", count: badges.length },
      ...[...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([key, count]) => ({ key, label: ISSUERS[key]?.label ?? key, count })),
    ];
  }, []);

  const filtered = filter === "All" ? badges : badges.filter((b) => b.issuer === filter);
  const visible = expanded || filter !== "All" ? filtered : filtered.slice(0, COLLAPSED_COUNT);
  const hiddenCount = filtered.length - visible.length;

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".cert-reveal",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 75%" },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <section
      id="certificates"
      ref={containerRef}
      className="relative w-full overflow-hidden bg-[#09090b] text-[#f0ede8] pt-24 md:pt-32 pb-16"
    >
      <div className="absolute top-40 left-1/2 -translate-x-1/2 w-[70%] h-[40%] bg-[#58a6ff]/[0.07] blur-[140px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8">
        {/* Heading */}
        <div className="cert-reveal flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-[#58a6ff] text-[10px] font-bold tracking-[0.25em] uppercase mb-4">
              [04] Credentials
            </p>
            <h2
              className="text-white leading-[0.9]"
              style={{ fontFamily: "var(--font-bebas-neue), sans-serif", fontSize: "clamp(48px, 6vw, 84px)" }}
            >
              Certified &amp; Verified
            </h2>
          </div>
          <div className="flex gap-8 md:gap-10">
            {[
              { n: badges.length, l: "Badges" },
              { n: filters.length - 1, l: "Issuers" },
            ].map((s) => (
              <div key={s.l}>
                <div
                  className="text-white leading-none"
                  style={{ fontFamily: "var(--font-bebas-neue), sans-serif", fontSize: "clamp(40px, 4vw, 56px)" }}
                >
                  {s.n}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Featured */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-14">
          {featured.map((b) => (
            <FeaturedCard key={b.id} badge={b} />
          ))}
        </div>

        {/* Filters */}
        <div className="cert-reveal flex flex-wrap items-center gap-2 mb-6" role="tablist" aria-label="Filter by issuer">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.key)}
                className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active ? "text-black" : "text-white/60 hover:text-white bg-white/[0.04] border border-white/[0.08]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cert-filter-pill"
                    className="absolute inset-0 rounded-full bg-[#f0ede8]"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">
                  {f.label} <span className={active ? "text-black/50" : "text-white/35"}>{f.count}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visible.map((b) => (
            <BadgeRow key={b.id} badge={b} />
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
          {filter === "All" && (
            <button
              onClick={() => setExpanded((e) => !e)}
              className="rounded-full px-6 py-3 bg-[#f0ede8] text-black text-xs font-semibold uppercase tracking-widest hover:bg-white transition-colors cursor-pointer"
            >
              {expanded ? "Show less" : `Show all ${badges.length}`}
              {!expanded && hiddenCount > 0 && <span className="text-black/40"> · +{hiddenCount}</span>}
            </button>
          )}
          <a
            href="https://www.credly.com/users/gowreesh-vt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 border border-white/10 bg-white/[0.04] text-white/80 hover:text-white hover:bg-white/[0.08] text-xs font-mono uppercase tracking-widest transition-colors"
          >
            Credly profile ↗
          </a>
        </div>
      </div>
    </section>
  );
}
