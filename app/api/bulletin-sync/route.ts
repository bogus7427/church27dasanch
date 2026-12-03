import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

/**
 * 최신 주보(이미지)를 무료 Google Gemini 로 읽어서 설교(제목·본문)를 sermons 표에 자동 추가.
 * Vercel Cron 이 매일 호출 (vercel.json). 이미 그 날짜 설교가 있으면 아무것도 안 함.
 * 필요한 환경변수: GEMINI_API_KEY (https://aistudio.google.com/apikey 무료), CRON_SECRET
 */
export async function GET(req: Request) {
  if (process.env.CRON_SECRET && req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: "GEMINI_API_KEY 가 없습니다." }, { status: 500 });

  const db = getSupabaseAdmin();
  const { data: post } = await db
    .from("posts")
    .select("content,created_at")
    .eq("category", "주보")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!post) return NextResponse.json({ ok: true, msg: "주보 없음" });

  const date = post.created_at.slice(0, 10);
  const { data: exists } = await db.from("sermons").select("id").eq("preached_at", date).limit(1);
  if (exists?.length) return NextResponse.json({ ok: true, msg: `${date} 설교 이미 있음` });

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
  if (!images.length) return NextResponse.json({ ok: true, msg: "주보 이미지 없음" });

  const prompt =
    "이것은 한국 교회 주보입니다. 주일 오전(11시) 예배의 설교 정보를 찾아 JSON 으로만 답하세요: " +
    '{"title": 설교 제목(따옴표 없이), "verse": 성경 본문 (예: "하박국 3장 13~19절"), "preacher": 설교자 (예: "김준영 목사")}. ' +
    "모르면 해당 값은 null.";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, ...images] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0 },
      }),
    },
  );
  if (!res.ok) return NextResponse.json({ error: `Gemini ${res.status}: ${await res.text()}` }, { status: 502 });
  const out = await res.json();
  let info: { title?: string | null; verse?: string | null; preacher?: string | null };
  try {
    info = JSON.parse(out.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}");
  } catch {
    return NextResponse.json({ error: "Gemini 응답을 읽지 못함" }, { status: 502 });
  }
  if (!info.title) return NextResponse.json({ ok: false, msg: "설교 제목을 찾지 못함", info });

  const { error } = await db.from("sermons").insert({
    title: info.title.replace(/^["'“‘]|["'”’]$/g, "").trim(),
    verse: info.verse ?? null,
    preacher: info.preacher ?? "김준영 목사",
    preached_at: date,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/");
  return NextResponse.json({ ok: true, date, info });
}
