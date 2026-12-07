/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Nanum_Brush_Script } from "next/font/google";
import type { SubPage } from "@/lib/sitePages";

const brush = Nanum_Brush_Script({ weight: "400", subsets: ["latin"], display: "swap" });

/** 다음세대(유치부·유초등부·중고등부·청년부): 네 부서 같은 틀 — 대표 사진 위 표어 → 성구 → 소개 → 섬기는 분들 → 사진 모음 */
export default function NextGen({ page }: { page: SubPage }) {
  const [worship, ...staff] = page.info ?? [];
  const verse = page.body?.find((t) => t.startsWith("“"));
  const intro = page.body?.filter((t) => t !== verse) ?? [];
  const [cover, ...photos] = page.images ?? [];

  return (
    <div className="space-y-20">
      {/* 대표 사진 + 표어 */}
      <div className="relative overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(22,56,79,.6)]">
        {cover ? (
          <img src={cover} alt={page.title} className="aspect-[16/10] w-full object-cover md:aspect-[16/8]" />
        ) : (
          <div className="aspect-[16/8] w-full bg-gradient-to-br from-[#029dca] to-[#9ec749]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(10,30,45,.85)] via-[rgba(10,30,45,.25)] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#9fe0f2]">{page.title} · 주제 표어</p>
          <p className={`${brush.className} mt-2 text-4xl leading-tight text-white drop-shadow md:text-6xl`}>{page.lead}</p>
          {worship && (
            <p className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-full bg-white/15 px-5 py-2 text-sm text-white backdrop-blur">
              <span className="font-bold">{worship[0]}</span>
              <span className="text-white/80">{worship[1]}</span>
            </p>
          )}
        </div>
      </div>

      {/* 주제 성구 */}
      {verse && (
        <blockquote className="relative rounded-[2rem] bg-gradient-to-br from-[#029dca] to-[#9ec749] p-[2px]">
          <div className="rounded-[calc(2rem-2px)] bg-white px-8 py-12 text-center md:px-16">
            <span className="block font-serif text-6xl leading-none text-[#029dca]/25">“</span>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-gold">주제 성구</p>
            <p className="text-lg leading-9 text-navy md:text-xl">{verse}</p>
          </div>
        </blockquote>
      )}

      {/* 소개 */}
      {intro.length > 0 && (
        <div className="mx-auto max-w-3xl space-y-4 text-center text-navy/75">
          {intro.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      )}

      {/* 섬기는 분들 */}
      {staff.length > 0 && (
        <section>
          <Head en="Servants" title="섬기는 분들" />
          <dl className="grid gap-4 sm:grid-cols-2">
            {staff.map(([k, v]) => (
              <div
                key={k}
                className={`flex items-start gap-4 rounded-2xl border border-navy/10 bg-white px-6 py-5 transition hover:-translate-y-0.5 hover:shadow-lg ${v.length > 30 ? "sm:col-span-2" : ""}`}
              >
                <span className="mt-1 h-8 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#029dca] to-[#9ec749]" />
                <div>
                  <dt className="text-xs font-bold tracking-widest text-gold">{k}</dt>
                  <dd className="mt-1 text-lg font-semibold text-navy">{v}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* 사진 모음 (다산앨범 최신) */}
      {photos.length > 0 && (
        <section>
          <Head en="Moments" title="함께한 순간들" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {photos.map((src, i) => (
              <div key={src} className={`group overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="aspect-[4/3] h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/album" className="inline-block rounded-full bg-navy px-8 py-3 text-sm font-bold text-white hover:bg-gold">
              다산앨범에서 더 보기 →
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function Head({ en, title }: { en: string; title: string }) {
  return (
    <div className="mb-8 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.35em] text-gold">{en}</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">{title}</h2>
      <span className="mx-auto mt-4 block h-1 w-10 rounded-full bg-gradient-to-r from-[#029dca] to-[#9ec749]" />
    </div>
  );
}
