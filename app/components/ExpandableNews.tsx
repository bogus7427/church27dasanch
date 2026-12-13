"use client";

import Link from "next/link";
import { useState } from "react";

type NewsItem = {
  id: number;
  tag: string;
  title: string;
  content?: string | null;
  created_at: string;
  href?: string;
};

const preview = (content?: string | null) =>
  (content ?? "")
    .split("\n")
    .filter((line) => !/^\[(이미지|영상)\]/.test(line.trim()))
    .join("\n")
    .trim();

const fmt = (date: string) => date.slice(5, 10).replace("-", ".");

export default function ExpandableNews({ item }: { item: NewsItem }) {
  const [open, setOpen] = useState(false);
  const text = preview(item.content);

  if (item.tag !== "주보소식") {
    return (
      <Link href={item.href ?? `/news/${item.id}`} className="lift block rounded-2xl bg-white px-6 py-5">
        <span className="flex items-center gap-5">
          <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-gold">{item.tag}</span>
          <span className="flex-1 font-semibold text-navy">{item.title}</span>
          <span className="text-sm text-navy/40">{fmt(item.created_at)}</span>
        </span>
      </Link>
    );
  }

  return (
    <div className="lift rounded-2xl bg-white">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-5 rounded-2xl px-6 py-5 text-left"
      >
        <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-gold">{item.tag}</span>
        <span className="flex-1 font-semibold text-navy">{item.title}</span>
        <span className="text-sm text-navy/40">{fmt(item.created_at)}</span>
        <span className="ml-1 text-xs text-navy/40">{open ? "▲" : "▼"}</span>
      </button>
      {open && text && (
        <div className="px-6 pb-6">
          <p className="whitespace-pre-line border-t border-navy/10 pt-4 text-[15px] leading-7 text-navy/70">
            {text}
          </p>
        </div>
      )}
    </div>
  );
}
