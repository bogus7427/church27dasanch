import Link from "next/link";
import { getBoardVideos, getChannelVideos, getHomeData, getLatestAlbums, getSiteTexts, getVideos, getWeeklyMemory, youtubeId, YOUTUBE_CHANNEL_URL } from "@/lib/queries";
import { type CoverVideo } from "./components/VideoCoverflow";
import VideoTabs from "./components/VideoTabs";
import { IMG } from "@/lib/images";
import { WEEKLY } from "@/lib/weekly";
import { pickRows, pickText, type TextKey } from "@/lib/siteTexts";
import TypingText from "./components/TypingText";
import { findPage } from "@/lib/sitePages";
import { VISION_ICONS } from "./components/VisionIcons";
import Reveal from "./components/Reveal";
import CountUp from "./components/CountUp";
import ExpandableNews from "./components/ExpandableNews";

const LOGO = findPage("logo")!.page; // 교회소개 > 교회로고 와 같은 내용

const fmt = (d: string, full = true) => {
  const [y, m, day] = d.slice(0, 10).split("-");
  return full ? `${y}.${m}.${day}` : `${m}.${day}`;
};

/** 글을 띄어쓰기 기준으로 약 2/3 : 1/3 두 덩이로 나눔 (암송말씀 두 줄 표시용) */
function twoThirds(text: string): [string, string] {
  const t = text.replace(/\s+/g, " ").trim();
  const target = (t.length * 2) / 3;
  let cut = -1;
  for (let i = t.indexOf(" "); i !== -1; i = t.indexOf(" ", i + 1)) {
    if (cut === -1 || Math.abs(i - target) < Math.abs(cut - target)) cut = i;
  }
  return cut === -1 ? [t, ""] : [t.slice(0, cut), " " + t.slice(cut + 1)];
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-3xl bg-white py-12 text-center text-navy/40">{text}</p>;
}

function Heading({ title, desc, light }: { title: string; desc: string; light?: boolean }) {
  return (
    <div className="reveal mx-auto mb-14 max-w-2xl text-center">
      <h2 className={`text-5xl font-extrabold tracking-tight md:text-6xl lg:text-7xl ${light ? "text-white" : "text-navy"}`}>{title}</h2>
      <p className={`mt-5 text-xl md:text-2xl ${light ? "text-white/70" : "text-navy/60"}`}>{desc}</p>
    </div>
  );
}

function Pill({ href, children, dark }: { href: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <a
      href={href}
      className={`btn inline-block rounded-full px-8 py-4 transition hover:-translate-y-0.5 ${
        dark ? "bg-navy text-white hover:bg-gold" : "bg-white text-navy hover:bg-cream"
      }`}
    >
      {children}
    </a>
  );
}

// 기존 홈페이지(dasanch.kr) 교회학교 안내
const nextGen = [
  { t: "유치부", time: "주일 오전 9:00 · 유치부실", motto: "예수님! 닮고 싶어요!", tone: "205,234,244", img: IMG.toddler, slug: "kinder" },
  { t: "유초등부", time: "주일 오전 9:00 / 오후 1:30 · 유초등부실", motto: "주의 뜻이 이루어지도록 해요!!", tone: "190,228,214", img: IMG.children, slug: "children" },
  { t: "중고등부", time: "주일 오전 9:00 · 교육관 1층", motto: "좋은 열매를 맺는 바른생활 루틴이!", tone: "216,236,186", img: IMG.teens, slug: "teens" },
  { t: "청년부", time: "주일 오후 1:40", motto: "내가 여기 있나이다 나를 보내소서", tone: "176,214,132", img: IMG.youth, slug: "youth" },
];

