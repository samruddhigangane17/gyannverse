import Image from 'next/image';
import Link from 'next/link';
import hero from '@/public/images/yukti-hero.webp';

export default function HomePage() {
  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <h1 className="w-full max-w-4xl">
        <Image
          src={hero}
          alt="Yukti: the universe within you"
          preload
          sizes="(max-width: 900px) 100vw, 896px"
          className="h-auto w-full rounded-3xl border border-[#9386B8]/40"
        />
      </h1>
      <p className="max-w-xl text-base leading-7 text-[#D8C9E8]">
        Journey across five calm islands, enjoy focused mini-games, and take
        optional mindful pauses in Shanti Sthal.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link
          href="/world"
          className="inline-flex min-h-11 items-center rounded-full bg-[#D8B978] px-6 py-3 text-sm font-semibold text-[#111126] transition-colors hover:bg-[#EFE4C8]"
        >
          Enter the World Map
        </Link>
        <Link
          href="/shanti"
          className="inline-flex min-h-11 items-center rounded-full border border-[#9386B8] px-6 py-3 text-sm font-medium text-[#D8C9E8] transition-colors hover:bg-[#383052]"
        >
          Visit Shanti Sthal
        </Link>
      </div>
    </section>
  );
}
