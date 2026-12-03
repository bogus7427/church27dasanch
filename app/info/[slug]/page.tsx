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

// 기존 홈페이지에서 가져온 글을 보여주는 메뉴 → posts 표의 분류
const BOARD_CATEGORY: Record<string, string> = { bulletin: "주보", column: "다산칼럼", lecture: "초청강의", event: "특별행사", choir: "찬양대", praise: "찬양팀", members: "교우소식", prayer: "중보기도" };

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
  const empty = !page.body && !page.info && !page.groups && !page.history && !page.video && !page.people && !page.places;

  return (
    <div className="bg-white">
      <SectionNav slug={slug} />

      <div className="mx-auto max-w-5xl px-5 py-16 md:py-24">
        {/* 페이지 제목 */}
        <PageTitle slug={slug} />

        <section className="leading-8 text-navy/80 md:text-[17px]">
          {BOARD_CATEGORY[slug] ? (
            <Bulletin category={BOARD_CATEGORY[slug]} />
          ) : ["kinder", "children", "teens", "youth"].includes(slug) ? (
            <NextGen page={page} />
          ) : slug === "domestic" || slug === "overseas" ? (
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
                <div className="aspect-video overflow-hidden rounded-2xl">
                  <iframe
                    title={page.title}
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${page.video}?rel=0`}
                    allowFullScreen
                  />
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
              {page.places?.map(([floor, rooms]) => (
                <div key={floor} className="mb-14">
                  <h2 className="mb-6 border-b-2 border-navy pb-3 text-2xl font-extrabold text-navy">{floor}</h2>
                  <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 md:grid-cols-3">
                    {rooms.flatMap(([name, nums]) =>
                      nums.map((n, i) => (
                        <figure key={n}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`/info/facility-${n}.jpg`}
                            alt={name}
                            loading="lazy"
                            className="aspect-[3/2] w-full rounded-xl object-cover"
                          />
                          <figcaption className="mt-3 font-bold text-navy">
                            {name}
                            {nums.length > 1 && <span className="ml-1 font-normal text-navy/40">{i + 1}</span>}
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
              {page.images && slug !== "greeting" && slug !== "logo" && (
                <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {page.images.map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt="" loading="lazy" className="aspect-[3/2] w-full rounded-xl object-cover" />
                  ))}
                </div>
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
