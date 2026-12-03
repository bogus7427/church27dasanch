import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { requireAdmin } from "@/lib/requireAdmin";

/** 회원 탈퇴 처리 (로그인 계정까지 완전히 삭제) — 관리자만 */
export async function DELETE(req: Request) {
  let me;
  try {
    me = await requireAdmin(req);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  if (!me) return NextResponse.json({ error: "관리자만 할 수 있습니다." }, { status: 403 });

  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) return NextResponse.json({ error: "회원 id 가 없습니다." }, { status: 400 });
  if (id === me.id) return NextResponse.json({ error: "본인 계정은 여기서 삭제할 수 없습니다." }, { status: 400 });

  const { error } = await getSupabaseAdmin().auth.admin.deleteUser(id); // profiles·댓글은 연결되어 함께 삭제됨
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
