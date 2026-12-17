/** 메인 화면·인사말 페이지 글 기본값 — 관리자 > 메인 문구 에서 고치면 그 값이 우선 */
export const HOME_TEXTS = [
  {
    key: "home_greeting",
    label: "메인 인사 글",
    multiline: true,
    default:
      "예수님의 보혈이 죄와 허물로 죽었던 우리를 살리셨고 영원한 생명을 주셨습니다. 이제 예수님을 평생 우리들의 삶의 주인으로 삼고, 어제보다 나은 오늘, 오늘보다 나은 내일을 살아가는 모든 분들이 되기를 바랍니다. 다산교회는 여러분들의 신앙이 성숙될 수 있도록 최선을 다해 도와드리겠습니다.",
  },
  { key: "home_greeting_name", label: "인사 글 아래 이름", multiline: false, default: "담임목사 김준영" },
  { key: "home_hero_verse", label: "맨 위 제목 아래 성구", multiline: true, default: "“그들이 사도의 가르침을 받아 서로 교제하고 떡을 떼며 오로지 기도하기를 힘쓰니라”" },
  { key: "home_hero_verse_ref", label: "맨 위 성구 장절", multiline: false, default: "사도행전 2:42" },
  { key: "home_motto", label: "올해 표어 (소식 띠)", multiline: false, default: "2027 표어 · 부흥케 하옵소서! (교회 설립 120주년)" },
  { key: "home_verse", label: "올해 표어 성구 (실천사항 위)", multiline: true, default: "“이와 같이 주의 말씀이 힘이 있어 흥왕하여 세력을 얻으니라”" },
  { key: "home_verse_ref", label: "표어 성구 장절", multiline: false, default: "사도행전 19:20" },
  { key: "home_practice_title", label: "실천사항 제목", multiline: false, default: "부흥케 하옵소서!" },
  { key: "home_practice_desc", label: "실천사항 제목 아래 설명", multiline: false, default: "2027년 표어 · 사도행전 19:20 · 세 가지 실천사항" },
  {
    key: "home_practice",
    label: "실천사항 3가지 (한 줄에 하나: 제목 | 설명)",
    multiline: true,
    default:
      `심령의 부흥! | 유심 · 정심 · 열심
신앙의 부흥! | 말씀 · 기도 · 교제
기업의 부흥! | 교회 · 생업 · 자녀`,
  },
  { key: "home_events_title", label: "주요 행사 제목", multiline: false, default: "" },
  {
    key: "home_events",
    label: "주요 행사 (한 줄에 하나: 날짜 | 행사 이름 | 설명) — 비우면 숨김",
    multiline: true,
    default: "",
  },
  {
    key: "home_meetings",
    label: "예배안내 > 주중 모임 (한 줄에 하나: 이름 | 요일 | 시간 | 장소)",
    multiline: true,
    default: `만나봉사단 | 주중 | 문의 | 교회
수요전도단 | 수요일 | 문의 | 교회
복음맛집 | 주중 | 문의 | 교회
방과후학습실 | 주중 | 문의 | 교회
지역문화사랑방 | 주중 | 문의 | 교회`,
  },
] as const;

/** 교회소개 > 인사말 페이지 */
export const GREET_TEXTS = [
  { key: "greet_welcome", label: "환영 문구 (붓글씨)", multiline: true, default: "홈페이지를 방문한 여러분들을\n주님의 이름으로 환영합니다!" },
  { key: "greet_lead", label: "굵은 첫 문장", multiline: true, default: "‘하나님의 기쁨이 되는 행복한 다산교회’\n홈페이지를 방문해 주셔서 감사합니다." },
  {
    key: "greet_body",
    label: "본문 (빈 줄로 문단 나누기)",
    multiline: true,
    default:
      "예수님의 보혈이 죄와 허물로 죽었던 우리를 살리셨고\n영원한 생명을 주셨습니다.\n\n이제 예수님을 평생 우리들의 삶의 주인으로 삼고\n어제보다 나은 오늘, 오늘보다 나은 내일을 살아가는\n모든 분들이 되기를 바랍니다.\n\n다산교회는 여러분들의 신앙이 성숙될 수 있도록\n최선을 다해 도와드리겠습니다.",
  },
  {
    key: "greet_closing",
    label: "마지막 문단 (파란 글씨)",
    multiline: true,
    default:
      "사랑하는 성도들과 홈페이지를 방문한 여러분들!\n이 공간이 믿음 안에서 살아가는 우리 모두의 아름다운 이야기로\n가득찼으면 좋겠습니다.\n주님 안에서 여러분들을 사랑하고, 진심으로 축복합니다.",
  },
  { key: "greet_name", label: "서명 이름", multiline: false, default: "김준영" },
] as const;

export type TextKey = (typeof HOME_TEXTS)[number]["key"] | (typeof GREET_TEXTS)[number]["key"];
const ALL: readonly { key: string; default: string }[] = [...HOME_TEXTS, ...GREET_TEXTS];
/** 저장된 값이 있으면 그것, 없으면 기본값 */
export const pickText = (saved: Record<string, string>, k: TextKey) => saved[k] ?? ALL.find((t) => t.key === k)!.default;

/** "a | b | c" 줄들을 칸 배열로 (빈 줄 제외) */
export const pickRows = (saved: Record<string, string>, k: TextKey) =>
  pickText(saved, k)
    .split(/\r?\n/)
    .map((l) => l.split("|").map((c) => c.trim()))
    .filter((r) => r[0]);
