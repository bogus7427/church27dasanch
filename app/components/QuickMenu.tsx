"use client";

import Link from "next/link";

/** 오른쪽 가운데 고정 배너(바로가기): 넓은 화면에서만 */
const items = (youtube: string): { href: string; label: string; icon: string; ext?: boolean }[] => [
  { href: "/info/worship", label: "예배안내", icon: "⛪" },
  { href: "/info/bulletin", label: "주보", icon: "📰" },
  { href: "/video", label: "주일설교", icon: "📖" },
  { href: youtube, label: "유튜브", icon: "▶", ext: true },
  { href: "/#location", label: "오시는 길", icon: "📍" },
];

export default function QuickMenu({ youtube }: { youtube: string }) {
  return (
    <nav
      aria-label="바로가기"
      className="fixed right-0 top-1/2 z-[55] hidden -translate-y-1/2 overflow-hidden rounded-l-2xl bg-white/95 shadow-[0_10px_40px_-10px_rgba(22,56,79,0.45)] backdrop-blur md:block"
    >
      <p className="bg-navy px-3 py-2 text-center text-[11px] font-bold tracking-widest text-white">QUICK</p>
      <ul className="divide-y divide-navy/10">
        {items(youtube).map((it) => {
          const inner = (
            <>
              <span className="text-xl leading-none" aria-hidden>
                {it.icon}
              </span>
              <span className="mt-1 text-[11px] font-bold">{it.label}</span>
            </>
          );
          const cls = "flex w-20 flex-col items-center px-2 py-3 text-navy transition hover:bg-gold hover:text-white";
          return (
            <li key={it.label}>
              {it.ext ? (
                <a href={it.href} target="_blank" rel="noreferrer" className={cls}>
                  {inner}
                </a>
              ) : (
                <Link href={it.href} className={cls}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
        <li>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex w-20 flex-col items-center px-2 py-3 text-navy/60 transition hover:bg-navy hover:text-white"
          >
            <span className="text-lg leading-none" aria-hidden>
              ▲
            </span>
            <span className="mt-1 text-[11px] font-bold">TOP</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
