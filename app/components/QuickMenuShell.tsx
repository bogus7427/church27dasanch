"use client";

import { useEffect, useState } from "react";

/** 예배 안내 배너 접기/펴기 (상태는 이 브라우저에 기억) */
export default function QuickMenuShell({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("worshipBannerHidden") === "1") setHidden(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);
  const toggle = () => {
    setHidden((h) => {
      localStorage.setItem("worshipBannerHidden", h ? "0" : "1");
      return !h;
    });
  };

  return (
    <div
      className={`fixed right-0 top-1/2 z-[55] hidden -translate-y-1/2 items-center transition-transform duration-500 lg:flex ${
        hidden ? "translate-x-64" : "translate-x-0"
      }`}
    >
      <button
        onClick={toggle}
        aria-label={hidden ? "예배 안내 펼치기" : "예배 안내 숨기기"}
        aria-expanded={!hidden}
        className="flex flex-col items-center gap-1 rounded-l-xl bg-navy px-2 py-4 text-xs font-bold text-white shadow-lg hover:bg-gold"
      >
        <span aria-hidden>{hidden ? "◀" : "▶"}</span>
        <span className="[writing-mode:vertical-rl]">{hidden ? "예배 안내" : "숨기기"}</span>
      </button>
      {children}
    </div>
  );
}
