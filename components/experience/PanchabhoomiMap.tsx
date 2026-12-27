"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ISLANDS } from "@/lib/data/islands";

const visuals: Record<string, { color: string; symbol: string; position: string; shape: string }> = {
  prithvi: { color: "#72c995", symbol: "✿", position: "left-[4%] top-[31%]", shape: "rounded-[45%_55%_38%_48%]" },
  jal: { color: "#62c9ed", symbol: "◒", position: "left-[25%] top-[5%]", shape: "rounded-[55%_45%_52%_38%]" },
  agni: { color: "#f49a63", symbol: "✧", position: "right-[25%] top-[5%]", shape: "rounded-[42%_58%_45%_55%]" },
  vayu: { color: "#b9a0f4", symbol: "❋", position: "right-[4%] top-[31%]", shape: "rounded-[55%_45%_40%_60%]" },
  akash: { color: "#e5ce7b", symbol: "✦", position: "left-1/2 bottom-[3%] -translate-x-1/2", shape: "rounded-[50%_50%_42%_45%]" },
};

export default function PanchabhoomiMap() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-[#17152f]/80 px-4 py-8 sm:px-8 sm:py-10">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_45%,rgba(112,87,159,.24),transparent_60%)]" />
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-[#D8B978]">The five elements</p>
        <h1 className="mt-3 text-3xl text-[#F3E9D2] sm:text-4xl">Panchabhoomi</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#C8BED8]">Five paths, five ways to explore. Choose an island and begin at your own pace.</p>
      </div>

      <div className="relative mx-auto mt-8 h-[31rem] max-w-4xl sm:h-[37rem]">
        <div className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#D8B978]/25 sm:h-72 sm:w-72" />
        <div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(216,185,120,.25),rgba(125,97,174,.1)_50%,transparent_72%)] blur-sm sm:h-52 sm:w-52" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <span className="block text-4xl text-[#EAD7A9]">ॐ</span>
          <span className="mt-1 block text-[0.55rem] tracking-[0.25em] text-[#B8A9D1]">THE INNER LIGHT</span>
        </div>

        {ISLANDS.map((island, index) => {
          const visual = visuals[island.slug];
          return (
            <motion.div
              key={island.slug}
              className={`absolute z-10 ${visual.position}`}
              initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: index * 0.1 }}
            >
              <Link
                href={`/island/${island.slug}`}
                className="group flex w-[6.1rem] flex-col items-center gap-2 text-center sm:w-36"
              >
                <motion.span
                  animate={reduceMotion ? undefined : { y: [0, -9, 0], rotate: [0, 2, 0] }}
                  transition={{ duration: 4.8 + index * 0.3, repeat: Infinity, ease: "easeInOut" }}
                  className={`relative flex h-[4.5rem] w-[5.5rem] items-center justify-center border border-white/25 bg-gradient-to-br from-white/20 to-[#211C3B] shadow-[0_15px_28px_rgba(0,0,0,.4)] transition duration-300 group-hover:scale-110 sm:h-24 sm:w-32 ${visual.shape}`}
                  style={{ boxShadow: `0 14px 30px rgba(0,0,0,.35), 0 0 28px ${visual.color}35` }}
                >
                  <span className="absolute inset-x-3 top-2 h-5 rounded-full blur-md" style={{ backgroundColor: visual.color, opacity: 0.45 }} />
                  <span className="relative text-3xl sm:text-4xl" style={{ color: visual.color }}>{visual.symbol}</span>
                  <span className="absolute -bottom-2 h-3 w-14 rounded-full bg-black/40 blur-md" />
                </motion.span>
                <span className="text-[0.62rem] font-bold tracking-[0.18em] text-[#F3E9D2] sm:text-xs">{island.name.toUpperCase()}</span>
                <span className="text-[0.58rem] text-[#B8A9D1] sm:text-xs">{island.subtitle}</span>
                <span className="text-[0.55rem] text-[#D8B978] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">Explore island ↗</span>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="mx-auto mt-2 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ISLANDS.map((island) => {
          const visual = visuals[island.slug];
          return (
            <Link key={island.slug} href={`/island/${island.slug}`} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3 transition hover:border-white/25 hover:bg-white/[0.07]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl" style={{ color: visual.color, backgroundColor: `${visual.color}18` }}>{visual.symbol}</span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#F3E9D2]">{island.name} · {island.elementLabel}</span>
                <span className="block truncate text-xs text-[#B8A9D1]">{island.subtitle}</span>
              </span>
              <span className="ml-auto text-[#D8B978]" aria-hidden="true">↗</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
