"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import { isMemberBoard } from "@/lib/memberBoards";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/channel/UCkod_nlZU68XS0ZSjyzvsog";

/** 주보·다산칼럼: posts 표의 해당 분류 글. content = 본문 + 이미지 줄 (주보는 주소만, 칼럼은 "[이미지] 주소") */
type Row = { id: number; title: string; content: string | null; created_at: string; author_name: string | null; author_id: string | null };
const PAGE = 20;
const VIDEO_MAX = 20;
const VIDEO_BOARDS = ["금요기도회", "찬양대", "찬양팀", "특별행사", "초청강의"]; // 유튜브 영상 게시판 → 아래 채널 안내
const isVid = (l: string) => l.startsWith("[영상] ");
const isImg = (l: string) => l.startsWith("[이미지] ") || /^https?:\/\/\S+\.(jpe?g|png|gif)$/i.test(l);

export default function Bulletin({ category = "주보" }: { category?: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [year, setYear] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const initialDate = category === "주보"
    ? (/^\d{4}-\d{2}-\d{2}$/.test(searchParams.get("date") ?? "") ? searchParams.get("date") : null)
    : null;
  const { user, isAdmin, canComment } = useProfile();
  const isColumn = isMemberBoard(category); // 다산칼럼·교우소식·중보기도: 회원 누구나 글쓰기

  useEffect(() => {
    supabase
      .from("posts")
      .select("id,title,content,created_at,author_name,author_id")
      .eq("category", category)
      .order("created_at", { ascending: false })
      .range(0, 999)
      .then(({ data }) => {
        const all = (data as Row[]) ?? [];
        const list = VIDEO_BOARDS.includes(category) ? all.slice(0, VIDEO_MAX) : all; // 영상 게시판은 최신 20개만
        setRows(list);
        if (list[0] && !isMemberBoard(category) && category !== "주보") setOpen(list[0].id); // 영상 게시판만 최신 글 펼침 (주보·회원 게시판은 눌렀을 때만)
        if (category === "주보" && initialDate) {
          const matched = list.find((row) => row.created_at.slice(0, 10) === initialDate);
          if (matched) {
            setYear(initialDate.slice(0, 4));
            setOpen(matched.id);
            setShown(PAGE);
          }
        }
      });
  }, [category, initialDate]);

  useEffect(() => {
    if (category !== "주보" || !initialDate || open === null) return;
    let firstFrame = 0;
    let secondFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        document.getElementById(`bulletin-${open}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [category, initialDate, open, rows, year]);

  if (rows === null) return <p className="py-16 text-center text-navy/40">불러오는 중…</p>;
  const writeBtn = isColumn && (
    <div className="mb-4 flex items-center justify-end gap-3">
      {!canComment && <span className="text-sm text-navy/40">회원이면 누구나 글을 쓸 수 있습니다.</span>}
      <Link
        href={canComment ? `/board/write?cat=${encodeURIComponent(category)}` : "/login"}
        className="btn rounded-full bg-navy px-6 py-2.5 text-white hover:bg-gold"
      >
        {canComment ? "글쓰기" : "로그인"}
      </Link>
    </div>
  );
  if (rows.length === 0)
    return (
      <div>
        {writeBtn}
        <p className="py-16 text-center text-navy/40">등록된 글이 없습니다.</p>
      </div>
    );

  const years = category === "주보" ? [...new Set(rows.map((r) => r.created_at.slice(0, 4)))] : [];
  const curYear = year ?? years[0];
  const list = curYear ? rows.filter((r) => r.created_at.startsWith(curYear)) : rows; // 주보: 연도별

  return (
    <div>
      {writeBtn}
      {years.length > 0 && (
        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {years.map((y) => (
            <button
              key={y}
              onClick={() => {
                setYear(y);
                setOpen(null);
                setShown(PAGE);
              }}
              className={`rounded-full px-6 py-2.5 font-bold transition ${
                y === curYear ? "bg-navy text-white shadow" : "border border-navy/15 text-navy/60 hover:border-navy hover:text-navy"
              }`}
            >
              {y}년
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-[60px_1fr_110px] border-y-2 border-navy py-3 text-center text-sm font-bold text-navy">
        <span>번호</span>
        <span>제목</span>
        <span>날짜</span>
      </div>
      <ul>
        {list.slice(0, shown).map((r, i) => {
          const lines = (r.content ?? "").split("\n");
          const imgs = lines.filter(isImg).map((l) => l.replace("[이미지] ", ""));
          const vids = lines.filter(isVid).map((l) => l.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1]).filter(Boolean);
          const text = lines.filter((l) => !isImg(l) && !isVid(l)).join("\n").trim();
          const isOpen = open === r.id;
          return (
            <li id={`bulletin-${r.id}`} key={r.id} className="scroll-mt-36 border-b border-navy/10">
              <button
                onClick={() => setOpen(isOpen ? null : r.id)}
                className={`grid w-full grid-cols-[60px_1fr_110px] items-center py-4 text-center hover:bg-cream ${isOpen ? "bg-cream" : ""}`}
              >
                <span className="text-sm text-navy/40">{list.length - i}</span>
                <span className="text-left font-semibold text-navy">
                  {r.title} <span className="ml-1 text-xs text-navy/40">{isOpen ? "▲" : "▼"}</span>
                </span>
                <span className="text-sm text-navy/50">{r.created_at.slice(0, 10).replaceAll("-", ".")}</span>
              </button>
              {isOpen && (
                <div className="space-y-4 bg-cream/50 p-4 md:p-6">
                  {isColumn && (
                    <div className="flex items-center justify-between text-sm text-navy/50">
                      <span>{r.author_name ?? "다산교회"}</span>
                      {(isAdmin || (!!user && r.author_id === user.id)) && (
                        <Link href={`/board/${r.id}`} className="rounded-full border border-navy/20 px-4 py-1 text-navy hover:bg-white">
                          수정 · 삭제
                        </Link>
                      )}
                    </div>
                  )}
                  {vids.map((id) => (
                    <div key={id} className="mx-auto w-full max-w-3xl">
                      <div className="aspect-video w-full overflow-hidden rounded-xl shadow">
                        <iframe
                          title={r.title}
                          className="h-full w-full"
                          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&fs=0`}
                        />
                      </div>
                      <p className="mt-2 text-center text-xs text-navy/60">
                        ※ 현재 화면 그대로 시청하시면 끊김 없이 재생됩니다. (전체화면 시청은 우측 하단 ‘YouTube’ 버튼을 눌러 앱에서 이용해 주세요.)
                      </p>
                    </div>
                  ))}
                  {text && <p className="mx-auto max-w-3xl whitespace-pre-line rounded-xl bg-white p-6 leading-8 text-navy/80 md:p-8">{text}</p>}
                  {imgs.map((src, k) => (
                    <a key={src} href={src} target="_blank" rel="noreferrer" className="block">
                      <img src={src} alt={`${r.title} ${k + 1}`} loading="lazy" className="mx-auto w-full max-w-3xl rounded-xl shadow" />
                    </a>
                  ))}
                  {imgs.length > 0 && <p className="text-center text-xs text-navy/40">이미지를 누르면 크게 볼 수 있습니다.</p>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {list.length > shown && (
        <div className="mt-10 text-center">
          <button
            onClick={() => setShown((n) => n + PAGE)}
            className="rounded-full border border-navy/20 px-10 py-3 text-sm text-navy hover:border-navy"
          >
            더 보기 ({shown} / {list.length})
          </button>
        </div>
      )}
      {VIDEO_BOARDS.includes(category) && (
        <p className="mt-10 rounded-2xl bg-cream px-6 py-5 text-center text-navy/70">
          이곳에는 최신 영상을 최대 {VIDEO_MAX}개까지만 자동으로 올립니다.
          <br />
          이전 영상은{" "}
          <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noreferrer" className="font-bold text-navy underline">
            다산교회 유튜브 채널
          </a>
          에서 보실 수 있습니다.
        </p>
      )}
    </div>
  );
}
