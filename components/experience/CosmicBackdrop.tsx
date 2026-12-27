"use client";

import { motion, useReducedMotion } from "framer-motion";

const stars = Array.from({ length: 34 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  top: `${(index * 61) % 100}%`,
  delay: (index % 9) * 0.28,
  size: index % 5 === 0 ? 3 : 2,
}));

export default function CosmicBackdrop() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_25%,rgba(105,82,155,0.28),transparent_58%),linear-gradient(180deg,#111126_0%,#17152f_58%,#111126_100%)]" />
      <div className="absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-[#8c6bc7]/10 blur-3xl sm:h-[30rem] sm:w-[30rem]" />
      {stars.map((star, index) => (
        <motion.span
          key={index}
          className="absolute rounded-full bg-[#efe4c8]"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            boxShadow: "0 0 10px rgba(216,201,232,.8)",
          }}
          animate={reduceMotion ? undefined : { opacity: [0.25, 0.9, 0.25], scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 3.8, delay: star.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}
