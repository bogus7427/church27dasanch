import "server-only";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

type Out = { status?: number; [k: string]: unknown };

/**
 * 최신 주보(이미지)를 무료 Google Gemini 로 읽어서 설교(제목·본문)와 암송말씀을 sermons 표에 자동 추가.
 * 이미 그 날짜 설교·암송말씀이 있으면 아무것도 안 함. 필요한 환경변수: GEMINI_API_KEY
 */
export async function syncBulletin(): Promise<Out> {
  const news = await syncBulletinNews().catch((e) => ({ error: String(e) }));
  return { ...(await syncSermon()), news };
}

type Img = { inline_data: { mime_type: string; data: string } };

/** 주보 글 본문의 이미지 주소들 → Gemini 에 넘길 base64 */
async function loadImages(content: string | null): Promise<Img[]> {
  const urls = (content ?? "")
    .split("\n")
    .map((l) => l.replace("[이미지] ", "").trim())
    .filter((l) => /^https?:\/\/\S+\.(jpe?g|png)$/i.test(l))
    .slice(0, 4);
  return Promise.all(
    urls.map(async (u) => {
      const r = await fetch(u);
      return {
        inline_data: {
          mime_type: r.headers.get("content-type") ?? "image/jpeg",
          data: Buffer.from(await r.arrayBuffer()).toString("base64"),
        },
      };
    }),
  );
}

/** Gemini 에 주보 이미지 + 질문 → JSON */
async function askGemini<T>(key: string, prompt: string, images: Img[]): Promise<T> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, ...images] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0 },
      }),
    },
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
  const out = await res.json();
  return JSON.parse(out.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}") as T;
}

/**
 * 최신 주보의 "교회소식" 항목들을 news 표(분류 "주보소식")에 자동 등록 → 홈 화면 '교회 소식'에 표시.
 * 그 주보 날짜로 이미 등록된 주보소식이 있으면 건너뜀.
 */
export async function syncBulletinNews(): Promise<Out> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { error: "GEMINI_API_KEY 가 없습니다." };
  const db = getSupabaseAdmin();
  const { data: post } = await db
    .from("posts")
    .select("content,created_at")
    .eq("category", "주보")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!post) return { ok: true, msg: "주보 없음" };

  const date = post.created_at.slice(0, 10);
  const { data: existing } = await db
    .from("news")
    .select("id")
    .eq("tag", "주보소식")
    .gte("created_at", `${date}T00:00:00`)
    .lte("created_at", `${date}T23:59:59.999`)
    .limit(1)
    .maybeSingle();

  const images = await loadImages(post.content);
  if (!images.length) return { ok: true, msg: "주보 이미지 없음" };

  const { items = [] } = await askGemini<{ items?: { title?: string; content?: string }[] }>(
    key,
    "이것은 한국 교회 주보입니다. 주보의 '교회소식'(광고·알림) 부분에 있는 소식들을 순서대로 모두 찾아 JSON 으로만 답하세요: " +
      '{"items": [{"title": 소식 제목(짧게, 번호·기호 없이), "content": 소식 내용 전체(주보에 적힌 그대로, 줄바꿈 유지)}]}. ' +
      "예배 순서, 설교, 헌금자 명단, 봉사자 명단, 성경 암송, 기도 제목, 교우동정(입원·출산·장례 등 개인 소식), 새가족 명단은 넣지 마세요. 교회소식이 없으면 items 는 빈 배열.",
    images,
  );
  // 한 주보 = 소식 글 1개 (홈 화면 목록이 넘치지 않게), 본문에 항목들을 번호로
  const list = items.filter((i) => i.title?.trim());
  const [, m, d] = date.split("-").map(Number);
  const rows = list.length
    ? [
        {
          tag: "주보소식",
          title: `${m}월 ${d}일 교회소식`,
          content: list.map((i, n) => `${n + 1}. ${i.title!.trim()}\n${i.content?.trim() ?? ""}`.trim()).join("\n\n"),
          created_at: `${date}T12:00:00+09:00`,
        },
      ]
    : [];
  if (!rows.length) {
    if (existing) {
      const { error } = await db.from("news").delete().eq("id", existing.id);
      if (error) return { error: error.message };
      revalidatePath("/");
      revalidatePath("/board");
      return { ok: true, date, updated: 0 };
    }
    return { ok: true, msg: "교회소식 없음" };
  }
  const { error } = existing
    ? await db.from("news").update(rows[0]).eq("id", existing.id)
    : await db.from("news").insert(rows);
  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/board");
  revalidatePath("/info/bulletin");
  return { ok: true, date, [existing ? "updated" : "added"]: list.length };
}

