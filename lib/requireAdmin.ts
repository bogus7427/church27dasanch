import "server-only";
import { getSupabaseAdmin } from "./supabase-admin";

/** 요청한 사람이 관리자인지 확인 (브라우저에서 보낸 로그인 토큰으로) */
export async function requireAdmin(req: Request) {
  const supabaseAdmin = getSupabaseAdmin();
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data } = await supabaseAdmin.auth.getUser(token);
  if (!data.user) return null;
  const { data: p } = await supabaseAdmin.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  return p?.role === "admin" ? data.user : null;
}
