/** 예배안내: 구분별로 묶고 시간을 크게 보여줌 (기존 홈페이지 예배시간 안내) */
import { getSiteTexts } from "@/lib/queries";
import { pickRows } from "@/lib/siteTexts";

type Row = [name: string, day: string, time: string, place: string];

const GROUPS: { h: string; en: string; rows: Row[] }[] = [
  {
    h: "주일예배",
    en: "Sunday",
    rows: [
      ["주일 오전 1부 예배", "주일", "오전 9:00", "본당"],
      ["주일 오전 2부 예배", "주일", "오전 11:00", "본당"],
      ["주일 오후 예배", "주일", "오후 2:30", "본당"],
    ],
  },
  {
    h: "주중예배",
    en: "Weekday",
    rows: [
      ["새벽기도회", "매일", "오전 5:00", "본당"],
      ["중보기도모임", "화요일", "저녁 8:00", "유치부실"],
      ["수요예배", "수요일", "저녁 7:30", "본당"],
      ["금요기도회", "금요일", "저녁 8:30", "본당"],
    ],
  },
  {
    h: "교회학교",
    en: "Church School",
    rows: [
      ["유치부", "주일", "오전 9:00", "유치부실"],
      ["유초등부", "주일", "오전 9:00 / 오후 1:30", "유초등부실"],
      ["중고등부", "주일", "오전 9:00", "교육관 1층"],
      ["청년부", "주일", "오후 1:40", "교육관 1층"],
    ],
  },
];

export default async function Worship() {
  const saved = await getSiteTexts();
  const meetings = pickRows(saved, "home_meetings").map(([n, d = "", t = "", p = ""]) => [n, d, t, p] as Row);
  const groups = meetings.length ? [...GROUPS, { h: "주중 모임", en: "Ministry", rows: meetings }] : GROUPS; // 관리자 > 메인 문구 에서 수정
  return (
    <div className="space-y-16">
      {groups.map((g, gi) => (
        <section key={g.h} className="grid gap-6 md:grid-cols-[200px_1fr] md:gap-10">
          {/* 왼쪽: 구분 */}
          <div className="md:pt-2">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-gold">{g.en}</span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy">{g.h}</h2>
            <span className="mt-4 block h-1 w-10 rounded-full bg-gradient-to-r from-[#029dca] to-[#9ec749]" />
          </div>

          {/* 오른쪽: 시간표 */}
          <ul className={`overflow-hidden rounded-3xl ${gi === 0 ? "bg-navy text-white shadow-[0_24px_50px_-28px_rgba(22,56,79,.8)]" : "border border-navy/10 bg-white"}`}>
            {g.rows.map(([name, day, time, place]) => (
              <li
                key={name}
                className={`grid grid-cols-[1fr_auto] items-center gap-4 px-6 py-5 transition sm:grid-cols-[160px_1fr_auto] sm:px-8 ${
                  gi === 0 ? "border-t border-white/10 first:border-0 hover:bg-white/5" : "border-t border-navy/5 first:border-0 hover:bg-cream/60"
                }`}
              >
                <p className={`order-2 text-right text-2xl font-extrabold tracking-tight sm:order-none sm:text-left sm:text-3xl ${gi === 0 ? "text-[#9fe0f2]" : "text-gold"}`}>
                  {time}
                </p>
                <div className="order-1 sm:order-none">
                  <p className={`text-lg font-bold ${gi === 0 ? "text-white" : "text-navy"}`}>{name}</p>
                  <p className={`text-sm ${gi === 0 ? "text-white/50" : "text-navy/45"}`}>{day}</p>
                </div>
                <span
                  className={`order-3 col-span-2 w-fit rounded-full px-3 py-1 text-xs font-semibold sm:col-span-1 ${
                    gi === 0 ? "bg-white/10 text-white/80" : "bg-cream text-navy/60"
                  }`}
                >
                  {place}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-center text-navy/50">
        예배 문의{" "}
        <a href="tel:054-956-0691" className="font-bold text-navy underline-offset-4 hover:underline">
          054-956-0691
        </a>
      </p>
    </div>
  );
}
