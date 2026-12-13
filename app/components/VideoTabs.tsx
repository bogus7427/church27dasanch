"use client";

import { useState } from "react";
import Link from "next/link";
import VideoCoverflow, { type CoverVideo } from "./VideoCoverflow";
import { classify } from "@/lib/classifyVideo";

/** 메인 DASAN TV: 예배·설교 / 찬양 으로 나눠 보기 (제목에 "찬양"이 있으면 찬양) */
const isPraise = (t: string) => /찬양|워십|worship/i.test(t);
const CATS = [
  ["sermon", "예배 · 설교", "/video"],
  ["friday", "금요기도회", "/info/friday"],
  ["praise", "찬양", "/info/choir"],
  ["choir", "찬양대", "/info/choir"],
  ["team", "찬양팀", "/info/praise"],
  ["event", "특별행사", "/info/event"],
] as const;
type Cat = (typeof CATS)[number][0];
const catOf = (t: string): Cat => {
  const c = classify(t);
  if (c === "찬양팀") return "team";
  if (c === "찬양대") return "choir";
  if (c === "금요기도회") return "friday";
  if (c === "특별행사") return "event";
  return isPraise(t) ? "praise" : "sermon";
};

export default function VideoTabs({ videos, channelUrl }: { videos: CoverVideo[]; channelUrl: string }) {
  const [cat, setCat] = useState<Cat>("sermon");
  const list = videos.filter((v) => catOf(v.title) === cat).slice(0, 20); // 최신 20개

  return (
    <>
      <div className="mb-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="영상 분류">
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
      <div className="mt-8 text-center">
        <Link href={CATS.find((c) => c[0] === cat)![2]} className="btn inline-block rounded-full bg-white px-6 py-2.5 text-navy hover:bg-cream">
          {CATS.find((c) => c[0] === cat)![1]} 영상 전체 보기 →
        </Link>
      </div>
    </>
  );
}
