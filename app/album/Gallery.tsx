"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Photo } from "@/lib/queries";

const fmt = (d: string) => d.slice(0, 10).replaceAll("-", ".");

/** 사진을 월별로 묶기 (i = 목록 안 번호) */
function byMonth(list: Photo[]) {
  const out: { m: string; items: { p: Photo; i: number }[] }[] = [];
  list.forEach((p, i) => {
    const m = p.taken_at.slice(5, 7);
    if (out.at(-1)?.m !== m) out.push({ m, items: [] });
    out.at(-1)!.items.push({ p, i });
  });
  return out;
}

export default function Gallery({ photos }: { photos: Photo[] }) {
  // 연도별로 나눠 보기 (기본: 가장 최근 연도)
  const years = useMemo(
    () =>
      [...new Set(photos.map((p) => p.taken_at.slice(0, 4)))].sort((a, b) =>
        b.localeCompare(a),
      ),
    [photos],
  );
  const [year, setYear] = useState(() => years[0] ?? "");
  const [active, setActive] = useState<number | null>(null);
  const [openMonth, setOpenMonth] = useState<string | null>(null); // 고른 달 (없으면 가장 최근 달)

  const featured = photos.filter((p) => p.featured);
  const list = photos.filter((p) => !p.featured && p.taken_at.startsWith(year));
  const count = (y: string) =>
    photos.filter((p) => !p.featured && p.taken_at.startsWith(y)).length;
  // 보이는 사진을 월별로 묶기 (사진 순서 = list 순서 → 라이트박스 번호와 맞음)
  const months = byMonth(list);
  const cur = months.find((x) => x.m === openMonth) ?? months[0]; // 처음엔 가장 최근 달
  const viewer = [...featured, ...list];

  const close = useCallback(() => setActive(null), []);
  const total = viewer.length;
  const move = useCallback(
    (d: number) => setActive((i) => (i === null ? i : (i + d + total) % total)),
    [total],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [active, close, move]);

  return (
    <div className="bg-[#0d2231] text-white">
      {/* 타이틀 */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-24">
        <p className="text-xs font-medium tracking-[0.4em] text-white/40">
          DASAN CHURCH · ARCHIVE
        </p>
        <h1 className="mt-4 text-6xl font-extrabold tracking-tight md:text-8xl">
          ALBUM<span className="text-gold">.</span>
        </h1>
        <p className="mt-4 max-w-md text-white/50">
          함께 예배하고, 섬기고, 웃었던 순간들을 기록합니다.
        </p>
      </section>

      {photos.length === 0 && (
        <p className="pb-32 text-center text-white/40">
          등록된 사진이 없습니다.
        </p>
      )}

      {/* STILLS: 전폭 시네마틱 */}
      {featured.length > 0 && (
        <section className="space-y-2">
          {featured.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setActive(i)}
              className="group relative block w-full overflow-hidden"
            >
              <img
                src={p.image_url}
                alt={p.title}
                className="aspect-[2.3/1] w-full object-cover transition duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 flex w-full items-end justify-between p-6 text-left md:p-12">
                <div>
                  <p className="text-xs tracking-[0.3em] text-white/60">
                    {p.album.toUpperCase()}
                  </p>
                  <p className="mt-2 text-2xl font-bold md:text-5xl">
                    {p.title}
                  </p>
                </div>
                <p className="hidden text-sm text-white/60 md:block">
                  {fmt(p.taken_at)}
                </p>
              </div>
            </button>
          ))}
        </section>
      )}

      {/* MORE MOMENTS: 카드 그리드 */}
      {photos.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-6">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              MORE MOMENTS<span className="text-gold">.</span>
            </h2>
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="연도"
            >
              {years.map((y) => (
                <button
                  key={y}
                  role="tab"
                  aria-selected={year === y}
                  onClick={() => {
                    setYear(y);
                    setOpenMonth(null);
                  }}
                  className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${
                    year === y
                      ? "border-gold bg-gold text-white"
                      : "border-white/20 text-white/60 hover:border-white/60 hover:text-white"
                  }`}
                >
                  {y}년{" "}
                  <span className="ml-1 text-xs font-normal opacity-60">
                    {count(y)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 달 카드를 나란히: 누르면 아래에 그 달 사진 */}
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {months.map(({ m, items }) => (
              <button
                key={m}
                onClick={() => setOpenMonth(m)}
                aria-pressed={cur?.m === m}
                className={`group relative aspect-square overflow-hidden rounded-2xl text-left ring-2 transition ${
                  cur?.m === m
                    ? "ring-gold"
                    : "ring-transparent hover:ring-white/40"
                }`}
              >
                <img
                  src={items[0].p.image_url}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                    cur?.m === m ? "" : "opacity-60 group-hover:opacity-90"
                  }`}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="absolute bottom-3 left-3">
                  <span className="block text-2xl font-extrabold md:text-3xl">
                    {Number(m)}월
                  </span>
                  <span className="text-xs text-white/70">
                    {items.length}장
                  </span>
                </span>
              </button>
            ))}
          </div>

          {cur && (
            <div className="mt-14">
              <h3 className="mb-8 text-3xl font-extrabold tracking-tight md:text-4xl">
                {year}년 {Number(cur.m)}월{" "}
                <span className="text-base font-normal text-white/40">
                  사진 {cur.items.length}장
                </span>
              </h3>
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {cur.items.map(({ p, i }) => (
                  <button
                    key={p.id}
                    onClick={() => setActive(featured.length + i)}
                    className="group text-left"
                  >
                    <div className="overflow-hidden">
                      <img
                        src={p.image_url}
                        alt={p.title}
                        loading="lazy"
                        className="aspect-video w-full object-cover grayscale-[30%] transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                      />
                    </div>
                    <div className="mt-4 flex items-baseline justify-between gap-4">
                      <p className="font-semibold">‘{p.title}’</p>
                      <p className="shrink-0 font-mono text-xs text-white/40">
                        {fmt(p.taken_at)}
                      </p>
                    </div>
                    <p className="mt-1 text-xs tracking-[0.25em] text-white/40 group-hover:text-gold">
                      {p.album.toUpperCase()} — VIEW PHOTO
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
          {list.length === 0 && (
            <p className="py-16 text-center text-white/40">
              이 해에 등록된 사진이 없습니다.
            </p>
          )}
        </section>
      )}

      {/* 라이트박스 */}
      {active !== null && viewer[active] && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-black/95"
          onClick={close}
        >
          <div className="flex items-center justify-between p-5 text-sm text-white/60">
            <span className="font-mono">
              {String(active + 1).padStart(2, "0")} /{" "}
              {String(viewer.length).padStart(2, "0")}
            </span>
            <button
              onClick={close}
              className="tracking-[0.3em] hover:text-white"
            >
              CLOSE ✕
            </button>
          </div>
          <div
            className="relative flex flex-1 items-center justify-center px-4 md:px-20"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => move(-1)}
              aria-label="이전"
              className="absolute left-2 p-4 text-3xl text-white/50 hover:text-white md:left-6"
            >
              ←
            </button>
            <img
              src={viewer[active].image_url}
              alt={viewer[active].title}
              className="max-h-[75vh] max-w-full object-contain"
            />
            <button
              onClick={() => move(1)}
              aria-label="다음"
              className="absolute right-2 p-4 text-3xl text-white/50 hover:text-white md:right-6"
            >
              →
            </button>
          </div>
          <div className="p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-xl font-bold">{viewer[active].title}</p>
            <p className="mt-1 text-xs tracking-[0.3em] text-white/40">
              {viewer[active].album.toUpperCase()} ·{" "}
              {fmt(viewer[active].taken_at)}
            </p>
            {viewer[active].description && (
              <p className="mx-auto mt-3 max-w-xl text-sm text-white/60">
                {viewer[active].description}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
