/** 찬양팀 이름: 제목 괄호 안 이름, 없으면 금요 → 코람데오, 그 외 → 로이 */
export function praiseTeam(title: string) {
  if (/쇼파르/.test(title)) return "청년부 쇼파르워십"; // 청년부 찬양팀
  if (/로이/.test(title)) return "로이";
  if (/코람데오/.test(title)) return "코람데오";
  const p = title.match(/[(（]([^)）]+)[)）]/)?.[1]?.trim();
  if (p) return p;
  return /금요/.test(title) ? "코람데오" : "로이";
}

/** 유튜브 제목으로 메뉴 분류 (null = 주일설교 페이지에만 자동 표시) */
export function classify(title: string): "금요기도회" | "찬양대" | "찬양팀" | "특별행사" | "초청강의" | null {
  if (/축제|대회|체육|선교\s*보고|수련회|행사|발표회|성탄|임직|헌당|특송/.test(title)) return "특별행사";
  if (/찬양대|성가대/.test(title)) return "찬양대";
  if (/찬양|워십/.test(title)) return "찬양팀"; // 로이 찬양팀(주일 오후)·코람데오 찬양팀(금요)
  if (/코람데오|코람대오/.test(title)) return "찬양팀"; // 금요 찬양팀
  if (/금요\s*(기도회|철야)/.test(title)) return "금요기도회"; // 말씀.찬양 > 금요기도회 메뉴
  if (/초청|간증|특강|강의|세미나|부흥회|집회/.test(title)) return "초청강의";
  return null;
}
