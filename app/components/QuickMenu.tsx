import Link from "next/link";
import { getHomeData } from "@/lib/queries";

/** 오른쪽 가운데 고정 배너: 예배 시간 안내 (넓은 화면에서만) */
export default async function QuickMenu() {
  const { worships } = await getHomeData();
  if (!worships.length) return null;
  return (
    <aside
      aria-label="예배 안내"
      className="fixed right-0 top-1/2 z-[55] hidden w-52 -translate-y-1/2 overflow-hidden rounded-l-2xl bg-white/95 shadow-[0_10px_40px_-10px_rgba(22,56,79,0.45)] backdrop-blur lg:block"
    >
      <Link href="/info/worship" className="block bg-navy px-4 py-2.5 text-center text-sm font-bold tracking-widest text-white hover:bg-gold">
        예배 안내
      </Link>
      <ul className="divide-y divide-navy/10 px-3 py-1">
        {worships.map((w) => (
          <li key={w.id} className="flex items-baseline justify-between gap-2 py-1.5 text-[12px]">
            <span className="truncate font-semibold text-navy">{w.name}</span>
            <span className="shrink-0 font-bold text-gold">{w.time}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
