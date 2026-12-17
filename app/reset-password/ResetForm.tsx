"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

/** 비밀번호 재설정 메일의 링크로 들어오는 화면: 새 비밀번호 정하기 */
export default function ResetForm() {
  const router = useRouter();
  // checking: 링크 확인 중 · ready: 새 비밀번호 입력 · invalid: 링크가 없거나 만료 · done: 변경 완료
  const [state, setState] = useState<"checking" | "ready" | "invalid" | "done">("checking");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // 메일 링크의 토큰은 supabase 가 주소에서 읽어 로그인 상태로 만듦
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setState("ready");
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setState("ready");
    });
    // 링크 오류(만료 등)는 주소 뒤에 error 로 옴
    const linkError = /error=/.test(location.hash + location.search);
    const t = setTimeout(() => setState((s) => (s === "checking" ? "invalid" : s)), linkError ? 0 : 4000);
    return () => {
      data.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) return setError("비밀번호는 6자 이상이어야 합니다.");
    if (password !== password2) return setError("비밀번호가 서로 다릅니다.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      if (error.message.includes("different from the old")) return setError("이전과 다른 비밀번호를 입력해 주세요.");
      return setError(error.message);
    }
    setState("done");
    setTimeout(() => router.push("/"), 2000);
  }

  const input =
    "w-full rounded-xl border border-navy/15 bg-white px-4 py-3.5 text-navy outline-none transition placeholder:text-navy/30 focus:border-navy";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-16">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-[0_40px_80px_-30px_rgba(22,56,79,0.3)]">
        <div className="px-6 pb-4 pt-6" style={{ background: "#7fd0ea" }}>
          <h1 className="text-4xl font-black tracking-tight text-black">새 비밀번호</h1>
          <p className="mt-1 text-sm font-bold text-black/70">앞으로 사용할 비밀번호를 정해 주세요</p>
        </div>

        <div className="space-y-4 p-6 sm:p-8">
          {state === "checking" && <p className="py-6 text-center text-navy/50">링크를 확인하는 중…</p>}

          {state === "invalid" && (
            <div className="space-y-4 text-center">
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                링크가 만료되었거나 올바르지 않습니다. 로그인 화면의 ‘비밀번호를 잊으셨나요?’에서 메일을 다시 받아 주세요.
              </p>
              <Link href="/login" className="btn inline-block rounded-xl bg-navy px-6 py-3 text-white">
                로그인 화면으로
              </Link>
            </div>
          )}

          {state === "ready" && (
            <form onSubmit={onSubmit} className="space-y-3">
              <input
                className={input}
                type="password"
                placeholder="새 비밀번호 (6자 이상)"
                autoComplete="new-password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <input
                className={input}
                type="password"
                placeholder="새 비밀번호 확인"
                autoComplete="new-password"
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                required
              />
              {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
              <button disabled={loading} className="btn w-full rounded-xl bg-navy py-3 text-white transition hover:bg-black disabled:opacity-50">
                {loading ? "바꾸는 중..." : "비밀번호 바꾸기"}
              </button>
            </form>
          )}

          {state === "done" && (
            <p className="rounded-lg bg-green-50 px-4 py-3 text-center text-sm text-green-700">
              비밀번호를 바꿨습니다. 잠시 후 홈으로 이동합니다.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
