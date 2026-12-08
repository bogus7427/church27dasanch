"use client";

import { useState } from "react";
import VideoBoard, { type BoardVideo } from "./VideoBoard";

/** 주일 오전 / 금요기도회 탭 */
export default function VideoTabs({ groups, channelUrl }: { groups: { label: string; videos: BoardVideo[] }[]; channelUrl: string }) {
  const [tab, setTab] = useState(0);
  return (
    <>
      <div className="mx-auto mb-10 flex max-w-6xl justify-center gap-2 px-5">
        {groups.map((g, i) => (
          <button
            key={g.label}
            onClick={() => setTab(i)}
            className={`rounded-full px-7 py-3 text-sm font-bold transition ${
              tab === i ? "bg-[#16384f] text-white shadow-lg" : "bg-[#e3eef0] text-[#16384f]/70 hover:bg-[#b9d3d9]"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>
      <VideoBoard key={tab} videos={groups[tab].videos} channelUrl={channelUrl} />
    </>
  );
}