export default async function Home() {
  const [{ worships, news, sermons, bulletin }, albums, channel, autoMemory, dbVideos, boardVideos] = await Promise.all([
    getHomeData(),
    getLatestAlbums(9), // 큰 사진 1 + 작은 사진 8 → 4칸 3줄 꽉 채움
    getChannelVideos(),
    getWeeklyMemory(),
    getVideos(),
    getBoardVideos(),
  ]);
  const saved = await getSiteTexts();
  const text = (k: TextKey) => pickText(saved, k);
  // 주요 행사: "날짜 | 행사 이름 | 설명" 줄 (날짜는 비어도 됨)
  const events = text("home_events")
    .split(/\r?\n/)
    .map((l) => l.split("|").map((c) => c.trim()))
    .filter((r) => r[1]);
  // 주보에서 자동으로 읽은 암송말씀이 더 최신이면 그것, 아니면 lib/weekly.ts
  const memory = autoMemory && autoMemory.date.slice(0, 10) >= WEEKLY.date ? autoMemory : WEEKLY;
  // 이번 주 말씀: DB(주보로 입력한 설교)와 유튜브 최신 주일 오전 영상 중 더 최근 것
  const ytSun = channel.find((v) => /주일\s*오전|오전\s*예배|설교/.test(v.title));
  const ytDate = ytSun?.title.match(/(20\d\d)\s*(\d{1,2})\s*(\d{1,2})/)?.slice(1).map((s, i) => (i ? s.padStart(2, "0") : s)).join("-") ?? ytSun?.preached_at.slice(0, 10);
  const dbWeek = sermons[0];
  const week =
    ytSun && ytDate && (!dbWeek || ytDate > dbWeek.preached_at.slice(0, 10))
      ? { title: "주일 오전예배 말씀", verse: null, preached_at: ytDate, video_url: ytSun.video_url }
      : dbWeek;
  // DASAN TV: 유튜브 최신 + 설교 DB + 영상 게시판을 합쳐 최신순 (탭마다 최대 20개)
  const seenYt = new Set<string>();
  // 게시판 영상을 먼저 둬서, 같은 영상이면 게시판 분류(탭)가 쓰이게
  const cover: CoverVideo[] = [...boardVideos, ...channel, ...dbVideos]
    .filter((v) => {
      const id = youtubeId(v.video_url);
      return !!id && !seenYt.has(id) && !!seenYt.add(id);
    })
    .sort((a, b) => b.preached_at.localeCompare(a.preached_at))
    .map((v) => ({ yt: youtubeId(v.video_url) ?? "", title: v.title, date: fmt(v.preached_at), category: "category" in v ? v.category : undefined }))
    .filter((v) => v.yt);

  return (
    <>
      {/* Hero: 가운데 정렬 큰 헤드라인 + 그라데이션 블롭 */}
      <section className="relative overflow-hidden px-5 pb-24 pt-28 text-center md:pt-36">
        <div className="blob absolute -left-20 top-10 h-80 w-80 rounded-full bg-[#9ec749]/45" />
        <div className="blob absolute -right-10 top-40 h-96 w-96 rounded-full bg-[#029dca]/30 [animation-delay:-6s]" />
        <div className="relative mx-auto max-w-6xl">
          <p className="mb-6 inline-block rounded-full bg-white/70 px-5 py-2 text-base font-medium text-navy/70">
            Since 1907 · 경북 고령군 다산면
          </p>
          <h1 className="text-[2.9rem] font-extrabold leading-[1.1] tracking-tight text-navy sm:text-6xl md:text-7xl lg:text-8xl xl:text-[6.5rem]">
            하나님의 <span className="whitespace-nowrap">기쁨이 되는</span>
            <br />
            <span className="text-gold">행복한 다산교회</span>
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-xl text-navy/60 md:text-2xl lg:max-w-none lg:text-[clamp(1.1rem,1.9vw,1.5rem)]">
            {/* PC에서는 한 줄 (휴대폰은 화면이 좁아 줄바꿈) */}
            <span className="whitespace-pre-line lg:whitespace-nowrap">{pickText(saved, "home_hero_verse").replace(/\s*\n\s*/g, " ")}</span>
            <span className="mt-2 block text-lg">{pickText(saved, "home_hero_verse_ref")}</span>
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Pill href="/info/worship" dark>
              예배 시간 보기
            </Pill>
            <Pill href="#newcomer">처음 오셨나요?</Pill>
          </div>
        </div>

        {/* 히어로 아래 큰 비주얼 카드 */}
        <div className="relative mx-auto mt-20 grid max-w-6xl gap-4">
          <div className="hero-card group relative aspect-[4/3] overflow-hidden rounded-[2rem] md:aspect-[21/9]" style={{ animationDelay: "0.1s" }}>
            <div className="hero-zoomin absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${IMG.sanctuary})` }} />
            <div className="absolute inset-0 bg-[#0a1e2d]/35" />
            <p className="hero-text absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-pre text-center text-4xl font-extrabold leading-tight text-white [text-shadow:0_4px_24px_rgba(0,0,0,.55)] sm:text-5xl md:text-6xl lg:text-7xl">
              {/* 자리 고정용(보이지 않음) + 그 위에 타자 치듯 한 글자씩 */}
              <span className="invisible">{"주님의 전에서\n함께 예배해요"}</span>
              <TypingText text={"주님의 전에서\n함께 예배해요"} speed={140} delay={900} hold={3500} className="absolute inset-0" />
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <a href={week?.video_url && youtubeId(week.video_url) ? `/video?v=${youtubeId(week.video_url)}#featured` : "/video"} className="hero-card group relative flex aspect-[4/3] flex-col md:aspect-[16/9] justify-end overflow-hidden rounded-[2rem] bg-navy p-7 text-left text-white" style={{ animationDelay: "0.25s" }}>
              <div className="hero-zoom absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${IMG.bibleRead})`, animationDelay: "-6s" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(22,56,79,.95)] to-[rgba(22,56,79,.25)]" />
              <div className="hero-text relative">
                <p className="text-sm text-white/60">
                  이번 주 말씀{week && <> · {fmt(week.preached_at, false)}</>}
                </p>
                <p className="mt-1 text-xl font-bold">“{week?.title ?? cover[0]?.title ?? "주일 설교"}”</p>
                {week?.verse && <p className="mt-1 text-sm text-white/75">{week.verse} · 김준영 목사</p>}
              </div>
              <span className="absolute right-6 top-6 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-lg backdrop-blur transition duration-500 group-hover:rotate-[-45deg] group-hover:bg-white group-hover:text-navy">→</span>
            </a>
            <Link href="/info/worship" className="hero-card group relative flex aspect-[4/3] flex-col md:aspect-[16/9] justify-end overflow-hidden rounded-[2rem] bg-olive p-7 text-left text-white" style={{ animationDelay: "0.4s" }}>
              <div className="hero-zoom absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${IMG.cross})`, animationDelay: "-12s" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(63,165,138,.95)] to-[rgba(63,165,138,.3)]" />
              <div className="hero-text relative">
                <p className="text-sm text-white/70">주일 예배</p>
                <p className="mt-1 text-xl font-bold">{worships[0]?.time ?? "오전 11:00"}</p>
              </div>
              <span className="absolute right-6 top-6 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-lg backdrop-blur transition duration-500 group-hover:rotate-[-45deg] group-hover:bg-white group-hover:text-[#3fa58a]">→</span>
            </Link>
          </div>
        </div>

        {/* 이번 주 암송말씀 (주보) */}
        <figure className="relative mx-auto mt-4 max-w-6xl rounded-[2rem] bg-white/80 px-8 py-8 text-center md:px-16">
          <figcaption className="text-sm font-bold tracking-widest text-gold">이번 주 암송말씀</figcaption>
          <blockquote className="mt-3 text-lg leading-8 text-navy md:text-xl">
            {/* PC: 위 줄 약 2/3, 아래 줄 약 1/3 (휴대폰은 자연스럽게 줄바꿈) */}
            “{twoThirds(memory.memory)[0]}
            <br className="hidden md:block" />
            {twoThirds(memory.memory)[1]}”
          </blockquote>
          <p className="mt-2 text-sm text-navy/50">{memory.memoryRef}</p>
        </figure>
      </section>

      {/* 소식 띠(무한 마퀴) + 숫자로 보는 다산교회(카운트 업) */}
      <div className="marquee overflow-hidden border-y border-navy/10 bg-navy py-4 text-white" aria-label="교회 소식">
        <div className="marquee-track flex w-max gap-12 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex gap-12" aria-hidden={dup === 1}>
              {[pickText(saved, "home_motto"), ...news.map((n) => n.title), ...albums.slice(0, 3).map((a) => `다산앨범 · ${a.title}`)].map((t, i) => (
                <span key={i} className="flex items-center gap-12 text-lg font-semibold">
                  {t}
                  <span className="text-gold">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-5 pt-20 text-center md:grid-cols-4">
        {(
          [
            [1907, "년 설립", "다산 땅의 첫 교회"],
            [-1907, "년", "이어온 믿음의 역사"], // 음수 = 그 해부터 올해까지 햇수 (브라우저에서 계산)
            [LOGO.info!.length, "가지", "핵심 비전"],
            [worships.length, "개", "예배와 모임"],
          ] as const
        ).map(([n, u, d]) => (
          <div key={d} className="reveal">
            <p className="text-5xl font-extrabold tracking-tight text-navy md:text-6xl">
              <CountUp to={n} />
              <span className="ml-1 text-xl font-bold text-gold">{u}</span>
            </p>
            <p className="mt-2 text-sm text-navy/60">{d}</p>
          </div>
        ))}
      </div>

      {/* About */}
      <section id="about" className="scroll-mt-20 px-5 py-28">
        <Heading title={pickText(saved, "home_practice_title")} desc={pickText(saved, "home_practice_desc")} />
        {/* 올해 표어 성구 (행 19:20) */}
        <blockquote className="reveal mx-auto -mt-6 mb-14 max-w-3xl text-center">
          <p className="whitespace-pre-line text-xl leading-9 text-navy md:text-2xl">{text("home_verse")}</p>
          <p className="mt-2 text-base text-navy/50">{text("home_verse_ref")}</p>
        </blockquote>
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {pickRows(saved, "home_practice").map(([t, d = ""], i) => [String(i + 1).padStart(2, "0"), t, d]).map(([n, t, d]) => (
            <div key={t} className="reveal lift rounded-[2rem] bg-white p-10">
              <p className="text-sm font-bold text-gold">{n}</p>
              <h3 className="mt-6 text-2xl font-bold text-navy">{t}</h3>
              <p className="mt-3 leading-7 text-navy/60">{d}</p>
            </div>
          ))}
        </div>

        {/* 엠블럼과 핵심 비전 (교회로고 페이지와 같은 모양) */}
        <div className="reveal mx-auto mt-16 max-w-6xl rounded-[2rem] bg-white p-10 md:p-14">
          <h3 className="mb-12 text-center text-3xl font-extrabold tracking-tight text-[#0b8fc0] md:text-4xl">{LOGO.lead}</h3>
          <div className="grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
            <div className="relative mx-auto grid aspect-square w-full max-w-sm place-items-center">
              <span className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(2,157,202,.14)_0%,rgba(158,199,73,.12)_45%,transparent_70%)]" />
              <span className="absolute inset-0 rounded-full border border-navy/5" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO.images![0]} alt="다산교회 로고" className="float relative max-h-80 w-auto drop-shadow-[0_18px_30px_rgba(22,56,79,.15)]" />
            </div>
            <ol>
              {LOGO.info!.map(([k, v], i) => (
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
        </div>

        <div className="mx-auto mt-6 grid max-w-6xl overflow-hidden rounded-[2rem] bg-cream md:grid-cols-2">
          <div className="min-h-72 bg-cover bg-center" style={{ backgroundImage: `url(${IMG.bible})` }} />
          <div className="p-10 text-center md:p-14 md:text-left">
          <p className="whitespace-pre-line text-lg leading-9 text-navy/80 md:text-xl">{text("home_greeting")}</p>
          <p className="mt-6 font-semibold text-navy">{text("home_greeting_name")}</p>
          </div>
        </div>
      </section>

      {/* 주요 행사: 관리자 > 주요 행사 에서 관리 (없으면 숨김) */}
      {events.length > 0 && (
        <section id="events" className="scroll-mt-20 px-5 pt-28">
          <div className="mx-auto max-w-6xl">
            <p className="text-center text-sm font-bold uppercase tracking-[0.3em] text-gold">Events</p>
            <h2 className="mt-3 text-center text-4xl font-extrabold tracking-tight text-navy md:text-5xl">{text("home_events_title") || "주요 행사"}</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {events.map(([d, t, s = ""], i) => (
                <div key={i} className="reveal rounded-3xl border border-navy/10 bg-white p-8 shadow-sm">
                  {d && <p className="font-bold text-gold">{d}</p>}
                  <p className="mt-2 text-2xl font-extrabold text-navy">{t}</p>
                  {s && <p className="mt-2 text-navy/60">{s}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="news" className="scroll-mt-20 px-5 py-28">
        <Heading title="교회 소식" desc="다산교회의 새로운 이야기" />
        <div className="mx-auto max-w-4xl">
          {/* 이번 주 주보: 가장 최근 주보 이미지만 */}
          {bulletin && bulletin.images.length > 0 && (
            <div className="mb-10">
              <div className="mb-4 flex items-end justify-between">
                <p className="text-lg font-bold text-navy">
                  이번 주 주보 <span className="ml-2 text-sm font-normal text-navy/40">{bulletin.date.replaceAll("-", ".")}</span>
                </p>
                <Link href="/info/bulletin" className="text-sm font-semibold text-gold hover:underline">
                  지난 주보 보기 →
                </Link>
              </div>
              <div className={`grid gap-4 ${bulletin.images.length > 1 ? "md:grid-cols-2" : ""}`}>
                {bulletin.images.map((src, i) => (
                  <a key={src} href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`이번 주 주보 ${i + 1}면`} loading="lazy" className="w-full" />
                  </a>
                ))}
              </div>
            </div>
          )}
          {news.length === 0 && !bulletin?.images.length && <Empty text="등록된 소식이 없습니다." />}
          <ul className="space-y-3">
            {news.slice(0, 1).map((n) => (
              <li key={n.href ?? n.id}>
                <ExpandableNews item={n} />
              </li>
            ))}
          </ul>
          {news.length > 0 && (
            <div className="mt-8 text-center">
              <Pill href="/board" dark>
                소식 전체 보기
              </Pill>
            </div>
          )}
        </div>
      </section>

      {/* 다산앨범: 최근 행사 사진 */}
      {albums.length > 0 && (
        <section id="album" className="scroll-mt-20 px-5 py-28">
          <Heading title="다산앨범" desc="함께한 은혜의 순간들" />
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {albums.map((a, i) => (
              <Link
                key={a.id}
                href="/album"
                className={`group relative block overflow-hidden rounded-2xl bg-navy/10 ${i === 0 ? "col-span-2 row-span-2" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.image_url}
                  alt={a.title}
                  loading="lazy"
                  className="aspect-[4/3] h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-4 pb-3 pt-10 text-white">
                  <span className={`block truncate font-bold ${i === 0 ? "text-lg md:text-2xl" : "text-sm"}`}>{a.title}</span>
                  <span className="block text-xs text-white/70">{a.taken_at?.slice(0, 10).replaceAll("-", ".")}</span>
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Pill href="/album" dark>
              앨범 전체 보기
            </Pill>
          </div>
        </section>
      )}

      {/* Sermon: 유튜브 채널 커버플로우 */}
      <section
        id="sermon"
        className="relative scroll-mt-20 overflow-hidden bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,.85)_0%,rgba(230,243,241,.35)_70%)] px-5 py-28"
      >
        <Heading title="DASAN TV" desc="좌우로 넘겨 보고, 가운데 영상을 눌러 바로 시청하세요." />
        <VideoTabs videos={cover} channelUrl={YOUTUBE_CHANNEL_URL} />

        {/* 채널 보는 방법 */}
        <div className="mx-auto mt-24 max-w-5xl">
          <p className="text-center text-xs font-bold tracking-[0.4em] text-navy/40">HOW TO WATCH</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {/* 카드 전체를 누르면 해당 동작으로 이동 (어르신·초신자도 쉽게) */}
            {[
              {
                bg: "#7fd0ea",
                t: "홈페이지에서 바로 예배드리기",
                d: "별도의 앱 설치나 로그인 없이, 위 화면의 재생(▶) 버튼만 누르면 지금 바로 말씀을 들으실 수 있습니다.",
                href: "#sermon",
                cta: "영상 보러 가기",
              },
              {
                bg: "#c4e38f",
                t: "다산교회 유튜브 구독하기",
                d: "유튜브에서 ‘구독’을 눌러두시면 매주 업데이트되는 설교와 찬양 영상을 놓치지 않고 찾아보실 수 있어요.",
                href: `${YOUTUBE_CHANNEL_URL}?sub_confirmation=1`,
                cta: "지금 구독하기",
              },
              {
                bg: "#8fd5bf",
                t: "주일 실시간 예배 알림 받기",
                d: "구독 버튼 옆 ‘종 모양(🔔)’을 눌러 ‘전체’로 설정하시면, 주일 예배 시작 시간에 맞춰 휴대폰으로 알림이 울립니다.",
                href: YOUTUBE_CHANNEL_URL,
                cta: "알림 설정하러 가기",
              },
            ].map(({ bg, t, d, href, cta }) => {
              const external = href.startsWith("http");
              return (
                <a
                  key={t}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="lift group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_20px_40px_-20px_rgba(22,56,79,0.25)]"
                >
                  <span className="block px-6 py-5" style={{ background: bg }}>
                    <span className="block text-xl font-black leading-snug tracking-tight text-black">{t}</span>
                  </span>
                  <span className="block flex-1 px-6 pt-5 text-[15px] leading-7 text-navy/75">{d}</span>
                  <span className="block px-6 pb-5 pt-3 text-sm font-bold text-navy">
                    {cta} <span className="inline-block transition group-hover:translate-x-1">→</span>
                  </span>
                </a>
              );
            })}
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <a
              href={`${YOUTUBE_CHANNEL_URL}?sub_confirmation=1`}
              target="_blank"
              rel="noreferrer"
              className="btn rounded-full bg-[#ff0000] px-8 py-4 text-white transition hover:-translate-y-0.5"
            >
              ● 유튜브 구독하기
            </a>
            <Pill href="/video" dark>
              영상 전체 보기
            </Pill>
          </div>
        </div>
      </section>

      {/* Next generation */}
      <section id="next" className="scroll-mt-20 bg-navy px-5 py-28">
        <Heading
          title="다음 세대"
          desc="형식적이고 지루한 예배가 아닌, 즐겁게 예배드리는 세대입니다."
          light
        />
        <div
          className="mx-auto mb-4 aspect-[21/9] max-w-6xl rounded-[1.5rem] bg-cover bg-center md:aspect-[3/1]"
          style={{ backgroundImage: `url(${IMG.kids})` }}
        />
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 md:grid-cols-4">
          {nextGen.map(({ t, time, motto, tone, img, slug }) => (
            <Link key={t} href={`/info/${slug}#tabs`} className="group flex flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-lg transition hover:-translate-y-1">
              {/* 사진: 모든 부서 같은 비율·같은 톤으로 맞춤 */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <div
                  className="absolute inset-0 bg-cover bg-center saturate-[.9] transition duration-700 group-hover:scale-105"
                  style={{ backgroundImage: `url(${img})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(10,30,45,.75)] via-[rgba(10,30,45,.1)] to-transparent" />
                <p className="absolute inset-x-4 bottom-3 min-h-[2.5rem] text-sm font-semibold leading-5 text-white drop-shadow">
                  {motto}
                </p>
              </div>
              <div className="flex-1 px-5 py-4" style={{ background: `rgb(${tone})` }}>
                <p className="text-2xl font-bold text-navy">{t}</p>
                <p className="mt-1 text-xs text-navy/70">{time}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-white/50">중보기도모임 · 화요일 저녁 8:00</p>
      </section>

      <Reveal />

      {/* CTA + 오시는 길 */}
      <section className="px-5 pb-28">
        <div
          id="newcomer"
          className="relative mx-auto max-w-4xl scroll-mt-20 overflow-hidden rounded-[2rem] bg-gold bg-cover bg-center px-8 py-12 text-center text-white"
          style={{ backgroundImage: `linear-gradient(rgba(2,140,185,.66), rgba(22,56,79,.8)), url(${IMG.congregation})` }}
        >
          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">처음 오셨나요?</h2>
            <p className="mx-auto mt-3 max-w-md text-base text-white/85">
              다산교회와 성도들은 새가족분들을 언제나 환영합니다. 등록하셔서 함께 아름다운 믿음의 공동체를 이루어갑시다.
            </p>
            <div className="mt-6">
              <span className="pulse-ring inline-block">
                <Pill href="/newcomer">새가족 등록하기</Pill>
              </span>
            </div>
          </div>
        </div>

        <div id="location" className="mx-auto mt-6 grid max-w-6xl scroll-mt-20 gap-6 md:grid-cols-2">
          <div className="rounded-[2rem] bg-white p-10">
            <h3 className="text-2xl font-bold text-navy">오시는 길</h3>
            <p className="mt-4 text-lg font-semibold text-navy">경북 고령군 다산면 다산중앙길 19-14</p>
            <p className="mt-1 text-navy/50">(우) 40109 · 다산교회</p>
            <div className="mt-6 space-y-1 text-navy/70">
              <p>
                전화{" "}
                <a href="tel:054-956-0691" className="font-semibold text-navy underline-offset-2 hover:underline">
                  054-956-0691
                </a>
              </p>
              <p>팩스 054-955-2749</p>
            </div>
            <a
              href="https://map.naver.com/p/search/경북 고령군 다산면 다산중앙길 19-14"
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-block rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-gold"
            >
              네이버 지도로 길찾기 →
            </a>
          </div>
          {/* 지도 칸을 왼쪽 카드와 같은 높이로 (iframe 은 칸을 꽉 채움) */}
          <div className="relative min-h-72 overflow-hidden rounded-[2rem]">
            <iframe
              title="다산교회 위치"
              src="https://maps.google.com/maps?q=경북%20고령군%20다산면%20다산중앙길%2019-14&z=16&output=embed"
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </>
  );
}
