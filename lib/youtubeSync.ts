import "server-only";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getChannelVideos, youtubeId } from "@/lib/queries";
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
  for (const v of await getChannelVideos()) {
    const cat = classify(v.title);
    const yt = youtubeId(v.video_url);
    if (!cat || !yt) continue;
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
  return { ok: true, added };
}
