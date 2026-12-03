import { getSiteTexts } from "@/lib/queries";
import { pickText, type TextKey } from "@/lib/siteTexts";
import { Nanum_Brush_Script, Nanum_Pen_Script } from "next/font/google";

const brush = Nanum_Brush_Script({ weight: "400", subsets: ["latin"], display: "swap" });
const pen = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], display: "swap" });

/** 인사말: 왼쪽 글 · 오른쪽 목사님 사진 + 서명. 글은 관리자 > 인사말 에서 고침 */
export default async function Greeting() {
  const saved = await getSiteTexts();
  const t = (k: TextKey) => pickText(saved, k);
  return (
    <div id="greeting" className="grid scroll-mt-24 items-end gap-10 md:grid-cols-[1fr_300px]">
      <div>
        <p className={`${pen.className} text-6xl leading-none text-[#4a9bb5]`}>Welcome</p>
        <p className={`${brush.className} mt-4 whitespace-pre-line text-4xl leading-snug text-[#a88a55] md:text-5xl`}>{t("greet_welcome")}</p>

        <p className="mt-8 whitespace-pre-line text-xl font-semibold text-navy">{t("greet_lead")}</p>

        <div className="mt-6 space-y-6 whitespace-pre-line text-navy/70">
          {t("greet_body")
            .split(/\n\s*\n/)
            .map((para, i) => (
              <p key={i}>{para.trim()}</p>
            ))}
          <p className="text-[#4a9bb5]">{t("greet_closing")}</p>
        </div>
      </div>

      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/info/greeting.png"
          alt="김준영 담임목사"
          className="mx-auto w-64 [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
        />
        <p className="mt-6 text-navy/60">여러분의 목사</p>
        <p className={`${pen.className} text-6xl leading-tight text-[#1d2fd8]`}>{t("greet_name")}</p>
      </div>
    </div>
  );
}
