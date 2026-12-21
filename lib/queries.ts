import { cacheLife } from "next/cache";
import { supabase } from "./supabase";

export type Worship = { id: number; name: string; time: string; place: string | null };
export type Sermon = { id: number; title: string; verse: string | null; video_url: string | null; preached_at: string };
export type News = { id: number; tag: string; title: string; created_at: string; href?: string; content?: string | null };

export type Photo = {
  id: number;
  title: string;
  album: string;
  image_url: string;
  description: string | null;
  taken_at: string;
  featured: boolean;
};

export async function getPhotos() {
  "use cache";
  cacheLife("minutes");
  // Supabase 는 한 번에 최대 1000줄 → 나눠서 전부 읽기
  const all: Photo[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("photos")
      .select("id,title,album,image_url,description,taken_at,featured")
      .order("taken_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + 999);
    if (error) {
      console.error("[supabase]", error.message);
      break;
    }
    all.push(...((data ?? []) as Photo[]));
    if (!data || data.length < 1000) break;
  }
  return all;
}

export async function getVideos() {
  "use cache";
  cacheLife("minutes");
  const { data, error } = await supabase
    .from("sermons")
    .select("id,title,verse,video_url,preached_at")
    .not("video_url", "is", null)
    .order("preached_at", { ascending: false })
    .range(0, 999);
  if (error) console.error("[supabase]", error.message);
  return (data ?? []) as Sermon[];
}

export const YOUTUBE_CHANNEL_ID = "UCkod_nlZU68XS0ZSjyzvsog";
export const YOUTUBE_CHANNEL_URL = `https://www.youtube.com/channel/${YOUTUBE_CHANNEL_ID}`;

/** 유튜브 채널 공개 RSS 에서 최신 영상(최대 15개) 가져오기 - API 키 불필요 */
export async function getChannelVideos() {
  "use cache";
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    cacheLife("hours"); // 성공: 1시간마다 새로 확인
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m, i) => {
      const e = m[1];
      const pick = (re: RegExp) => e.match(re)?.[1] ?? "";
      const yt = pick(/<yt:videoId>(.*?)<\/yt:videoId>/);
      return {
        id: -(i + 1),
        title: pick(/<title>(.*?)<\/title>/)
          .replace(/&amp;/g, "&")
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/\s*[(（]\s*전체\s*[)）]\s*/g, " ") // "(전체)" 빼기
          .trim(),
        verse: null,
        video_url: `https://www.youtube.com/watch?v=${yt}`,
        preached_at: pick(/<published>(.*?)<\/published>/),
      } satisfies Sermon;
    });
  } catch (err) {
    console.error("[youtube]", err);
    cacheLife("minutes"); // 실패(유튜브 일시 오류): 빈 목록을 오래 두지 않고 1분 뒤 다시 시도
    return [] as Sermon[];
  }
}

