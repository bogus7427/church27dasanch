/**
 * 메뉴별 하위 페이지 정의 (고정 내용은 기존 홈페이지 dasanch.kr 에서 가져옴)
 * - kind "page": 고정 내용 페이지 (내용이 없으면 "내용 준비 중")
 * - kind "board": 게시판형 페이지 (내용 없이 빈 목록)
 * - href 가 있으면 이미 있는 페이지로 연결
 */
export type Group = { h: string; lines: string[] };

export type SubPage = {
  slug: string;
  title: string;
  kind: "page" | "board";
  href?: string;
  lead?: string; // 큰 글씨 표어·성구
  body?: string[]; // 문단
  info?: [string, string][]; // 항목 · 내용 표
  groups?: Group[]; // 제목 + 목록 묶음
  images?: string[];
  video?: string; // 유튜브 ID
  videoLast?: boolean; // 영상을 맨 아래(항공사진 밑)에
  history?: boolean; // 연혁 타임라인
  people?: { role: string; name?: string; img: string }[];
  places?: [string, [string, number[]][]][];
  map?: boolean;
  verse?: [string, string]; // 성구, 장절
  infoTitle?: string; // info 표 위 제목
  figures?: { h: string; items: { src: string; title: string; caption: string }[]; note?: string };
};

export type Section = { label: string; en: string; pages: SubPage[] };

const sunday9 = "주일 오전 9:00";

