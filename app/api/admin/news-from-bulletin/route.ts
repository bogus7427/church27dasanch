import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { requireAdmin } from "@/lib/requireAdmin";
import { askGemini } from "@/lib/bulletinSync";

/** 관리자 소식 탭: 주보 이미지를 올리면 AI로 교회소식을 분석해 news(주보소식)에 자동 등록 */
export async function POST(req: Request) {
  let me;
  try {
    me = await requireAdmin(req);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  if (!me) return NextResponse.json({ error: "관리자만 할 수 있습니다." }, { status: 403 });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: "GEMINI_API_KEY 가 설정되지 않았습니다." }, { status: 500 });

  const form = await req.formData();
  const date = String(form.get("date") ?? "");
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "날짜를 골라주세요." }, { status: 400 });
  if (!files.length) return NextResponse.json({ error: "주보 이미지를 골라주세요." }, { status: 400 });

  const images = await Promise.all(
    files.map(async (f) => ({
      inline_data: {
        mime_type: f.type || "image/jpeg",
        data: Buffer.from(await f.arrayBuffer()).toString("base64"),
      },
    })),
  );

  let items: { title?: string; content?: string }[] = [];
  try {
    const res = await askGemini<{ items?: { title?: string; content?: string }[] }>(
      key,
      "이것은 한국 교회 주보입니다. 주보의 '교회소식'(광고·알림) 부분에 있는 소식들을 순서대로 모두 찾아 JSON 으로만 답하세요: " +
        '{"items": [{"title": 소식 제목(짧게, 번호·기호 없이), "content": 소식 내용 전체(주보에 적힌 그대로, 줄바꿈 유지)}]}. ' +
        "예배 순서, 설교, 헌금자 명단, 봉사자 명단, 성경 암송, 기도 제목, 교우동정(입원·출산·장례 등 개인 소식), 새가족 명단은 넣지 마세요. 교회소식이 없으면 items 는 빈 배열.",
      images,
    );
    items = (res.items ?? []).filter((i) => i.title?.trim());
  } catch (e) {
    return NextResponse.json({ error: `주보 분석 실패: ${(e as Error).message}` }, { status: 500 });
  }

  if (!items.length) {
    return NextResponse.json({ error: "주보 이미지에서 교회소식을 찾지 못했습니다." }, { status: 400 });
  }

  const db = getSupabaseAdmin();
  const [, m, d] = date.split("-").map(Number);
  const row = {
    tag: "주보소식",
    title: `${m}월 ${d}일 교회소식`,
    content: items.map((i, n) => `${n + 1}. ${i.title!.trim()}\n${i.content?.trim() ?? ""}`.trim()).join("\n\n"),
    created_at: `${date}T12:00:00+09:00`,
  };

  const { data: existing } = await db
    .from("news")
    .select("id")
    .eq("tag", "주보소식")
    .gte("created_at", `${date}T00:00:00`)
    .lte("created_at", `${date}T23:59:59.999`)
    .limit(1)
    .maybeSingle();

  const { error } = existing
    ? await db.from("news").update(row).eq("id", existing.id)
    : await db.from("news").insert([row]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/");
  revalidatePath("/board");
  return NextResponse.json({ ok: true, count: items.length, title: row.title });
}
