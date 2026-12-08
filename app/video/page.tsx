import type { Metadata } from "next";
import { getChannelVideos, getVideos, youtubeId, YOUTUBE_CHANNEL_URL } from "@/lib/queries";
import { classify } from "@/lib/classifyVideo";
import SectionNav, { PageTitle } from "@/app/components/SectionNav";
import { type BoardVideo } from "./VideoBoard";
import VideoTabs from "./VideoTabs";

export const metadata: Metadata = { title: "주일설교 | 다산교회" };

const fmt = (d: string) => d.slice(0, 10).replaceAll("-", ".");

export default async function VideoPage() {
  // DB(설교 본문 포함) + 채널 최신 영상 합치기, 같은 영상은 DB 우선
  const [db, channel] = await Promise.all([getVideos(), getChannelVideos()]);
  const seen = new Set<string>();
  const videos: BoardVideo[] = [...db, ...channel.filter((v) => !classify(v.title))] // 찬양대·찬양팀·특별행사·초청강의 영상은 각 메뉴로
    .map((v) => ({ yt: youtubeId(v.video_url) ?? "", title: v.title, date: v.preached_at, verse: v.verse }))
    .filter((v) => v.yt && !seen.has(v.yt) && !!seen.add(v.yt))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((v) => ({ ...v, date: fmt(v.date) }));
  // 주일 오전 / 금요기도회 따로, 각각 최신 20개만 (이전 영상은 유튜브 채널)
  const groups = [
    { label: "주일 오전", videos: videos.filter((v) => !/금요/.test(v.title)).slice(0, 20) },
    { label: "금요기도회", videos: videos.filter((v) => /금요/.test(v.title)).slice(0, 20) },
  ];

  return (
    <>
    <SectionNav slug="sermon" />
    <div className="bg-white text-[#16384f]">
      <div className="px-5 pt-16 md:pt-24">
        <PageTitle slug="sermon" />
      </div>

      <VideoTabs groups={groups} channelUrl={YOUTUBE_CHANNEL_URL} />

      <p className="mx-auto mb-20 max-w-3xl rounded-2xl bg-[#f1f7f8] px-6 py-5 text-center font-light text-[#16384f]/70">
        이곳에는 주일 오전·금요기도회 최신 영상을 각각 최대 20개까지만 자동으로 올립니다.
        <br />
        이전 영상은{" "}
        <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noreferrer" className="font-bold text-[#16384f] underline">
          다산교회 유튜브 채널
        </a>
        에서 보실 수 있습니다.
      </p>

      {/* 구독 CTA 블록 */}
      <section className="bg-[#dff2f9] px-5 py-24 text-center">
        <p className="text-xs font-bold tracking-[0.3em] text-[#0b6f96]">다산교회 유튜브</p>
        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-light leading-snug tracking-tight md:text-5xl">
          지난 설교와 모든 영상은
          <br />
          유튜브 채널에서 확인할 수 있어요
        </h2>
        <a
          href={`${YOUTUBE_CHANNEL_URL}?sub_confirmation=1`}
          target="_blank"
          rel="noreferrer"
          className="btn mt-10 inline-block bg-[#16384f] px-9 py-4 text-white transition hover:bg-[#0b8fc0]"
        >
          유튜브 채널 구독하기
        </a>
      </section>
    </div>
    </>
  );
}
