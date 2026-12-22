"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { shrinkImage } from "@/lib/shrinkImage";
import { GREET_TEXTS, HOME_TEXTS } from "@/lib/siteTexts";
import { ROLE_LABEL, useProfile, type Role } from "@/lib/useProfile";

// ─── 테이블 설정: 여기만 고치면 관리자 화면 항목이 바뀝니다 ───────────────
type FieldType = "text" | "textarea" | "date" | "number" | "checkbox" | "image" | "url";
type Field = { key: string; label: string; type: FieldType; required?: boolean; list?: boolean };
type TableCfg = { table: string; label: string; order: { col: string; asc: boolean }; fields: Field[] };

const TABLES: TableCfg[] = [
  {
    table: "posts",
    label: "게시판",
    order: { col: "created_at", asc: false },
    fields: [
      { key: "category", label: "분류", type: "text", required: true, list: true },
      { key: "title", label: "제목", type: "text", required: true, list: true },
      { key: "content", label: "내용", type: "textarea" },
      { key: "image_url", label: "이미지 (선택)", type: "image", list: true },
      { key: "author_name", label: "작성자 표시", type: "text", list: true },
      { key: "created_at", label: "날짜", type: "date", list: true },
    ],
  },
  {
    table: "worships",
    label: "예배",
    order: { col: "sort_order", asc: true },
    fields: [
      { key: "name", label: "예배 이름", type: "text", required: true, list: true },
      { key: "time", label: "시간", type: "text", required: true, list: true },
      { key: "place", label: "장소", type: "text", list: true },
      { key: "sort_order", label: "순서", type: "number", list: true },
    ],
  },
  {
    table: "sermons",
    label: "설교",
    order: { col: "preached_at", asc: false },
    fields: [
      { key: "title", label: "제목", type: "text", required: true, list: true },
      { key: "verse", label: "본문", type: "text", list: true },
      { key: "preacher", label: "설교자", type: "text" },
      { key: "video_url", label: "유튜브 주소", type: "url" },
      { key: "preached_at", label: "날짜", type: "date", required: true, list: true },
    ],
  },
  {
    table: "news",
    label: "소식",
    order: { col: "created_at", asc: false },
    fields: [
      { key: "tag", label: "분류", type: "text", required: true, list: true },
      { key: "title", label: "제목", type: "text", required: true, list: true },
      { key: "content", label: "내용", type: "textarea" },
      { key: "created_at", label: "날짜", type: "date", list: true },
    ],
  },
  {
    table: "photos",
    label: "사진",
    order: { col: "taken_at", asc: false },
    fields: [
      { key: "image_url", label: "사진", type: "image", required: true, list: true },
      { key: "title", label: "제목", type: "text", required: true, list: true },
      { key: "album", label: "앨범", type: "text", required: true, list: true },
      { key: "description", label: "설명", type: "textarea" },
      { key: "taken_at", label: "날짜", type: "date", required: true, list: true },
      { key: "featured", label: "큰 사진으로 표시", type: "checkbox", list: true },
    ],
  },
];

type Row = Record<string, unknown> & { id: number | string };
type Tab = string; // 테이블 이름 | "members" | "comments"

const input = "w-full rounded-lg border border-navy/15 bg-white px-3 py-2.5 text-navy outline-none focus:border-navy";

