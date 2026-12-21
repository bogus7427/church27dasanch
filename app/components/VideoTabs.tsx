"use client";

import { useState } from "react";
import Link from "next/link";
import VideoCoverflow, { type CoverVideo } from "./VideoCoverflow";
import { classify } from "@/lib/classifyVideo";

const CATS = [
  ["sermon", "예배 · 설교", "/video"],
  ["friday", "금요기도회", "/info/friday"],
  ["choir", "찬양대", "/info/choir"],
  ["team", "찬양팀", "/info/praise"],
  ["event", "특별행사", "/info/event"],
  ["lecture", "초청강의", "/info/lecture"],
] as const;
type Cat = (typeof CATS)[number][0];
const catOf = (v: CoverVideo): Cat => {
  const c = v.category ?? classify(v.title); // 게시판 영상은 그 게시판 분류, 유튜브 영상은 제목으로 분류
  if (c === "찬양팀") return "team";
  if (c === "찬양대") return "choir";
  if (c === "금요기도회") return "friday";
  if (c === "특별행사") return "event";
  if (c === "초청강의") return "lecture";
  return "sermon";
};

export default function VideoTabs({ videos, channelUrl }: { videos: CoverVideo[]; channelUrl: string }) {
  const [cat, setCat] = useState<Cat>("sermon");
  const list = videos.filter((v) => catOf(v) === cat).slice(0, 20); // 최신 20개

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
