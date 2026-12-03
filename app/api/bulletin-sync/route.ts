import { NextResponse } from "next/server";
import { syncBulletin } from "@/lib/bulletinSync";

/** Vercel Cron 이 매일 호출 (vercel.json) → 최신 주보에서 설교·암송말씀 자동 등록 */
export async function GET(req: Request) {
  if (process.env.CRON_SECRET && req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { status = 200, ...out } = await syncBulletin();
  return NextResponse.json(out, { status });
}
