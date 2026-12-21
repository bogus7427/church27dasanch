/**
 * 유튜브 채널 '동영상' 페이지에서 최신 영상(약 30개)의 ID·제목을 읽음.
 * RSS 피드는 최신 15개뿐이라, 하루에 영상을 많이 올리면 앞의 설교·찬양 영상이 밀려나서 함께 확인.
 * (유튜브 화면 구조가 바뀌면 빈 목록이 됨 → RSS 만으로 계속 동작)
 */
export type PageVideo = { yt: string; title: string };

/** 채널 페이지 HTML 안의 ytInitialData(JSON)에서 영상 목록 꺼내기 */
export function parseChannelPage(html: string): PageVideo[] {
  const start = html.indexOf("var ytInitialData = ");
  if (start < 0) return [];
  const from = start + "var ytInitialData = ".length;
  const end = html.indexOf(";</script>", from);
  if (end < 0) return [];
  let data: unknown;
  try {
    data = JSON.parse(html.slice(from, end));
  } catch {
    return [];
  }

  const out: PageVideo[] = [];
  const seen = new Set<string>();
  const add = (yt?: string, title?: string) => {
    if (yt && /^[\w-]{11}$/.test(yt) && title && !seen.has(yt)) {
      seen.add(yt);
      out.push({ yt, title: title.trim() });
    }
  };
  const walk = (n: unknown): void => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) return n.forEach(walk);
    const o = n as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    // 새 화면 구조
    const lv = o.lockupViewModel;
    if (lv?.contentType === "LOCKUP_CONTENT_TYPE_VIDEO") add(lv.contentId, lv.metadata?.lockupMetadataViewModel?.title?.content);
    // 예전 화면 구조
    const vr = o.videoRenderer ?? o.gridVideoRenderer;
    if (vr) add(vr.videoId, vr.title?.runs?.[0]?.text ?? vr.title?.simpleText);
    Object.values(o).forEach(walk);
  };
  walk(data);
  return out;
}

export async function getChannelPageVideos(channelId: string): Promise<PageVideo[]> {
  const res = await fetch(`https://www.youtube.com/channel/${channelId}/videos`, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
      "Accept-Language": "ko-KR,ko;q=0.9",
      Cookie: "CONSENT=YES+1", // 유럽 지역 동의 화면 건너뛰기
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`채널 페이지 HTTP ${res.status}`);
  return parseChannelPage(await res.text());
}
