import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { requireAdmin } from "@/lib/requireAdmin";
import { syncBulletin } from "@/lib/bulletinSync";

/** 관리자 주보 올리기: 이미지들을 bulletin 저장소에 올리고 주보 글을 만든 뒤, 바로 설교·암송말씀 자동 읽기 */
export async function POST(req: Request) {
  let me;
  try {
    me = await requireAdmin(req);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  if (!me) return NextResponse.json({ error: "관리자만 할 수 있습니다." }, { status: 403 });

  const form = await req.formData();
  const date = String(form.get("date") ?? "");
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "날짜를 골라주세요." }, { status: 400 });
  if (!files.length) return NextResponse.json({ error: "주보 이미지를 골라주세요." }, { status: 400 });

  const db = getSupabaseAdmin();
  const urls: string[] = [];
  const stamp = Date.now();
  for (const [i, f] of files.entries()) {
    const path = `${date.slice(0, 4)}/${date}/${stamp}_${i}.jpg`;
    const { error } = await db.storage.from("bulletin").upload(path, f, { contentType: f.type || "image/jpeg", upsert: true });
    if (error) return NextResponse.json({ error: `이미지 올리기 실패: ${error.message}` }, { status: 500 });
    urls.push(db.storage.from("bulletin").getPublicUrl(path).data.publicUrl);
  }

  const [y, m, d] = date.split("-").map(Number);
  const { error } = await db.from("posts").insert({
    category: "주보",
    title: `${y}년 ${m}월 ${d}일 주보`,
    content: urls.join("\n"),
    created_at: `${date}T00:00:00+00:00`,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { status, ...sync } = await syncBulletin(); // 설교·암송말씀 바로 읽기 (실패해도 주보는 올라감)
  return NextResponse.json({ ok: true, sync, syncFailed: (status ?? 200) >= 400 });
}
