/** 메인 화면 인사 글 기본값 — 관리자 > 메인 문구 에서 고치면 그 값이 우선 */
export const HOME_TEXTS = [
  {
    key: "home_greeting",
    label: "메인 인사 글",
    multiline: true,
    default:
      "예수님의 보혈이 죄와 허물로 죽었던 우리를 살리셨고 영원한 생명을 주셨습니다. 이제 예수님을 평생 우리들의 삶의 주인으로 삼고, 어제보다 나은 오늘, 오늘보다 나은 내일을 살아가는 모든 분들이 되기를 바랍니다. 다산교회는 여러분들의 신앙이 성숙될 수 있도록 최선을 다해 도와드리겠습니다.",
  },
  { key: "home_greeting_name", label: "인사 글 아래 이름", multiline: false, default: "담임목사 김준영" },
] as const;
