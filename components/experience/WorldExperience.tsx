"use client";

import dynamic from "next/dynamic";

const WorldScene = dynamic(() => import("@/components/experience/WorldScene"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[70vh] items-center justify-center rounded-3xl border border-white/10 bg-[#080817] text-sm tracking-[0.2em] text-[#D8B978]">
      PREPARING PANCHABHOOMI…
    </div>
  ),
});

export default function WorldExperience() {
  return <WorldScene />;
}