async function syncSermon(): Promise<Out> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { error: "GEMINI_API_KEY 가 없습니다.", status: 500 };

  const db = getSupabaseAdmin();
  const { data: post } = await db
    .from("posts")
    .select("content,created_at")
    .eq("category", "주보")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!post) return { ok: true, msg: "주보 없음" };

  const date = post.created_at.slice(0, 10);
  const { data: exists } = await db.from("sermons").select("id,memory").eq("preached_at", date).limit(1).maybeSingle();
  if (exists?.memory) return { ok: true, msg: `${date} 설교·암송말씀 이미 있음` };

  // 주보 이미지들 → base64
  const urls = (post.content ?? "")
    .split("\n")
    .map((l: string) => l.replace("[이미지] ", "").trim())
    .filter((l: string) => /^https?:\/\/\S+\.(jpe?g|png)$/i.test(l))
    .slice(0, 4);
  const images = await Promise.all(
    urls.map(async (u: string) => {
      const r = await fetch(u);
      return {
        inline_data: {
          mime_type: r.headers.get("content-type") ?? "image/jpeg",
          data: Buffer.from(await r.arrayBuffer()).toString("base64"),
        },
      };
    }),
  );
  if (!images.length) return { ok: true, msg: "주보 이미지 없음" };

  const prompt =
    "이것은 한국 교회 주보입니다. 주일 오전(11시) 예배의 설교 정보를 찾아 JSON 으로만 답하세요: " +
    '{"title": 설교 제목(따옴표 없이), "verse": 성경 본문 (예: "하박국 3장 13~19절"), "preacher": 설교자 (예: "김준영 목사"), "memory": 이번 주 암송말씀 구절 본문 전체(따옴표 없이), "memoryRef": 암송말씀 출처 (예: "하박국 3장 19절")}. ' +
    "성경 이름은 줄이지 말고 \"하박국 3장 13~19절\" 형식으로 쓰세요. 모르면 해당 값은 null.";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, ...images] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0 },
      }),
    },
  );
  if (!res.ok) return { error: `Gemini ${res.status}: ${await res.text()}`, status: 502 };
  const out = await res.json();
  let info: { title?: string | null; verse?: string | null; preacher?: string | null; memory?: string | null; memoryRef?: string | null };
  try {
    info = JSON.parse(out.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}");
  } catch {
    return { error: "Gemini 응답을 읽지 못함", status: 502 };
  }
  const clean = (t: string) => t.replace(/^["'“‘]|["'”’]$/g, "").trim();
  const mem = { memory: info.memory ? clean(info.memory) : null, memory_ref: info.memoryRef ?? null };

  let error;
  if (exists) {
    // 설교는 이미 (직접) 입력됨 → 암송말씀만 채움
    ({ error } = await db.from("sermons").update(mem).eq("id", exists.id));
  } else {
    if (!info.title) return { ok: false, msg: "설교 제목을 찾지 못함", info };
    ({ error } = await db.from("sermons").insert({
      title: clean(info.title),
      verse: info.verse ?? null,
      preacher: info.preacher ?? "김준영 목사",
      preached_at: date,
      ...mem,
    }));
  }
  if (error) return { error: error.message, status: 500 };

  revalidatePath("/");
  return { ok: true, date, info };
}
