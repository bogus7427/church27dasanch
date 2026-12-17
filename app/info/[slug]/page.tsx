import { getDeptAlbum } from "@/lib/queries";
import { Suspense } from "react";
import SectionNav, { PageTitle } from "@/app/components/SectionNav";
import { notFound } from "next/navigation";
import { SECTIONS, findPage } from "@/lib/sitePages";
import { HISTORY } from "@/lib/history";
import Greeting from "./Greeting";
import Organization from "./Organization";
import Worship from "./Worship";
import NextGen from "./NextGen";
import Mission from "./Mission";
import Bulletin from "./Bulletin";
import { VISION_ICONS } from "@/app/components/VisionIcons";

// 기존 홈페이지에서 가져온 글을 보여주는 메뉴 → posts 표의 분류
const BOARD_CATEGORY: Record<string, string> = { bulletin: "주보", friday: "금요기도회", column: "다산칼럼", lecture: "초청강의", event: "특별행사", choir: "찬양대", praise: "찬양팀", members: "교우소식", prayer: "중보기도" };

export function generateStaticParams() {
  return SECTIONS.flatMap((s) => s.pages.filter((p) => !p.href).map((p) => ({ slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = findPage(slug);
  return { title: f ? `${f.page.title} | 다산교회` : "다산교회" };
}

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = findPage(slug);
  if (!f) notFound();
  const { page } = f;
  const DEPT: Record<string, string> = { kinder: "유치부", children: "유초등부", teens: "중고등부", youth: "청년부" };
  const album = DEPT[slug] ? await getDeptAlbum(DEPT[slug]) : [];
  const albumImages = album.length ? album : page.images; // 다음세대: 다산앨범 최신 사진 (3개월마다 갱신)
  // 유초등부 대표 사진은 아이들만 나온 고화질 사진으로 고정
  const images = slug === "children" && albumImages ? ["/hq/children.jpg", ...albumImages] : albumImages;
  const empty = !page.body && !page.info && !page.groups && !page.history && !page.video && !page.people && !page.places;

  return (
    <div className="bg-white">
      <SectionNav slug={slug} />

      <div className="mx-auto max-w-5xl px-5 py-16 md:py-24">
        {/* 페이지 제목 */}
        <PageTitle slug={slug} />

        <section className="leading-8 text-navy/80 md:text-[17px]">
          {BOARD_CATEGORY[slug] ? (
            <Suspense fallback={<p className="py-16 text-center text-navy/40">불러오는 중…</p>}>
              <Bulletin category={BOARD_CATEGORY[slug]} />
            </Suspense>
          ) : ["kinder", "children", "teens", "youth"].includes(slug) ? (
            <NextGen page={images ? { ...page, images } : page} />
          ) : slug === "domestic" || slug === "overseas" || slug === "agency" ? (
            <Mission page={page} />
          ) : slug === "worship" ? (
            <Worship />
          ) : slug === "greeting" ? (
            <Greeting />
          ) : slug === "organization" ? (
            <Organization page={page} />
          ) : page.kind === "board" ? (
            <>
              <div className="grid grid-cols-[60px_1fr_100px] border-y-2 border-navy py-3 text-center text-sm font-bold text-navy">
                <span>번호</span>
                <span>제목</span>
                <span>날짜</span>
              </div>
              <p className="py-16 text-center text-navy/40">등록된 게시물이 없습니다.</p>
            </>
          ) : (
            <>
              {page.lead && <p className="mb-10 text-center text-2xl font-bold text-gold md:text-3xl">{page.lead}</p>}
              {page.video && (
                <div>
                  <div className="aspect-video overflow-hidden rounded-2xl">
                    <iframe
                      title={page.title}
                      className="h-full w-full"
                      src={`https://www.youtube-nocookie.com/embed/${page.video}?rel=0&fs=0`}
                    />
                  </div>
                  <p className="mt-2 text-center text-xs text-navy/60">
                    ※ 현재 화면 그대로 시청하시면 끊김 없이 재생됩니다. (전체화면 시청은 우측 하단 ‘YouTube’ 버튼을 눌러 앱에서 이용해 주세요.)
                  </p>
                </div>
              )}
              {slug === "logo" && page.info ? (
                // 교회로고: 왼쪽 로고 · 오른쪽 의미 설명 (모바일은 위아래)
                <div className="grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
                  <div className="relative mx-auto grid aspect-square w-full max-w-sm place-items-center">
                    <span className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(2,157,202,.14)_0%,rgba(158,199,73,.12)_45%,transparent_70%)]" />
                    <span className="absolute inset-0 rounded-full border border-navy/5" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={page.images![0]} alt={page.title} className="relative max-h-80 w-auto drop-shadow-[0_18px_30px_rgba(22,56,79,.15)]" />
                  </div>
                  <ol>
                    {page.info.map(([k, v], i) => (
                      <li key={k} className="group flex items-center gap-6 border-b border-navy/10 py-5 first:pt-0 last:border-0">
                        <span className="w-12 shrink-0 bg-gradient-to-br from-[#029dca] to-[#9ec749] bg-clip-text text-4xl font-extrabold leading-none text-transparent">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold tracking-[0.2em] text-navy/40">{k}</span>
                          <span className="mt-1 block text-xl font-bold tracking-tight text-navy transition group-hover:translate-x-1">
                            {v.replace(/^\d+\.\s*/, "")}
                          </span>
                        </span>
                        <span title={k} className="ml-auto grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e7f3f8] text-[#0b8fc0]">
                          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={k}>
                            {VISION_ICONS[i]}
                          </svg>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : slug === "greeting" ? (
                <div className="mb-8 flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={page.images![0]} alt={page.title} className="max-h-80 w-auto" />
                </div>
              ) : null}
              {page.body?.map((t) => (
                <p key={t} className="mb-4">
                  {t}
                </p>
              ))}
              {page.verse && (
                <blockquote className="my-10 rounded-3xl bg-[#f1f4e4] px-8 py-10 text-center">
                  <p className="whitespace-pre-line text-xl leading-9 text-navy md:text-2xl">{page.verse[0]}</p>
                  <p className="mt-3 text-sm text-navy/50">{page.verse[1]}</p>
                </blockquote>
              )}
              {page.history && (
                <ol className="space-y-4 border-l-2 border-gold/40 pl-6">
                  {HISTORY.map(([d, t], i) => (
                    <li key={i} className="relative">
                      <span className="absolute -left-[31px] top-2.5 h-2.5 w-2.5 rounded-full bg-gold" />
                      <p className="font-bold text-navy">{d}</p>
                      <p className="whitespace-pre-line">{t}</p>
                    </li>
                  ))}
                </ol>
              )}
              {page.people && (
                <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                  {page.people.map((p) => (
                    <figure key={p.img} className="text-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.img} alt={p.name ?? p.role} loading="lazy" className="aspect-[3/4] w-full rounded-2xl object-cover" />
                      <figcaption className="mt-3">
                        <p className="text-sm text-gold">{p.role}</p>
                        {p.name && <p className="font-bold text-navy">{p.name}</p>}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
              {page.places?.map(([floor, rooms], fi) => (
                <div key={floor} className="mb-20 last:mb-0">
                  {/* 층 제목 */}
                  <div className="mb-8 flex items-center gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#029dca] to-[#9ec749] text-lg font-extrabold text-white shadow-md">
                      {fi + 1}
                    </span>
                    <h2 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">{floor}</h2>
                    <span className="h-px flex-1 bg-navy/10" />
                    <span className="text-sm text-navy/40">{rooms.length}곳</span>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
                    {rooms.flatMap(([name, nums]) =>
                      nums.map((n, i) => (
                        <figure key={n} className="group relative overflow-hidden rounded-2xl bg-navy/5 shadow-sm">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`/info/facility-${n}.jpg`}
                            alt={name}
                            loading="lazy"
                            className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-5 pb-4 pt-12 text-lg font-bold text-white">
                            {name}
                            {nums.length > 1 && <span className="ml-2 text-sm font-normal text-white/60">{i + 1}</span>}
                          </figcaption>
                        </figure>
                      )),
                    )}
                  </div>
                </div>
              ))}
              {page.groups && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {page.groups.map((g) => (
                    <div key={g.h} className="rounded-2xl bg-cream p-5">
                      <p className="mb-2 font-bold text-navy">{g.h}</p>
                      <ul className="text-[15px] leading-7">
                        {g.lines.map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              {page.infoTitle && page.info && <h2 className="mb-2 mt-10 border-b-2 border-navy pb-3 text-xl font-extrabold text-navy">{page.infoTitle}</h2>}
              {page.info && slug !== "logo" && (
                <dl className="divide-y divide-navy/10">
                  {page.info.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[120px_1fr] py-3">
                      <dt className="font-bold text-navy">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {images && slug !== "greeting" && slug !== "logo" && (
                <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {images.map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt="" loading="lazy" className="aspect-[3/2] w-full rounded-xl object-cover" />
                  ))}
                </div>
              )}
              {page.figures && (
                <section className="mt-12">
                  <h2 className="mb-6 border-b-2 border-navy pb-3 text-xl font-extrabold text-navy">{page.figures.h}</h2>
                  <div className="grid gap-6 md:grid-cols-2">
                    {page.figures.items.map((f) => (
                      <figure key={f.src}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={f.src} alt={f.title} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                        <figcaption className="mt-3">
                          <span className="block font-bold text-navy">{f.title}</span>
                          <span className="block text-sm text-navy/60">{f.caption}</span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  {page.figures.note && <p className="mt-4 text-xs text-navy/40">{page.figures.note}</p>}
                </section>
              )}
              {page.map && (
                <iframe
                  title="지도"
                  className="mt-6 h-80 w-full rounded-2xl"
                  src="https://maps.google.com/maps?q=경북%20고령군%20다산면%20다산중앙길%2019-14&z=16&output=embed"
                />
              )}
              {empty && <p className="py-16 text-center text-navy/40">내용 준비 중입니다.</p>}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
