"use client";

import { useState } from "react";

/** 예배 안내 배너: 평소엔 숨겨져 있고 "펼치기" 버튼으로 열기 */
export default function QuickMenuShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`fixed right-0 top-1/2 z-[55] hidden -translate-y-1/2 items-center transition-transform duration-500 lg:flex ${
        open ? "translate-x-0" : "translate-x-64"
      }`}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "예배 안내 접기" : "예배 안내 펼치기"}
        aria-expanded={open}
        className="flex flex-col items-center gap-1.5 rounded-l-xl bg-navy px-2.5 py-4 text-sm font-bold text-white shadow-lg hover:bg-gold"
      >
        <span aria-hidden>{open ? "▶" : "◀"}</span>
        <span className="[writing-mode:vertical-rl]">{open ? "접기" : "예배 안내 펼치기"}</span>
      </button>
      {children}
    </div>
  );
}
