import "server-only";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getChannelVideos, youtubeId, YOUTUBE_CHANNEL_ID } from "@/lib/queries";
import { getChannelPageVideos } from "@/lib/youtubeChannelPage";
import { classify, praiseTeam } from "@/lib/classifyVideo";

/** "다산교회2026 11 29 헤세드 찬양대 찬양" → 날짜 "2026-11-29", 제목 "헤세드 찬양대 찬양" */
function parse(raw: string, published: string) {
  const m = raw.match(/(20\d\d|\d\d)\s*(\d{1,2})\s*(\d{1,2})/);
  const date = m
    ? `${m[1].length === 2 ? "20" + m[1] : m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`
    : published.slice(0, 10);
  const title =
    raw
      .replace(/다산교회/g, "")
      .replace(m?.[0] ?? "", "")
      .replace(/\s+/g, " ")
      .trim() || raw;
  return { date, title };
}

/** 유튜브 채널 최신 영상 중 찬양대·찬양팀·특별행사·초청강의 영상을 각 게시판에 자동 등록 (이미 있으면 건너뜀) */
export async function syncYoutube() {
  const db = getSupabaseAdmin();
  const added: string[] = [];
  // RSS(최신 15개) + 채널 동영상 페이지(약 30개)를 합쳐서 확인 → 하루에 많이 올려도 빠지지 않게
  const rss = await getChannelVideos();
  const page = await getChannelPageVideos(YOUTUBE_CHANNEL_ID).catch((e) => {
    console.error("[youtube page]", e);
    return [];
  });
  const rssIds = new Set(rss.map((v) => youtubeId(v.video_url)));
  const now = new Date().toISOString(); // 제목에 날짜가 없을 때만 쓰임
  const videos = [
    ...rss,
    ...page
      .filter((p) => !rssIds.has(p.yt))
      .map((p) => ({ title: p.title, video_url: `https://www.youtube.com/watch?v=${p.yt}`, preached_at: now })),
  ];
  for (const v of videos) {
    const cat = classify(v.title);
    const yt = youtubeId(v.video_url);
    if (!yt) continue;
    // 주일 오전 설교 영상("주일오전설교말씀"): 그날 설교(sermons)에 영상 주소를 저장 → 유튜브 피드가 오류여도 계속 보임
    // (같은 날 올라오는 "주일오전예배(전체)" 영상은 기존 설교와 맞추기 위해 쓰지 않음)
    if (!cat && /주일\s*오전\s*설교/.test(v.title)) {
      const { date } = parse(v.title, v.preached_at);
      const { data: s } = await db.from("sermons").select("id,video_url").eq("preached_at", date).limit(1).maybeSingle();
      if (s?.video_url) continue; // 이미 있음
      const { error } = s
        ? await db.from("sermons").update({ video_url: v.video_url }).eq("id", s.id)
        : await db.from("sermons").insert({ title: `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일 주일 설교`, preacher: "김준영 목사", preached_at: date, video_url: v.video_url });
      if (error) return { error: error.message, added };
      added.push(`주일설교 영상: ${date}`);
      continue;
    }
    if (!cat) continue;
    const { data: dup } = await db.from("posts").select("id").ilike("content", `%${yt}%`).limit(1);
    if (dup?.length) continue;
    const { date, title } = parse(v.title, v.preached_at);
    const { error } = await db.from("posts").insert({
      category: cat,
      title,
      content: `[영상] https://www.youtube.com/watch?v=${yt}`,
      image_url: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
      author_name:
        cat === "찬양대" ? (title.match(/(\S+\s*찬양대)/)?.[1] ?? "찬양대") : cat === "찬양팀" ? `${praiseTeam(title)} 찬양팀` : "다산교회",
      created_at: `${date}T03:00:00+00:00`,
    });
    if (error) return { error: error.message, added };
    added.push(`${cat}: ${title}`);
  }
  if (added.length) revalidatePath("/", "layout");
  return { ok: true, checked: videos.length, fromRss: rss.length, fromPage: page.length, added };
}