/** 유튜브 URL(watch, youtu.be, shorts, live, embed)에서 영상 ID 추출 */
export function youtubeId(url: string | null) {
  if (!url) return null;
  const m = url.match(/(?:v=|youtu\.be\/|shorts\/|live\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export async function getHomeData() {
  "use cache";
  cacheLife("minutes");

  const [w, s, n, p, b] = await Promise.all([
    supabase.from("worships").select("id,name,time,place").order("sort_order"),
    supabase.from("sermons").select("id,title,verse,video_url,preached_at").order("preached_at", { ascending: false }).limit(3),
    supabase.from("news").select("id,tag,title,content,created_at").order("created_at", { ascending: false }).limit(5),
    // 게시판 글(공지·교우소식 등)도 교회 소식에 함께 — 주보·영상·칼럼·기도 게시판은 각 메뉴에서
    supabase
      .from("posts")
      .select("id,category,title,content,created_at")
      .not("category", "in", "(주보,다산칼럼,초청강의,특별행사,찬양대,찬양팀,중보기도,금요기도회)")
      .order("created_at", { ascending: false })
      .limit(5),
    // 이번 주 주보 (가장 최근 주보 글 1개)
    supabase.from("posts").select("id,title,content,created_at").eq("category", "주보").order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  for (const r of [w, s, n, p, b]) if (r.error) console.error("[supabase]", r.error.message);

  return {
    worships: (w.data ?? []) as Worship[],
    sermons: (s.data ?? []) as Sermon[],
    news: [
      ...((n.data ?? []) as News[]).map((x) => ({
        ...x,
        href: x.tag === "주보소식" ? undefined : `/news/${x.id}`,
      })),
      ...(p.data ?? []).map((x) => ({ id: x.id, tag: x.category, title: x.title, created_at: x.created_at, content: x.content, href: `/board/${x.id}` }) as News),
    ]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 5),
    bulletin: b.data
      ? {
          id: b.data.id as number,
          title: b.data.title as string,
          date: (b.data.created_at as string).slice(0, 10),
          images: ((b.data.content as string | null) ?? "")
            .split("\n")
            .map((l) => l.replace("[이미지] ", "").trim())
            .filter((l) => /^https?:\/\/\S+\.(jpe?g|png|webp)$/i.test(l)),
        }
      : null,
  };
}

/** 이번 주 암송말씀: 주보에서 자동으로 읽어 sermons 에 저장된 최신 값 (없으면 null → lib/weekly.ts 사용) */
export async function getWeeklyMemory() {
  "use cache";
  cacheLife("minutes");
  const { data, error } = await supabase
    .from("sermons")
    .select("memory,memory_ref,preached_at")
    .not("memory", "is", null)
    .order("preached_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null; // 열이 아직 없으면(SQL 실행 전) 조용히 기본값 사용
  return { memory: data.memory as string, memoryRef: (data.memory_ref as string | null) ?? "", date: data.preached_at as string };
}

/** 게시판(찬양대·찬양팀·특별행사·초청강의)에 올라간 유튜브 영상 — 메인 DASAN TV 용 */
export async function getBoardVideos() {
  "use cache";
  cacheLife("minutes");
  // 게시판마다 최신 20개씩 (전체 80개로 자르면 오래된 초청강의 등이 빠짐)
  const cats = ["금요기도회", "찬양대", "찬양팀", "특별행사", "초청강의"] as const;
  const results = await Promise.all(
    cats.map((c) =>
      supabase
        .from("posts")
        .select("title,content,created_at,category")
        .eq("category", c)
        .ilike("content", "%[영상]%")
        .order("created_at", { ascending: false })
        .limit(20),
    ),
  );
  return results.flatMap(({ data, error }) => {
    if (error) console.error("[supabase]", error.message);
    return (data ?? []).map((p) => ({
      title: p.title as string,
      video_url: (p.content as string).match(/\[영상\]\s*(\S+)/)?.[1] ?? null,
      preached_at: p.created_at as string,
      category: p.category as string, // DASAN TV 탭은 제목 추측이 아니라 이 게시판 분류로
    }));
  });
}

/** 관리자 > 메인 문구·인사말 에서 고친 값 (site_settings 표). 없으면 기본값 */
export async function getSiteTexts() {
  "use cache";
  cacheLife("minutes");
  const { data } = await supabase.from("site_settings").select("key,value").or("key.like.home_%,key.like.greet_%");
  return Object.fromEntries((data ?? []).filter((r) => r.value).map((r) => [r.key as string, r.value as string]));
}

/** 다음세대 카드 사진: 다산앨범에서 부서 이름이 들어간 최신 사진. 3개월마다 다시 확인 */
const DEPT_MATCH: Record<string, string[]> = {
  유치부: ["%유치부%"],
  유초등부: ["%유초등%"],
  중고등부: ["%중고등%"],
  청년부: ["%청년부%"],
};
/** 다른 부서가 섞인 사진 제외 (청년2부, 여러 부서 합동 등) */
const DEPT_EXCLUDE: Record<string, string[]> = {
  유치부: ["%유초등%", "%중고등%", "%청년%"],
  유초등부: ["%유치부%", "%중고등%", "%중등부%", "%청년%"],
  중고등부: ["%유치부%", "%유초등%", "%주일학교%", "%청년%", "%여름수련회 특송%"],
  청년부: ["%2부%", "%중고등%", "%유초등%", "%헌신예배%"],
};
/** 사진을 직접 보고 뺀 것 (청년부: 어른이 많이 보여 청년2부로 보이는 사진) */
const DEPT_BLOCK_IDS: Record<string, number[]> = { 청년부: [1306, 1307, 1308, 1314] };
export async function getDeptAlbum(dept: string, n = 6): Promise<string[]> {
  "use cache";
  cacheLife({ stale: 60 * 60, revalidate: 60 * 60 * 24 * 90, expire: 60 * 60 * 24 * 120 });
  const pats = DEPT_MATCH[dept];
  if (!pats) return [];
  let q = supabase
    .from("photos")
    .select("image_url")
    .or(pats.map((p) => `title.ilike.${p}`).join(","));
  for (const x of DEPT_EXCLUDE[dept] ?? []) q = q.not("title", "ilike", x);
  const block = DEPT_BLOCK_IDS[dept];
  if (block) q = q.not("id", "in", `(${block.join(",")})`);
  const { data, error } = await q.order("taken_at", { ascending: false }).limit(n);
  if (error) console.error("[supabase]", error.message);
  return (data ?? []).map((r) => r.image_url as string).filter(Boolean);
}
export async function getDeptPhotos(): Promise<Record<string, string>> {
  const entries = await Promise.all(Object.keys(DEPT_MATCH).map(async (d) => [d, (await getDeptAlbum(d))[0]] as const));
  return Object.fromEntries(entries.filter(([, u]) => u));
}

/** 메인 화면 다산앨범: 최근 행사(사진 제목)마다 대표 사진 1장씩, 최신 n개 */
export async function getLatestAlbums(n = 8) {
  "use cache";
  cacheLife("hours");
  const { data, error } = await supabase
    .from("photos")
    .select("id,title,image_url,taken_at")
    .order("taken_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(300);
  if (error) console.error("[supabase]", error.message);
  const seen = new Set<string>();
  const out: { id: number; title: string; image_url: string; taken_at: string }[] = [];
  for (const p of data ?? []) {
    if (!p.image_url || seen.has(p.title)) continue;
    seen.add(p.title);
    out.push(p as (typeof out)[number]);
    if (out.length >= n) break;
  }
  return out;
}