export const SECTIONS: Section[] = [
  {
    label: "교회소개",
    en: "About",
    pages: [
      {
        slug: "greeting",
        title: "인사말",
        kind: "page",
        lead: "하나님의 기쁨이 되는 행복한 다산교회",
        images: ["/info/greeting.png"],
        body: [
          "예수님의 보혈이 죄와 허물로 죽었던 우리를 살리셨고 영원한 생명을 주셨습니다.",
          "이제 예수님을 평생 우리들의 삶의 주인으로 삼고 어제보다 나은 오늘, 오늘보다 나은 내일을 살아가는 모든 분들이 되기를 바랍니다. 다산교회는 여러분들의 신앙이 성숙될 수 있도록 최선을 다해 도와드리겠습니다.",
          "‘하나님의 기쁨이 되는 행복한 다산교회’ 홈페이지를 방문해 주셔서 감사합니다.",
          "사랑하는 성도들과 홈페이지를 방문한 여러분들! 이 공간이 믿음 안에서 살아가는 우리 모두의 아름다운 이야기로 가득찼으면 좋겠습니다.",
          "주님 안에서 여러분들을 사랑하고, 진심으로 축복합니다.",
          "여러분의 목사",
        ],
      },
      { slug: "intro-video", title: "다산교회 소개영상", kind: "page", video: "k7JFgEva4Ko" },
      { slug: "history", title: "연혁", kind: "page", history: true },
      {
        slug: "logo",
        title: "교회로고",
        kind: "page",
        lead: "다산교회의 핵심 비전",
        images: ["/info/logo-clear.png"], // 흰 배경 뺀 투명 로고
        info: [
          ["십자가 모양", "1. 복음 중심의 예배공동체"],
          ["성경책 펼친 모양", "2. 말씀 중심의 훈련공동체"],
          ["날개 모양", "3. 기도 중심의 능력공동체"],
          ["원 모양", "4. 사랑 중심의 교제공동체"],
          ["지구 모양", "5. 소통 중심의 선교공동체"],
        ],
      },
      {
        slug: "servants",
        title: "섬기는사람들",
        kind: "page",
        people: [
          { role: "담임목사", name: "김준영 목사", img: "/info/people-1.jpg" },
          { role: "부목사", name: "박충진 목사", img: "/info/people-2.jpg" },
          { role: "부목사", name: "이경식 목사", img: "/info/people-3.png" },
          { role: "교육전도사", name: "김미숙 전도사", img: "/info/people-4.jpg" },
          { role: "당회원", name: "윤보수 시무장로", img: "/info/people-5.jpg" },
          { role: "당회원", name: "임성원 시무장로", img: "/info/people-6.jpg" },
          { role: "당회원", name: "최명진 시무장로", img: "/info/people-7.jpg" },
          { role: "당회원", name: "윤덕종 시무장로", img: "/info/people-8.jpg" },
        ],
      },
      {
        slug: "worship",
        title: "예배안내",
        kind: "page",
        groups: [
          {
            h: "예배시간 안내 (장소 : 본당)",
            lines: [
              "주일 오전 1부 예배 · 주일 오전 9:00",
              "주일 오전 2부 예배 · 주일 오전 11:00",
              "주일 오후 예배 · 주일 오후 3:00",
              "수요예배 · 수요일 저녁 7:30",
              "금요기도회 · 금요일 저녁 9:00",
              "새벽기도회 · 매일 오전 5:00",
            ],
          },
          {
            h: "교회학교 예배시간 안내",
            lines: [
              "유치부 예배 · 주일 오전 9:00 · 유치부실",
              "유초등부 예배 · 주일 오전 9:00 · 유초등부실",
              "중고등부 예배 · 주일 오전 9:00 · 교육관 1층",
              "청년부 예배 · 주일 오후 2:00 · 교육관 1층",
              "중보기도모임 · 화요 저녁 7:00 · 유치부실",
            ],
          },
        ],
      },
      // 연혁(lib/history.ts)에 있는 내용으로 채움
      {
        slug: "welfare",
        title: "다함께 행복한 복지누리",
        kind: "page",
        body: [
          "사단법인 다함께 행복한 복지누리는 다산교회가 지역 아이들과 가정을 섬기기 위해 세운 복지법인입니다.",
          "고령군으로부터 위탁을 받아 ‘고령군 다함께돌봄센터(다산면 마을돌봄터)’를 운영하며, 맞벌이 가정의 육아 부담을 덜고 방과 후 돌봄 사각지대에 있는 초등학생들을 돌보고 있습니다.",
        ],
        groups: [
          { h: "연혁", lines: ["2020년 12월 · 다함께 행복한 복지누리 법인 설립 및 다함께 돌봄센터 운영 시작"] },
          {
            h: "다함께돌봄센터 안내",
            lines: [
              "위치: 경북 고령군 다산면 다산로 685-12 (평리리)",
              "규모: 147.5㎡, 정원 29명",
              "대상: 돌봄이 필요한 초등학생 (6~12세)",
              "내용: 방과 후 돌봄, 숙제·학습 지도, 간식, 체험·특별활동 프로그램",
              "문의: 054-955-5454",
            ],
          },
        ],
        images: ["/info/welfare-1.webp", "/info/welfare-2.webp"],
      },
      {
        slug: "resurrection-garden",
        title: "부활의 동산",
        kind: "page",
        video: "tqX03GhvnmA",
        videoLast: true,
        body: [
          "부활의 동산은 먼저 주님 품에 안긴 다산교회 성도들이 부활의 소망 가운데 안식하고 있는 교회 묘원입니다.",
          "1987년 교인 14가정이 마음을 모아 시작한 이 동산은 30여 년 동안 다산면 벌지리에서 성도들의 쉼터가 되었고, 2020년 성산면 기족리로 자리를 옮겨 새롭게 단장하였습니다.",
        ],
        verse: ["“나는 부활이요 생명이니\n나를 믿는 자는 죽어도 살겠고”", "요한복음 11장 25절 (개역한글)"],
        infoTitle: "연혁",
        info: [
          ["1987년 7월", "교인 14가정이 다산면 벌지리 443번지에 묘지 부지(2,833㎡) 구입"],
          ["1999년 10월", "묘지 진입로 부지(벌지리 442번지, 1,111㎡) 추가 구입"],
          ["2020년 9월", "고령군 성산면 기족리 산 14-4로 이전 및 개장"],
        ],
        figures: {
          h: "항공사진으로 보는 부활의 동산",
          items: [
            { src: "/info/garden-old.jpg", title: "옛 부활의 동산 (1987~2020)", caption: "경북 고령군 다산면 벌지리 443번지" },
            { src: "/info/garden-new.jpg", title: "현재 부활의 동산 (2020~)", caption: "경북 고령군 성산면 기족리 산 14-4" },
          ],
          note: "항공사진 출처: 카카오맵 스카이뷰 (© kakao, 국토지리정보원)",
        },
      },
      {
        slug: "location",
        title: "오시는길",
        kind: "page",
        map: true,
        info: [
          ["주소", "경북 고령군 다산면 다산중앙길 19-14"],
          ["전화", "054-956-0691"],
        ],
      },
    ],
  },
  {
    label: "말씀.찬양",
    en: "Word & Praise",
    pages: [
      { slug: "sermon", title: "주일설교", kind: "board", href: "/video" },
      { slug: "friday", title: "금요기도회", kind: "board" },
      { slug: "lecture", title: "초청강의", kind: "board" },
      { slug: "choir", title: "찬양대", kind: "board" },
      { slug: "praise", title: "찬양팀", kind: "board" },
      { slug: "event", title: "특별행사", kind: "board" },
    ],
  },
  {
    label: "다음세대",
    en: "Next Generation",
    pages: [
      {
        slug: "kinder",
        title: "유치부",
        kind: "page",
        lead: "예수님! 닮고 싶어요!",
        body: [
          "“예수는 지혜와 키가 자라가며 하나님과 사람에게 더욱 사랑스러워 가시더라” (누가복음 2장 52절)",
          "안녕하세요? 다산교회 유치부입니다.",
          "1907년 오직 하나님의 말씀만을 높이는 교회, 즉 ‘복음 전하는 것 외에는 소망이 없다’는 주제 아래 다산 지역의 많은 영혼을 그리스도의 품 안으로 인도하기 위하여 세워진 다산교회는 이 시대의 희망이고 소망인 다음세대를 이어가는 교회입니다.",
        ],
        info: [
          ["예배", `${sunday9} · 유치부실`],
          ["부장", "이경희 권사"],
        ],
        images: [...Array.from({ length: 5 }, (_, i) => `/info/kinder-${i + 1}.jpg`), "/info/kinder-6.png", "/info/kinder-7.png"],
      },
      {
        slug: "children",
        title: "유초등부",
        kind: "page",
        lead: "주의 뜻이 이루어지도록 해요!!",
        body: ["“그러므로 어리석은 자가 되지 말고 오직 주의 뜻이 무엇인가 이해하라” (에베소서 5장 17절)"],
        info: [
          ["예배", `${sunday9} / 오후 1:30 · 유초등부실`],
          ["지도", "김미숙 전도사"],
          ["부장", "이영희 집사"],
        ],
        images: ["/info/children-1.png", "/info/children-2.png"],
      },
      {
        slug: "teens",
        title: "중고등부",
        kind: "page",
        lead: "좋은 열매를 맺는 바른생활 루틴이!",
        body: [
          "“좋은 땅에 뿌려졌다는 것은 말씀을 듣고 깨닫는 자니 결실하여 어떤 것은 백 배, 어떤 것은 육십 배, 어떤 것은 삼십 배가 되느니라 하시더라” (마태복음 13장 23절)",
        ],
        info: [
          ["예배", `${sunday9} · 교육관 1층`],
          ["지도", "이경식 목사"],
          ["부장", "이상유 집사"],
        ],
        images: ["/info/teens-2.png", "/info/teens-3.jpg", "/info/teens-4.jpg", "/info/teens-5.jpg"],
      },
      {
        slug: "youth",
        title: "청년부",
        kind: "page",
        lead: "Here am I (내가 여기 있나이다)",
        body: [
          "“주께서 이르시되 내가 누구를 보내며 누가 우리를 위하여 갈꼬 하시니 그 때에 내가 이르되 내가 여기 있나이다 나를 보내소서” (이사야 6장 8절)",
          "다산교회 청년부에 오신 것을 환영합니다. 하나님을 향한 열정과 분명한 비젼을 가지고 기도하는 청년부입니다.",
          "교회와 목사님을 중보하며, 어르신들을 배나 공경하고 학생들에게는 귀감이 되어야 하는 거룩한 부담을 가지고, 또한 한 시대에 쓰임 받는 축복의 모델, 시대적인 일꾼들이 되기 위해 한 걸음씩 걸어서 천리를 가고자 하는 뜨거운 열정으로 기도하는 청년부입니다.",
          "다산교회 청년부에 함께 하기를 소원하며 여러분을 초대합니다. 사랑합니다.",
        ],
        info: [
          ["예배", "주일 오후 1:40 · 교육관 1층"],
          ["지도", "박충진 목사"],
          ["부장", "정문기 집사"],
        ],
        images: Array.from({ length: 5 }, (_, i) => `/info/youth-${i + 1}.jpg`),
      },
    ],
  },
  {
    label: "선교.양육",
    en: "Mission",
    pages: [
      {
        slug: "domestic",
        title: "국내선교",
        kind: "page",
        lead: "세상일에 실패했어도 절망하지 말라 · 내가 너를 도우리라 다시 일어서게 하리라",
        body: [
          "국내 선교는 재정적으로 자립이 어려운 국내 개척 교회나 농어촌 교회를 지원함으로 자립할 수 있는 기틀을 마련해 주고 있으며, 불우 이웃을 돕는 기관이나 특수 선교를 하는 선교회를 협력 지원하여 어려움을 겪고 있는 이웃들이 도움을 받도록 하고 있습니다.",
        ],
        groups: [
          {
            h: "선교하는 교회 및 기관",
            lines: [
              "LJU(어린이선교단체) · 경산",
              "계명대학교 동산병원(성서) · 대구",
              "밀알복지재단(대구경북지회) · 대구경북",
              "CCC(한국대학생선교회, 석재환) · 서울 본부",
              "엣지성경톡묵원 · 전국",
              "카라 예배무용선교단 · 대구",
              "대구 은목교회",
              "대구대학교 영광교회",
              "서신교회(대곡동) · 대구",
              "온누리교회(송현동) · 대구",
              "한소망교회(신암동) · 대구",
              "청도 중남교회",
              "세종 사랑의교회",
              "대구 학복협(학생복음화협의회)",
              "창녕 옥산교회",
            ],
          },
        ],
        images: ["/info/mission-1.jpg"],
      },
      {
        slug: "agency",
        title: "기관선교",
        kind: "page",
        lead: "각 기관이 함께 · 선교로 섬깁니다",
        body: ["다산교회의 남·여 시온회와 전도회는 기관마다 선교사와 선교단체, 미자립교회를 맡아 기도와 후원으로 섬기고 있습니다."],
        groups: [
          {
            h: "기관 선교",
            lines: ["남 시온회 – 최재웅 선교사", "2여 시온회 – 세이브더칠드런", "1남 전도회 – 유니세프", "2남 전도회 – 월드비전", "1여 전도회 – 대구 극동방송", "2여 전도회 – 미자립교회"],
          },
        ],
      },
      {
        slug: "overseas",
        title: "해외선교",
        kind: "page",
        lead: "“이르시되 우리가 다른 가까운 마을들로 가자 거기서도 전도하리니 내가 이를 위하여 왔노라 하시고” (마가복음 1장 38절)",
        groups: [
          { h: "해외 협력선교", lines: ["필리핀 – 김완규 선교사", "태국 – 박종섭 선교사", "중국 – 권창묵 선교사", "베트남 – 김주안 선교사"] },
        ],
        images: ["/info/overseas-1.jpg"],
      },
    ],
  },
  {
    label: "다산앨범",
    en: "Album",
    pages: [
      { slug: "album", title: "다산앨범", kind: "board", href: "/album" },
    ],
  },
  {
    label: "교제.소식",
    en: "Fellowship",
    pages: [
      { slug: "bulletin", title: "주보", kind: "board" },
    ],
  },
];

// 어디서 눌러도 바로 그 위치로: 소개영상은 제목·영상, 인사말은 Welcome
const HASH: Record<string, string> = { "intro-video": "#content", greeting: "#greeting" };
export const pageHref = (p: SubPage) => p.href ?? `/info/${p.slug}${HASH[p.slug] ?? ""}`;

export function findPage(slug: string) {
  for (const s of SECTIONS) {
    const p = s.pages.find((x) => x.slug === slug);
    if (p) return { section: s, page: p };
  }
  return null;
}
