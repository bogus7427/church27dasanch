"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Photo } from "@/lib/queries";

const fmt = (d: string) => d.slice(0, 10).replaceAll("-", ".");

/** 사진을 월별로 묶기 */
function byMonth(list: Photo[]) {
  const out: { m: string; items: Photo[] }[] = [];
  list.forEach((p) => {
    const m = p.taken_at.slice(5, 7);
    if (out.at(-1)?.m !== m) out.push({ m, items: [] });
    out.at(-1)!.items.push(p);
  });
  return out;
}

/** 제목·앨범·날짜가 같으면 같은 행사 */
const eventKey = (p: Photo) => JSON.stringify([p.title, p.album, p.taken_at]);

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
  const [viewer, setViewer] = useState<Photo[]>([]); // 고른 행사의 사진들 (비어 있으면 닫힘)
  const [active, setActive] = useState<number | null>(null); // 크게 보는 사진 번호 (없으면 한 페이지에 모아 보기)
  const [openMonth, setOpenMonth] = useState<string | null>(null); // 고른 달 (없으면 가장 최근 달)

  const featured = photos.filter((p) => p.featured);
  const list = photos.filter((p) => !p.featured && p.taken_at.startsWith(year));
  const count = (y: string) =>
    photos.filter((p) => !p.featured && p.taken_at.startsWith(y)).length;
  const events = useMemo(() => {
    const map = new Map<string, Photo[]>();
    for (const p of photos) {
      const k = eventKey(p);
      const g = map.get(k);
      if (g) g.push(p);
      else map.set(k, [p]);
    }
    return map;
  }, [photos]);
  const open = (p: Photo) => {
    const g = events.get(eventKey(p)) ?? [p];
    setViewer(g);
    setActive(g.length > 1 ? null : 0); // 한 장뿐이면 바로 크게
  };
  const months = byMonth(list);
  const cur = months.find((x) => x.m === openMonth) ?? months[0]; // 처음엔 가장 최근 달
  // 고른 달의 행사별 대표 사진 (행사마다 첫 사진)
  const covers = cur ? [...new Map([...cur.items].reverse().map((p) => [eventKey(p), p])).values()].reverse() : [];

  const total = viewer.length;
  const isOpen = total > 0;
  // 크게 보기 → 모아 보기 → 앨범 순서로 닫기
  const close = useCallback(() => {
    if (active === null || total <= 1) setViewer([]);
    setActive(null);
  }, [active, total]);
  const move = useCallback(
    (d: number) => setActive((i) => (i === null ? i : (i + d + total) % total)),
    [total],
  );

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, close, move]);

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
          {featured.map((p) => (
            <button
              key={p.id}
              onClick={() => open(p)}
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
                  src={items[0].image_url}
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
                  행사 {covers.length}개 · 사진 {cur.items.length}장
                </span>
              </h3>
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {covers.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => open(p)}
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
                      {p.album.toUpperCase()} — 사진 {events.get(eventKey(p))?.length ?? 1}장 보기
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

      {/* 행사 사진 모아 보기: 한 페이지에 전부 */}
      {isOpen && active === null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={viewer[0].title}
          className="fixed inset-0 z-[100] overflow-y-auto bg-[#0d2231]"
        >
          <div className="sticky top-0 z-10 border-b border-white/10 bg-[#0d2231]/95">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="text-xl font-bold md:text-2xl">
                  {viewer[0].title}
                </p>
                <p className="mt-1 text-xs text-white/50">
                  {fmt(viewer[0].taken_at)} · 사진 {total}장
                </p>
              </div>
              <button
                onClick={close}
                className="shrink-0 rounded-full border border-white/20 px-5 py-2 text-sm text-white/80 hover:border-white/60 hover:text-white"
              >
                닫기 ✕
              </button>
            </div>
          </div>
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-5 py-6 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {viewer.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setActive(i)}
                aria-label={`${p.title} ${i + 1}번째 사진 크게 보기`}
                className="group overflow-hidden rounded-xl"
              >
                <img
                  src={p.image_url}
                  alt=""
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>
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
