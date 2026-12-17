"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

/** 썸네일을 먼저 보여주고, 클릭하면 유튜브 플레이어로 교체 (페이지 로딩 가볍게) */
export default function Player({ id, title, frameClass = "shadow-[8px_8px_0_#000]" }: { id: string; title: string; frameClass?: string }) {
  const [play, setPlay] = useState(false);

  return (
    <div>
      <div className={`relative aspect-video w-full overflow-hidden bg-black ${frameClass}`}>
        {play ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&fs=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        ) : (
          <button onClick={() => setPlay(true)} className="group absolute inset-0" aria-label={`${title} 재생`}>
            <img
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black text-2xl text-white transition group-hover:scale-110">
              ▶
            </span>
          </button>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-navy/60">
        ※ 현재 화면 그대로 시청하시면 끊김 없이 재생됩니다. (전체화면 시청은 우측 하단 ‘YouTube’ 버튼을 눌러 앱에서 이용해 주세요.)
      </p>
    </div>
  );
}
