import type { SubPage } from "@/lib/sitePages";

/** "예배국 (국장 : 윤보수 장로)" → ["예배국", "국장 윤보수 장로"] */
const head = (h: string) => {
  const m = h.match(/^(.*?)\s*\((.+)\)\s*$/);
  return m ? [m[1], m[2].replace(/\s*:\s*/, " ")] : [h, ""];
};
/** "1. 예배부 : 최학기 집사" → ["예배부", "최학기 집사"] */
const line = (l: string) => {
  const t = l.replace(/^\d+\.\s*/, "");
  const i = t.indexOf(" : ");
  return i < 0 ? [t, ""] : [t.slice(0, i), t.slice(i + 3)];
};

/** 교회조직: 담임목사 → 의결 기구 → 부서(국) 카드 */
export default function Organization({ page }: { page: SubPage }) {
  const groups = page.groups ?? [];
  const councils = groups.slice(0, 4); // 당회·공동의회·제직회·감사부
  const rest = groups.slice(4);

  return (
    <div>
      {/* 맨 위: 담임목사 */}
      <div className="mx-auto mb-14 flex w-fit flex-col items-center">
        <span className="rounded-full bg-navy px-8 py-3 text-lg font-bold text-white shadow-lg">담임목사 김준영</span>
        <span className="h-10 w-px bg-navy/20" />
      </div>

      <h2 className="mb-5 text-center text-sm font-bold tracking-[0.3em] text-gold">의결 기구</h2>
      <div className="mb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {councils.map((g) => (
          <Card key={g.h} h={g.h} lines={g.lines} tone="navy" />
        ))}
      </div>

      <h2 className="mb-5 text-center text-sm font-bold tracking-[0.3em] text-gold">부서 · 기관</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {rest.map((g) => (
          <Card key={g.h} h={g.h} lines={g.lines} />
        ))}
      </div>
    </div>
  );
}

function Card({ h, lines, tone }: { h: string; lines: string[]; tone?: "navy" }) {
  const [title, sub] = head(h);
  return (
    <section className="group relative overflow-hidden rounded-3xl border border-navy/10 bg-white p-6 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-20px_rgba(22,56,79,.45)]">
      <span
        className={`absolute inset-x-0 top-0 h-1 ${tone === "navy" ? "bg-navy" : "bg-gradient-to-r from-[#029dca] to-[#9ec749]"}`}
      />
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl font-extrabold tracking-tight text-navy">{title}</h3>
        {sub && <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-gold">{sub}</span>}
      </div>
      <dl className="space-y-2 text-[15px]">
        {lines.map((l) => {
          const [k, v] = line(l);
          return (
            <div key={l} className="flex gap-3 border-t border-navy/5 pt-2 first:border-0 first:pt-0">
              <dt className={`shrink-0 font-semibold text-navy/50 ${v ? (tone === "navy" ? "w-10" : "w-28") : ""}`}>{k}</dt>
              {v && <dd className="text-navy">{v}</dd>}
            </div>
          );
        })}
      </dl>
    </section>
  );
}
