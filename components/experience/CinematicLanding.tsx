"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import CosmicBackdrop from "@/components/experience/CosmicBackdrop";

const islands = [
  { name: "PRITHVI", element: "EARTH", slug: "prithvi", color: "#72c995", symbol: "✿", position: "left-[8%] top-[30%]" },
  { name: "JAL", element: "WATER", slug: "jal", color: "#62c9ed", symbol: "◒", position: "left-[27%] top-[7%]" },
  { name: "AGNI", element: "FIRE", slug: "agni", color: "#f49a63", symbol: "✧", position: "right-[25%] top-[8%]" },
  { name: "VAYU", element: "AIR", slug: "vayu", color: "#b9a0f4", symbol: "❋", position: "right-[7%] top-[32%]" },
  { name: "AKASH", element: "ETHER", slug: "akash", color: "#e5ce7b", symbol: "✦", position: "left-1/2 bottom-[2%] -translate-x-1/2" },
];

export default function CinematicLanding() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate flex min-h-[calc(100svh-9rem)] flex-col items-center justify-center overflow-hidden rounded-[2rem] px-4 py-12 text-center sm:px-8">
      <CosmicBackdrop />
      <div className="relative z-10 max-w-3xl">
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-4 text-[0.65rem] font-semibold uppercase tracking-[0.45em] text-[#D8B978] sm:text-xs"
        >
          A universe of discovery · पंचमहाभूत
        </motion.p>
        <motion.h1
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-5xl font-semibold tracking-[0.12em] text-[#F3E9D2] drop-shadow-[0_0_30px_rgba(216,185,120,.2)] sm:text-7xl"
        >
          YUKTI
        </motion.h1>
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.22 }}
          className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#D8C9E8] sm:text-base"
        >
          The universe within you. Explore five elemental worlds, awaken your curiosity,
          and find a little stillness along the way.
        </motion.p>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.32 }}
          className="relative mx-auto mt-8 h-[23rem] w-full max-w-3xl sm:h-[27rem]"
        >
          <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D8B978]/25 bg-[radial-gradient(circle,rgba(216,185,120,.22),rgba(117,91,164,.13)_42%,transparent_72%)] shadow-[0_0_90px_rgba(144,116,194,.28)] sm:h-64 sm:w-64" />
          <motion.div
            className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F3E9D2]/40 bg-[radial-gradient(circle_at_35%_30%,#f5e4b8,#b38a55_38%,#51416f_72%,#211c3b)] shadow-[0_0_45px_rgba(216,185,120,.45)] sm:h-36 sm:w-36"
            animate={reduceMotion ? undefined : { y: [0, -10, 0], rotate: [0, 8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="flex h-full items-center justify-center text-3xl text-[#211C3B] sm:text-4xl">ॐ</span>
          </motion.div>
          {islands.map((island, index) => (
            <motion.div
              key={island.slug}
              className={`absolute z-10 ${island.position}`}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.7, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.4 + index * 0.12 }}
            >
              <Link
                href={`/island/${island.slug}`}
                aria-label={`Explore ${island.name}, the ${island.element} island`}
                className="group flex w-[6.1rem] flex-col items-center gap-1.5 sm:w-32"
              >
                <motion.span
                  animate={reduceMotion ? undefined : { y: [0, -8 - (index % 2) * 4, 0], rotate: [0, 2, 0] }}
                  transition={{ duration: 4.5 + index * 0.35, repeat: Infinity, ease: "easeInOut", delay: index * 0.2 }}
                  className="relative flex h-16 w-20 items-center justify-center rounded-[48%_52%_38%_42%] border border-white/25 bg-gradient-to-br from-white/20 to-[#211C3B]/90 shadow-[0_14px_24px_rgba(0,0,0,.4)] transition duration-300 group-hover:scale-110 group-hover:shadow-[0_0_35px_var(--island-glow)] sm:h-20 sm:w-28"
                  style={{ "--island-glow": island.color, boxShadow: `0 12px 28px rgba(0,0,0,.35), 0 0 24px ${island.color}35` } as React.CSSProperties}
                >
                  <span className="absolute inset-x-2 top-2 h-5 rounded-full opacity-50 blur-md" style={{ background: island.color }} />
                  <span className="relative text-2xl sm:text-3xl" style={{ color: island.color }}>{island.symbol}</span>
                  <span className="absolute -bottom-2 h-3 w-12 rounded-full bg-black/35 blur-md" />
                </motion.span>
                <span className="text-[0.62rem] font-semibold tracking-[0.22em] text-[#F3E9D2] sm:text-xs">{island.name}</span>
                <span className="text-[0.55rem] tracking-[0.18em] text-[#B8A9D1]">{island.element}</span>
              </Link>
            </motion.div>
          ))}
          <div className="absolute left-1/2 top-1/2 h-[76%] w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#D8C9E8]/15" />
        </motion.div>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="relative z-20 mt-2 flex flex-wrap justify-center gap-3"
        >
          <Link href="/world" className="inline-flex min-h-12 items-center rounded-full bg-[#D8B978] px-7 text-sm font-semibold text-[#17152F] shadow-[0_8px_30px_rgba(216,185,120,.22)] transition hover:-translate-y-0.5 hover:bg-[#EFE4C8]">
            Enter Panchabhoomi <span aria-hidden="true" className="ml-2">↗</span>
          </Link>
          <Link href="/shanti" className="inline-flex min-h-12 items-center rounded-full border border-[#B8A9D1]/50 bg-white/5 px-7 text-sm font-medium text-[#E8DFF1] backdrop-blur transition hover:border-[#D8B978]/70 hover:bg-white/10">
            Find your stillness
          </Link>
        </motion.div>
      </div>
      <p className="relative z-10 mt-8 text-[0.58rem] uppercase tracking-[0.3em] text-[#8F83A8]">Explore · Play · Pause · Grow</p>
    </section>
  );
}
