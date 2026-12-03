"use client";

import { useState } from "react";
import VideoCoverflow, { type CoverVideo } from "./VideoCoverflow";

/** 메인 DASAN TV: 예배·설교 / 찬양 으로 나눠 보기 (제목에 "찬양"이 있으면 찬양) */
const isPraise = (t: string) => /찬양|워십|worship/i.test(t);
const CATS = [
  ["sermon", "예배 · 설교"],
  ["praise", "찬양"],
] as const;

export default function VideoTabs({ videos, channelUrl }: { videos: CoverVideo[]; channelUrl: string }) {
  const [cat, setCat] = useState<(typeof CATS)[number][0]>("sermon");
  const list = videos.filter((v) => isPraise(v.title) === (cat === "praise")).slice(0, 20); // 최신 20개

  return (
    <>
      <div className="mb-10 flex justify-center gap-2" role="tablist" aria-label="영상 분류">
        {CATS.map(([k, l]) => (
          <button
            key={k}
            role="tab"
            aria-selected={cat === k}
            onClick={() => setCat(k)}
            className={`btn rounded-full px-6 py-2.5 transition ${cat === k ? "bg-navy text-white" : "bg-white text-navy hover:bg-cream"}`}
          >
            {l}
          </button>
        ))}
      </div>
      <VideoCoverflow key={cat} videos={list} channelUrl={channelUrl} />
    </>
  );
}