export default function AdminPage() {
  const { user, isAdmin, loading } = useProfile();
  const [tab, setTab] = useState<Tab>("bulletin");

  if (loading) return <p className="py-40 text-center text-navy/40">불러오는 중…</p>;
  if (!user || !isAdmin)
    return (
      <div className="py-40 text-center">
        <p className="text-2xl text-navy">관리자만 들어올 수 있습니다.</p>
        <Link href={user ? "/" : "/login"} className="btn mt-6 inline-block rounded-full bg-navy px-6 py-2 text-white">
          {user ? "홈으로" : "로그인"}
        </Link>
      </div>
    );

  // 용도별 묶음 (자주 쓰는 것부터)
  const groups: { h: string; tabs: [Tab, string][] }[] = [
    { h: "매주 올리기", tabs: [["bulletin", "주보 올리기"], ["sermons", "설교"], ["news", "소식"], ["posts", "게시판"]] },
    { h: "사진", tabs: [["photos", "다산앨범 사진"]] },
    { h: "홈페이지 글", tabs: [["texts", "메인 문구"], ["events", "주요 행사"], ["greet", "인사말"], ["worships", "예배시간"]] },
    { h: "회원·댓글", tabs: [["members", "회원"], ["comments", "댓글"]] },
    { h: "설정", tabs: [["settings", "SNS 주소"]] },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-4xl text-navy">관리자</h1>
      <p className="mt-2 text-navy/50">추가 · 수정 · 삭제한 내용은 홈페이지에 최대 1분 안에 반영됩니다.</p>

      <nav className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label="관리 메뉴">
        {groups.map((g) => (
          <div key={g.h} className={`rounded-2xl p-4 ${g.tabs.some(([k]) => k === tab) ? "bg-cream" : "bg-white"}`}>
            <p className="mb-2 text-xs font-bold tracking-widest text-navy/50">{g.h}</p>
            <div className="flex flex-wrap gap-2">
              {g.tabs.map(([k, l]) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={`btn rounded-full px-4 py-1.5 text-sm transition ${tab === k ? "bg-navy text-white" : "bg-navy/5 text-navy hover:bg-navy/10"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-8">
        {tab === "bulletin" ? (
          <BulletinUpload />
        ) : tab === "texts" ? (
          <HomeTexts key="home" items={HOME_TEXTS.filter((t) => t.key !== "home_events" && t.key !== "home_events_title")} prefix="home_" note="메인 화면의 인사 글·올해 표어·실천사항, 예배안내의 주중 모임입니다. 여러 칸은 | 로 나눕니다. (주요 행사는 ‘주요 행사’ 메뉴에서)" />
        ) : tab === "events" ? (
          <EventsAdmin />
        ) : tab === "greet" ? (
          <HomeTexts key="greet" items={GREET_TEXTS} prefix="greet_" note="교회소개 > 인사말 페이지의 글입니다." />
        ) : tab === "settings" ? (
          <Settings />
        ) : tab === "members" ? (
          <Members />
        ) : tab === "comments" ? (
          <CommentsAdmin />
        ) : (
          <Crud key={tab} cfg={TABLES.find((t) => t.table === tab)!} />
        )}
      </div>
    </div>
  );
}

// ─── 공통 CRUD ───────────────────────────────────────────────────────────
function Crud({ cfg }: { cfg: TableCfg }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null); // id 가 "new" 면 새로 추가
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(cfg.table).select("*").order(cfg.order.col, { ascending: cfg.order.asc });
    if (error) setErr(error.message);
    setRows((data as Row[]) ?? []);
  }, [cfg]);

  useEffect(() => {
    load();
  }, [load]);

  const blank = (): Row => ({
    id: "new",
    ...Object.fromEntries(
      cfg.fields.map((f) => [f.key, f.type === "checkbox" ? false : f.type === "date" ? new Date().toISOString().slice(0, 10) : ""]),
    ),
  });

  async function remove(r: Row) {
    if (!confirm("정말 삭제할까요? 되돌릴 수 없습니다.")) return;
    const { error } = await supabase.from(cfg.table).delete().eq("id", r.id);
    if (error) return setErr(error.message);
    // 직접 올린 사진이면 저장소에서도 삭제
    const url = String(r.image_url ?? "");
    const marker = "/storage/v1/object/public/photos/";
    if (url.includes(marker)) await supabase.storage.from("photos").remove([url.split(marker)[1]]);
    load();
  }

  const listFields = cfg.fields.filter((f) => f.list);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-navy/60">
          {cfg.label} <b className="text-navy">{rows.length}</b>개
        </p>
        <button onClick={() => setEditing(blank())} className="btn rounded-full bg-gold px-5 py-1.5 text-white hover:bg-navy">
          + 업로드
        </button>
      </div>
      {err && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{err}</p>}
      {cfg.table === "news" && <NewsFromBulletin onDone={load} />}
      {cfg.table === "photos" && <PhotosBulk albums={[...new Set(rows.map((r) => String(r.album ?? "")).filter(Boolean))]} onDone={load} />}

      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-navy/10 text-navy/50">
            <tr>
              {listFields.map((f) => (
                <th key={f.key} className="px-4 py-3 font-normal">
                  {f.label}
                </th>
              ))}
              <th className="w-32 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)} className="border-b border-navy/5 last:border-0 hover:bg-cream/40">
                {listFields.map((f) => (
                  <td key={f.key} className="px-4 py-3 text-navy">
                    <Cell f={f} v={r[f.key]} />
                  </td>
                ))}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button onClick={() => setEditing(r)} className="mr-3 text-navy/60 hover:text-navy">
                    수정
                  </button>
                  <button onClick={() => remove(r)} className="text-red-400 hover:text-red-600">
                    삭제
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={listFields.length + 1} className="px-4 py-10 text-center text-navy/40">
                  내용이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <Editor
          cfg={cfg}
          row={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function NewsFromBulletin({ onDone }: { onDone: () => void }) {
  const sunday = () => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [date, setDate] = useState(sunday);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!files.length) return setMsg({ ok: false, text: "주보 이미지를 골라주세요." });
    setBusy(true);
    setMsg({ ok: true, text: "주보 이미지를 분석해 교회소식을 올리는 중…" });
    const form = new FormData();
    form.append("date", date);
    for (const f of files) form.append("files", await shrinkImage(f, 2000, 0.85));
    const { data: s } = await supabase.auth.getSession();
    const res = await fetch("/api/admin/news-from-bulletin", {
      method: "POST",
      headers: { Authorization: `Bearer ${s.session?.access_token ?? ""}` },
      body: form,
    });
    const j = (await res.json().catch(() => ({}))) as { error?: string; title?: string; count?: number };
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: j.error ?? "올리지 못했습니다." });
    setFiles([]);
    setMsg({ ok: true, text: `'${j.title ?? "교회소식"}'에 ${j.count ?? 0}개 소식을 분석해 올렸습니다.` });
    onDone();
  }

  return (
    <form onSubmit={submit} className="mb-6 space-y-3 rounded-2xl bg-white p-6">
      <p className="text-sm font-medium text-navy">주보 이미지로 교회소식 자동 올리기</p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block text-xs text-navy/60">주보 날짜</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} required />
        </label>
        <label className="min-w-[220px] flex-1 block">
          <span className="mb-1 block text-xs text-navy/60">주보 이미지 (여러 장 가능)</span>
          <input type="file" accept="image/*" multiple onChange={(e) => setFiles([...(e.target.files ?? [])])} className={input} />
        </label>
        <button disabled={busy} className="btn rounded-xl bg-navy px-5 py-2.5 text-sm text-white disabled:opacity-50">
          {busy ? "분석 중…" : "주보 분석 후 올리기"}
        </button>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-[#3fa58a]" : "text-red-600"}`}>{msg.text}</p>}
    </form>
  );
}

// 다산앨범: 사진 여러 장을 한 번에 올리기
function PhotosBulk({ albums, onDone }: { albums: string[]; onDone: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [album, setAlbum] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [inputKey, setInputKey] = useState(0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!files.length) return setMsg({ ok: false, text: "사진을 골라주세요." });
    if (!album.trim()) return setMsg({ ok: false, text: "앨범 이름을 적어주세요." });
    setBusy(true);
    let done = 0;
    const failed: string[] = [];
    for (const original of files) {
      setMsg({ ok: true, text: `올리는 중… ${done + failed.length + 1} / ${files.length}` });
      try {
        const file = await shrinkImage(original);
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${date}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("photos").upload(path, file, { contentType: file.type });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("photos").getPublicUrl(path);
        const { error } = await supabase.from("photos").insert({
          image_url: pub.publicUrl,
          title: title.trim() || album.trim(),
          album: album.trim(),
          taken_at: date,
          featured: false,
        });
        if (error) {
          await supabase.storage.from("photos").remove([path]);
          throw error;
        }
        done++;
      } catch {
        failed.push(original.name);
      }
    }
    setBusy(false);
    setFiles([]);
    setInputKey((k) => k + 1);
    setMsg(
      failed.length
        ? { ok: false, text: `${done}장 올렸고, ${failed.length}장은 실패했습니다: ${failed.join(", ")}` }
        : { ok: true, text: `사진 ${done}장을 올렸습니다.` },
    );
    onDone();
  }

  return (
    <form onSubmit={submit} className="mb-6 space-y-3 rounded-2xl bg-white p-6">
      <p className="text-sm font-medium text-navy">사진 여러 장 한꺼번에 올리기</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs text-navy/60">앨범 이름 *</span>
          <input list="album-names" value={album} onChange={(e) => setAlbum(e.target.value)} className={input} placeholder="예: 2026 성탄절" />
          <datalist id="album-names">
            {albums.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-navy/60">제목 (비우면 앨범 이름)</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-navy/60">날짜 *</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} required />
        </label>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-[220px] flex-1 block">
          <span className="mb-1 block text-xs text-navy/60">사진 (여러 장 선택 가능 · Ctrl 또는 Shift 누르고 클릭)</span>
          <input key={inputKey} type="file" accept="image/*" multiple onChange={(e) => setFiles([...(e.target.files ?? [])])} className={input} />
        </label>
        <button disabled={busy} className="btn rounded-xl bg-navy px-5 py-2.5 text-sm text-white disabled:opacity-50">
          {busy ? "올리는 중…" : files.length ? `${files.length}장 올리기` : "올리기"}
        </button>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-[#3fa58a]" : "text-red-600"}`}>{msg.text}</p>}
    </form>
  );
}

function Cell({ f, v }: { f: Field; v: unknown }) {
  if (f.type === "image") return v ? <img src={String(v)} alt="" className="h-12 w-16 rounded object-cover" /> : null;
  if (f.type === "checkbox") return <span>{v ? "✔" : ""}</span>;
  if (f.type === "date") return <span className="text-navy/60">{String(v ?? "").slice(0, 10)}</span>;
  return <span className="line-clamp-1">{String(v ?? "")}</span>;
}

function Editor({ cfg, row, onClose, onSaved }: { cfg: TableCfg; row: Row; onClose: () => void; onSaved: () => void }) {
  const [data, setData] = useState<Row>(row);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const isNew = row.id === "new";

  async function upload(key: string, original: File) {
    setBusy(true);
    setErr("");
    const file = await shrinkImage(original); // 용량 절약: 긴 쪽 1280px JPEG로 줄여서 저장
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("photos").upload(path, file, { contentType: file.type });
    setBusy(false);
    if (error) return setErr(`업로드 실패: ${error.message}`);
    const { data: pub } = supabase.storage.from("photos").getPublicUrl(path);
    setData((d) => ({ ...d, [key]: pub.publicUrl }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    for (const f of cfg.fields) if (f.required && !data[f.key] && data[f.key] !== 0) return setErr(`'${f.label}'을(를) 입력해주세요.`);
    setBusy(true);
    const payload = Object.fromEntries(
      cfg.fields.map((f) => {
        const v = data[f.key];
        if (f.type === "number") return [f.key, v === "" || v == null ? null : Number(v)];
        if (f.type === "checkbox") return [f.key, !!v];
        return [f.key, v === "" ? null : v];
      }),
    );
    const { error } = isNew
      ? await supabase.from(cfg.table).insert(payload)
      : await supabase.from(cfg.table).update(payload).eq("id", row.id);
    setBusy(false);
    if (error) return setErr(error.message);
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-background p-8 shadow-2xl"
      >
        <h2 className="text-2xl text-navy">
          {cfg.label} {isNew ? "추가" : "수정"}
        </h2>
        <div className="mt-6 space-y-4">
          {cfg.fields.map((f) => {
            const v = data[f.key];
            const set = (val: unknown) => setData((d) => ({ ...d, [f.key]: val }));
            return (
              <label key={f.key} className="block">
                <span className="mb-1.5 block text-sm text-navy/60">
                  {f.label} {f.required && <span className="text-gold">*</span>}
                </span>
                {f.type === "textarea" ? (
                  <textarea className={`${input} min-h-32`} value={String(v ?? "")} onChange={(e) => set(e.target.value)} />
                ) : f.type === "checkbox" ? (
                  <input type="checkbox" className="h-5 w-5 accent-[#0b8fc0]" checked={!!v} onChange={(e) => set(e.target.checked)} />
                ) : f.type === "image" ? (
                  <div className="space-y-2">
                    {v ? <img src={String(v)} alt="" className="h-40 w-full rounded-lg object-cover" /> : null}
                    <input
                      type="file"
                      accept="image/*"
                      className="block w-full text-sm text-navy/60 file:mr-3 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:text-white"
                      onChange={(e) => e.target.files?.[0] && upload(f.key, e.target.files[0])}
                    />
                    <input className={input} placeholder="또는 이미지 주소 붙여넣기" value={String(v ?? "")} onChange={(e) => set(e.target.value)} />
                  </div>
                ) : (
                  <input
                    className={input}
                    type={f.type === "date" ? "date" : f.type === "number" ? "number" : f.type === "url" ? "url" : "text"}
                    value={f.type === "date" ? String(v ?? "").slice(0, 10) : String(v ?? "")}
                    onChange={(e) => set(e.target.value)}
                  />
                )}
              </label>
            );
          })}
        </div>
        {err && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{err}</p>}
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onClose} className="btn flex-1 rounded-xl border border-navy/20 py-2.5 text-navy">
            취소
          </button>
          <button disabled={busy} className="btn flex-1 rounded-xl bg-navy py-2.5 text-white disabled:opacity-50">
            {busy ? "처리 중…" : "저장"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── 회원 관리: 역할 변경 ─────────────────────────────────────────────────
type Member = {
  id: string;
  email: string | null;
  full_name: string | null;
  gender: string | null;
  phone: string | null;
  address: string | null;
  role: Role;
  created_at: string;
  last_sign_in_at: string | null;
};

function Members() {
  const { user } = useProfile();
  const [rows, setRows] = useState<Member[]>([]);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id,email,full_name,gender,phone,address,role,created_at,last_sign_in_at")
      .order("created_at", { ascending: false });
    if (error) setErr(error.message);
    setRows((data as Member[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function changeRole(m: Member, role: Role) {
    if (m.id === user?.id && role !== "admin" && !confirm("본인의 관리자 권한을 해제하면 이 페이지에 다시 들어올 수 없습니다. 계속할까요?")) return;
    const { error } = await supabase.from("profiles").update({ role }).eq("id", m.id);
    if (error) return setErr(error.message);
    load();
  }

  async function removeMember(m: Member) {
    if (!confirm(`${m.full_name ?? m.email} 회원을 탈퇴 처리할까요?\n로그인 계정, 프로필, 작성한 댓글이 모두 삭제되며 되돌릴 수 없습니다.`)) return;
    const { data: s } = await supabase.auth.getSession();
    const res = await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${s.session?.access_token ?? ""}` },
      body: JSON.stringify({ id: m.id }),
    });
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return setErr(j.error ?? "삭제하지 못했습니다.");
    load();
  }

  const [editing, setEditing] = useState<Member | null>(null);

  async function saveMember(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: editing.full_name || null,
        gender: editing.gender || null,
        phone: editing.phone || null,
        address: editing.address || null,
      })
      .eq("id", editing.id);
    if (error) return setErr(error.message);
    setEditing(null);
    load();
  }

  return (
    <div>
      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <form onSubmit={saveMember} onClick={(e) => e.stopPropagation()} className="w-full max-w-md space-y-4 rounded-3xl bg-background p-8 shadow-2xl">
            <h2 className="text-2xl text-navy">회원 정보 수정</h2>
            <p className="text-sm text-navy/50">{editing.email}</p>
            {(
              [
                ["full_name", "이름"],
                ["phone", "전화번호"],
                ["address", "주소"],
              ] as const
            ).map(([k, l]) => (
              <label key={k} className="block">
                <span className="mb-1.5 block text-sm text-navy/60">{l}</span>
                <input className={input} value={editing[k] ?? ""} onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} />
              </label>
            ))}
            <label className="block">
              <span className="mb-1.5 block text-sm text-navy/60">성별</span>
              <select className={input} value={editing.gender ?? ""} onChange={(e) => setEditing({ ...editing, gender: e.target.value || null })}>
                <option value="">선택 안 함</option>
                <option value="남">남</option>
                <option value="여">여</option>
              </select>
            </label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn flex-1 rounded-xl border border-navy/20 py-2.5 text-navy">
                취소
              </button>
              <button className="btn flex-1 rounded-xl bg-navy py-2.5 text-white">저장</button>
            </div>
          </form>
        </div>
      )}
      <p className="mb-4 text-navy/60">
        회원 <b className="text-navy">{rows.length}</b>명 · 역할: 일반사용자(읽기) / 로그인사용자(읽기+댓글) / 관리자(모든 권한)
      </p>
      {err && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{err}</p>}
      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-navy/10 text-navy/50">
            <tr>
              {["이름", "이메일", "성별", "전화번호", "주소", "가입일", "역할", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} className="border-b border-navy/5 last:border-0">
                <td className="px-4 py-3 text-navy">{m.full_name ?? "-"}</td>
                <td className="px-4 py-3 text-navy/70">{m.email}</td>
                <td className="px-4 py-3 text-navy/70">{m.gender ?? "-"}</td>
                <td className="px-4 py-3 text-navy/70">{m.phone ?? "-"}</td>
                <td className="max-w-48 truncate px-4 py-3 text-navy/70">{m.address ?? "-"}</td>
                <td className="px-4 py-3 text-navy/50">{m.created_at.slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <select
                    value={m.role}
                    onChange={(e) => changeRole(m, e.target.value as Role)}
                    className="rounded-lg border border-navy/15 bg-white px-2 py-1.5 text-navy"
                  >
                    {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABEL[r]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button onClick={() => setEditing(m)} className="mr-3 text-navy/60 hover:text-navy">
                    수정
                  </button>
                  {m.id !== user?.id && (
                    <button onClick={() => removeMember(m)} className="text-red-400 hover:text-red-600">
                      탈퇴
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── SNS 설정 ──────────────────────────────────────────────────────────
const SNS_KEYS: [string, string, string][] = [
  ["sns_youtube", "유튜브", "https://www.youtube.com/@채널"],
  ["sns_instagram", "인스타그램", "https://www.instagram.com/계정"],
  ["sns_threads", "쓰레드", "https://www.threads.net/@계정"],
  ["sns_kakao", "카카오채널", "https://pf.kakao.com/_xxxxx"],
];

// ─── 주보 올리기 (올리면 설교·암송말씀을 자동으로 읽어 메인에 반영) ─────────────
function BulletinUpload() {
  const sunday = () => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay()); // 이번 주(지난) 주일
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [date, setDate] = useState(sunday);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [list, setList] = useState<{ id: number; title: string; content: string | null; created_at: string }[]>([]);
  const [editing, setEditing] = useState<{ id: number; title: string; created_at: string } | null>(null);

  const loadList = useCallback(async () => {
    const { data } = await supabase
      .from("posts")
      .select("id,title,content,created_at")
      .eq("category", "주보")
      .order("created_at", { ascending: false })
      .limit(30);
    setList(data ?? []);
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const { error } = await supabase
      .from("posts")
      .update({ title: editing.title.trim(), created_at: `${editing.created_at.slice(0, 10)}T00:00:00+00:00` })
      .eq("id", editing.id);
    if (error) return setMsg({ ok: false, text: error.message });
    setEditing(null);
    setMsg({ ok: true, text: "주보 정보를 수정했습니다." });
    loadList();
  }

  async function removeBulletin(item: { id: number; title: string; content: string | null }) {
    if (!confirm(`'${item.title}' 주보를 삭제할까요?`)) return;
    const { error } = await supabase.from("posts").delete().eq("id", item.id);
    if (error) return setMsg({ ok: false, text: error.message });
    const marker = "/storage/v1/object/public/bulletin/";
    const paths = (item.content ?? "")
      .split("\n")
      .map((u) => (u.includes(marker) ? u.split(marker)[1] : ""))
      .filter(Boolean);
    if (paths.length) await supabase.storage.from("bulletin").remove(paths);
    setMsg({ ok: true, text: "주보를 삭제했습니다." });
    loadList();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!files.length) return setMsg({ ok: false, text: "주보 이미지를 골라주세요." });
    setBusy(true);
    setMsg({ ok: true, text: "올리는 중… 주보 글자를 읽느라 30초쯤 걸릴 수 있어요." });
    const form = new FormData();
    form.append("date", date);
    // 글자가 읽히도록 크게(긴 쪽 2000px) 유지하면서 용량만 줄이기
    for (const f of files) form.append("files", await shrinkImage(f, 2000, 0.85));
    const { data: s } = await supabase.auth.getSession();
    const res = await fetch("/api/admin/bulletin", {
      method: "POST",
      headers: { Authorization: `Bearer ${s.session?.access_token ?? ""}` },
      body: form,
    });
    const j = (await res.json().catch(() => ({}))) as {
      error?: string;
      syncFailed?: boolean;
      sync?: { msg?: string; error?: string; info?: { title?: string; verse?: string; memory?: string; memoryRef?: string }; news?: { ok?: boolean; error?: string } };
    };
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: j.error ?? "올리지 못했습니다." });
    setFiles([]);
    loadList();
    const i = j.sync?.info;
    const newsNote = j.sync?.news?.error ? ` / 주보소식 오류: ${j.sync.news.error}` : j.sync?.news?.ok ? " / 주보소식도 함께 등록되었습니다." : "";
    setMsg(
      i?.title || i?.memory
        ? { ok: true, text: `주보를 올렸습니다. 읽은 내용 → 설교: ${i.title ?? "-"} (${i.verse ?? "-"}) / 암송말씀: ${i.memory ?? "-"} (${i.memoryRef ?? "-"})${newsNote}` }
        : { ok: !j.syncFailed, text: `주보는 올렸습니다. 자동 읽기: ${j.sync?.msg ?? j.sync?.error ?? "결과 없음"}${newsNote}` },
    );
  }

  return (
    <>
      <form onSubmit={submit} className="max-w-xl space-y-4 rounded-2xl bg-white p-8">
      <p className="text-sm text-navy/60">
        주보 사진(앞·뒷면)을 올리면 주보 메뉴에 올라가고, 설교 제목·본문·암송말씀을 자동으로 읽어 메인 화면에 바로 반영합니다.
      </p>
      <label className="block">
        <span className="mb-1.5 block text-sm text-navy/60">주보 날짜 (주일)</span>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} required />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-navy/60">주보 이미지 (여러 장 선택 가능, 순서대로)</span>
        <input type="file" accept="image/*" multiple onChange={(e) => setFiles([...(e.target.files ?? [])])} className={input} />
      </label>
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((f, i) => (
            <img key={i} src={URL.createObjectURL(f)} alt="" className="h-28 rounded-lg border border-navy/10 object-cover" />
          ))}
        </div>
      )}
      <button disabled={busy} className="btn rounded-full bg-navy px-6 py-2.5 text-white disabled:opacity-50">
        {busy ? "올리는 중…" : "주보 올리기"}
      </button>
      {msg && <p className={`text-sm ${msg.ok ? "text-[#3fa58a]" : "text-red-600"}`}>{msg.text}</p>}
    </form>

    <div className="mt-8 max-w-2xl space-y-4">
      <p className="text-navy/60">
        올라간 주보 <b className="text-navy">{list.length}</b>개
      </p>
      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy/10 text-navy/50">
            <tr>
              <th className="px-4 py-3 font-normal">제목</th>
              <th className="px-4 py-3 font-normal">날짜</th>
              <th className="w-32 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.id} className="border-b border-navy/5 last:border-0 hover:bg-cream/40">
                <td className="px-4 py-3 text-navy">{b.title}</td>
                <td className="px-4 py-3 text-navy/60">{b.created_at.slice(0, 10)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setEditing({ id: b.id, title: b.title, created_at: b.created_at.slice(0, 10) })}
                    className="mr-3 text-navy/60 hover:text-navy"
                  >
                    수정
                  </button>
                  <button type="button" onClick={() => removeBulletin(b)} className="text-red-400 hover:text-red-600">
                    삭제
                  </button>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-navy/40">
                  올라간 주보가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <form onSubmit={saveEdit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="text-lg font-medium text-navy">주보 수정</h3>
          <label className="block">
            <span className="mb-1.5 block text-sm text-navy/60">제목</span>
            <input className={input} required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-navy/60">날짜</span>
            <input type="date" className={input} required value={editing.created_at} onChange={(e) => setEditing({ ...editing, created_at: e.target.value })} />
          </label>
          <div className="flex gap-2">
            <button className="btn rounded-xl bg-navy px-6 py-2 text-white">저장</button>
            <button type="button" onClick={() => setEditing(null)} className="btn rounded-xl bg-navy/5 px-6 py-2 text-navy hover:bg-navy/10">
              취소
            </button>
          </div>
        </form>
      )}
    </div>
  </>
  );
}

// ─── 메인 문구 (site_settings 표, 비우면 기본 문구) ─────────────────────────
type TextItem = { key: string; label: string; multiline: boolean; default: string };
function HomeTexts({ items, prefix, note }: { items: readonly TextItem[]; prefix: string; note: string }) {
  const [vals, setVals] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key,value")
      .like("key", `${prefix}%`)
      .then(({ data }) => {
        const got = Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));
        setVals(Object.fromEntries(items.map((t) => [t.key, got[t.key] || t.default])));
      });
  }, [items, prefix]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const rows = items.map((t) => ({ key: t.key, label: t.label, value: (vals[t.key] ?? "").trim(), updated_at: new Date().toISOString() }));
    const { error } = await supabase.from("site_settings").upsert(rows);
    setBusy(false);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "저장했습니다. 홈페이지에 1분 안에 반영됩니다." });
  }

  return (
    <form onSubmit={save} className="max-w-2xl space-y-4 rounded-2xl bg-white p-8">
      <p className="text-sm text-navy/60">{note} 비워두면 처음 문구로 돌아갑니다. 줄바꿈도 그대로 보입니다.</p>
      {items.map((t) => (
        <label key={t.key} className="block">
          <span className="mb-1.5 block text-sm text-navy/60">{t.label}</span>
          {t.multiline ? (
            <textarea className={`${input} min-h-48 leading-7`} value={vals[t.key] ?? ""} onChange={(e) => setVals((v) => ({ ...v, [t.key]: e.target.value }))} />
          ) : (
            <input className={input} value={vals[t.key] ?? ""} onChange={(e) => setVals((v) => ({ ...v, [t.key]: e.target.value }))} />
          )}
        </label>
      ))}
      <button disabled={busy} className="btn rounded-full bg-navy px-6 py-2.5 text-white disabled:opacity-50">
        {busy ? "저장 중…" : "저장"}
      </button>
      {msg && <p className={`text-sm ${msg.ok ? "text-[#3fa58a]" : "text-red-600"}`}>{msg.text}</p>}
    </form>
  );
}

// ─── 주요 행사 (site_settings 의 home_events: "날짜 | 행사 이름 | 설명" 줄들) ──────────
type EventRow = { date: string; title: string; desc: string };
const EV_KEY = "home_events";
const EV_TITLE_KEY = "home_events_title";
const clean = (v: string) => v.replace(/\|/g, "/").replace(/\s*\n\s*/g, " ").trim(); // 구분자 | 와 줄바꿈 제거

function EventsAdmin() {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [title, setTitle] = useState("");
  const [savedTitle, setSavedTitle] = useState("");
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [form, setForm] = useState<EventRow>({ date: "", title: "", desc: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key,value")
      .in("key", [EV_KEY, EV_TITLE_KEY])
      .then(({ data }) => {
        const got = Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));
        setRows(
          (got[EV_KEY] ?? "")
            .split(/\r?\n/)
            .map((l: string) => l.split("|").map((c) => c.trim()))
            .filter((r: string[]) => r[0] || r[1])
            .map(([date = "", t = "", desc = ""]: string[]) => ({ date, title: t, desc })),
        );
        setTitle(got[EV_TITLE_KEY] ?? "");
        setSavedTitle(got[EV_TITLE_KEY] ?? "");
      });
  }, []);

  async function persist(next: EventRow[], nextTitle: string, okText: string) {
    setBusy(true);
    const now = new Date().toISOString();
    const value = next.map((r) => [r.date, r.title, r.desc].map(clean).join(" | ")).join("\n");
    const { error } = await supabase.from("site_settings").upsert([
      { key: EV_KEY, label: "주요 행사", value, updated_at: now },
      { key: EV_TITLE_KEY, label: "주요 행사 제목", value: nextTitle.trim(), updated_at: now },
    ]);
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message }), false;
    setRows(next);
    setSavedTitle(nextTitle.trim());
    setMsg({ ok: true, text: `${okText} 홈페이지에 1분 안에 반영됩니다.` });
    return true;
  }

  function startEdit(i: number | "new") {
    setEditing(i);
    setForm(i === "new" ? { date: "", title: "", desc: "" } : rows[i]);
    setMsg(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return setMsg({ ok: false, text: "행사 이름을 입력해 주세요." });
    const row = { date: clean(form.date), title: clean(form.title), desc: clean(form.desc) };
    const next = editing === "new" ? [...rows, row] : rows.map((r, i) => (i === editing ? row : r));
    if (await persist(next, savedTitle, editing === "new" ? "행사를 추가했습니다." : "행사를 수정했습니다.")) setEditing(null);
  }

  async function remove(i: number) {
    if (!confirm(`‘${rows[i].title}’ 행사를 삭제할까요?`)) return;
    if (editing !== null) setEditing(null);
    await persist(rows.filter((_, j) => j !== i), savedTitle, "행사를 삭제했습니다.");
  }

  async function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    await persist(next, savedTitle, "순서를 바꿨습니다.");
  }

  const evForm = (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border-2 border-navy/10 bg-cream/50 p-5">
      <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
        <label className="block">
          <span className="mb-1.5 block text-sm text-navy/60">날짜</span>
          <input className={input} placeholder="예: 4월 10일, 2027년 5월" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm text-navy/60">행사 이름 *</span>
          <input className={input} placeholder="예: 120주년 임직식" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm text-navy/60">설명</span>
        <input className={input} placeholder="예: 교회 설립 120주년을 기념하는 임직 감사예배" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} />
      </label>
      <div className="flex gap-2">
        <button disabled={busy} className="btn rounded-full bg-navy px-5 py-2 text-white disabled:opacity-50">
          {busy ? "저장 중…" : editing === "new" ? "추가" : "수정 저장"}
        </button>
        <button type="button" onClick={() => setEditing(null)} className="btn rounded-full bg-white px-5 py-2 text-navy">
          취소
        </button>
      </div>
    </form>
  );

  return (
    <div className="max-w-3xl space-y-6 rounded-2xl bg-white p-8">
      <p className="text-sm text-navy/60">메인 화면 ‘교회 소식’ 위에 카드로 보입니다. 행사가 하나도 없으면 그 칸은 숨겨집니다.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          persist(rows, title, "제목을 저장했습니다.");
        }}
        className="flex flex-wrap items-end gap-2"
      >
        <label className="block min-w-60 flex-1">
          <span className="mb-1.5 block text-sm text-navy/60">주요 행사 제목</span>
          <input className={input} placeholder="예: 교회 설립 120주년 주요 행사" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <button disabled={busy || title.trim() === savedTitle} className="btn rounded-full bg-navy px-5 py-2.5 text-white disabled:opacity-40">
          제목 저장
        </button>
      </form>

      <ul className="space-y-3">
        {rows.length === 0 && <li className="rounded-xl bg-cream/50 py-8 text-center text-navy/40">등록된 행사가 없습니다.</li>}
        {rows.map((r, i) =>
          editing === i ? (
            <li key={i}>{evForm}</li>
          ) : (
            <li key={i} className="flex flex-wrap items-center gap-3 rounded-xl border border-navy/10 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-gold">{r.date || "날짜 없음"}</p>
                <p className="text-lg font-bold text-navy">{r.title}</p>
                {r.desc && <p className="text-sm text-navy/60">{r.desc}</p>}
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="위로" className="rounded-full bg-navy/5 px-2.5 py-1.5 text-sm text-navy disabled:opacity-30">
                  ↑
                </button>
                <button onClick={() => move(i, 1)} disabled={busy || i === rows.length - 1} aria-label="아래로" className="rounded-full bg-navy/5 px-2.5 py-1.5 text-sm text-navy disabled:opacity-30">
                  ↓
                </button>
                <button onClick={() => startEdit(i)} disabled={busy} className="btn rounded-full bg-navy px-4 py-1.5 text-sm text-white">
                  수정
                </button>
                <button onClick={() => remove(i)} disabled={busy} className="btn rounded-full bg-red-50 px-4 py-1.5 text-sm text-red-600 hover:bg-red-100">
                  삭제
                </button>
              </div>
            </li>
          ),
        )}
      </ul>

      {editing === "new" ? (
        evForm
      ) : (
        <button onClick={() => startEdit("new")} className="btn rounded-full bg-gold px-6 py-2.5 text-white">
          + 행사 추가
        </button>
      )}
      {msg && <p className={`text-sm ${msg.ok ? "text-[#3fa58a]" : "text-red-600"}`}>{msg.text}</p>}
    </div>
  );
}

type SettingRow = { key: string; label: string; value: string };

function Settings() {
  const [rows, setRows] = useState<SettingRow[]>([]);
  const [editing, setEditing] = useState<(SettingRow & { isNew?: boolean }) | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    // SNS 주소만 (메인 문구·인사말 등은 각 메뉴에서)
    const { data } = await supabase.from("site_settings").select("key,label,value").like("key", "sns_%").order("key");
    const dbMap = new Map((data ?? []).map((r) => [r.key, { key: r.key, label: r.label ?? r.key, value: r.value ?? "" }]));
    // 기본 SNS 항목은 DB에 없어도 목록에 표시
    for (const [key, label] of SNS_KEYS) {
      if (!dbMap.has(key)) dbMap.set(key, { key, label, value: "" });
    }
    setRows(Array.from(dbMap.values()));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const key = editing.key.trim();
    const label = editing.label.trim() || key;
    const value = editing.value.trim();
    if (!key) return setMsg({ ok: false, text: "설정 키(key)를 입력해 주세요." });
    if (!key.startsWith("sns_")) return setMsg({ ok: false, text: "SNS 설정 키는 sns_ 로 시작해야 합니다. (예: sns_facebook)" });
    if (SNS_KEYS.some(([k]) => k === key) && value && !/^https?:\/\//.test(value)) {
      return setMsg({ ok: false, text: `${label} 주소는 https:// 로 시작해야 합니다.` });
    }
    setBusy(true);
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key, label, value, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    setMsg({ ok: true, text: editing.isNew ? "새 설정을 업로드했습니다." : "설정을 수정했습니다." });
    setEditing(null);
    load();
  }

  async function remove(row: SettingRow) {
    if (!confirm(`'${row.label}' 설정을 삭제할까요?`)) return;
    const { error } = await supabase.from("site_settings").delete().eq("key", row.key);
    if (error) return setMsg({ ok: false, text: error.message });
    setMsg({ ok: true, text: "삭제했습니다." });
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-navy/60">주소를 비워두면 해당 아이콘은 화면에 표시되지 않습니다.</p>
        <button
          type="button"
          onClick={() => {
            setMsg(null);
            setEditing({ key: "", label: "", value: "", isNew: true });
          }}
          className="btn rounded-full bg-gold px-5 py-1.5 text-white hover:bg-navy"
        >
          + 업로드
        </button>
      </div>

      {msg && <p className={`rounded-lg px-4 py-3 text-sm ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{msg.text}</p>}

      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead className="border-b border-navy/10 text-navy/50">
            <tr>
              <th className="px-4 py-3 font-normal">항목</th>
              <th className="px-4 py-3 font-normal">키</th>
              <th className="px-4 py-3 font-normal">값</th>
              <th className="w-32 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-navy/5 last:border-0 hover:bg-cream/40">
                <td className="px-4 py-3 font-medium text-navy">{r.label}</td>
                <td className="px-4 py-3 text-navy/50">{r.key}</td>
                <td className="max-w-xs truncate px-4 py-3 text-navy/80">{r.value || "-"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setMsg(null);
                      setEditing({ ...r });
                    }}
                    className="mr-3 text-navy/60 hover:text-navy"
                  >
                    수정
                  </button>
                  <button type="button" onClick={() => remove(r)} className="text-red-400 hover:text-red-600">
                    삭제
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <form onSubmit={save} className="max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="text-lg font-medium text-navy">{editing.isNew ? "새 설정 업로드" : `${editing.label} 수정`}</h3>
          {editing.isNew && (
            <label className="block">
              <span className="mb-1.5 block text-sm text-navy/60">키 (영문/언더바)</span>
              <input
                className={input}
                required
                placeholder="예: sns_blog"
                value={editing.key}
                onChange={(e) => setEditing({ ...editing, key: e.target.value })}
              />
            </label>
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm text-navy/60">이름</span>
            <input
              className={input}
              required
              placeholder="예: 블로그"
              value={editing.label}
              onChange={(e) => setEditing({ ...editing, label: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-navy/60">값</span>
            <input
              className={input}
              placeholder="https://..."
              value={editing.value}
              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
            />
          </label>
          <div className="flex gap-2">
            <button disabled={busy} className="btn rounded-xl bg-navy px-6 py-2 text-white disabled:opacity-50">
              {busy ? "저장 중…" : "저장"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="btn rounded-xl bg-navy/5 px-6 py-2 text-navy hover:bg-navy/10">
              취소
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

// ─── 댓글 관리 ──────────────────────────────────────────────────────────
function CommentsAdmin() {
  const [rows, setRows] = useState<{ id: number; target_type: string; target_id: string; author_name: string | null; content: string; created_at: string }[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("comments")
      .select("id,target_type,target_id,author_name,content,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    setRows(data ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: number) {
    if (!confirm("이 댓글을 삭제할까요?")) return;
    await supabase.from("comments").delete().eq("id", id);
    load();
  }

  const where = (t: string, id: string) =>
    t === "news" ? `/news/${id}` : t === "post" ? `/board/${id}` : t === "video" ? "/video" : "/";

  return (
    <div className="overflow-x-auto rounded-2xl bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-navy/10 text-navy/50">
          <tr>
            {["작성자", "내용", "위치", "작성일", ""].map((h) => (
              <th key={h} className="px-4 py-3 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id} className="border-b border-navy/5 last:border-0">
              <td className="px-4 py-3 text-navy">{c.author_name ?? "-"}</td>
              <td className="max-w-md px-4 py-3 text-navy/80">
                <span className="line-clamp-2">{c.content}</span>
              </td>
              <td className="px-4 py-3">
                <Link href={where(c.target_type, c.target_id)} className="text-gold hover:underline">
                  {c.target_type}
                </Link>
              </td>
              <td className="px-4 py-3 text-navy/50">{c.created_at.slice(0, 10)}</td>
              <td className="px-4 py-3 text-right">
                <button onClick={() => remove(c.id)} className="text-red-400 hover:text-red-600">
                  삭제
                </button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-navy/40">
                댓글이 없습니다.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
