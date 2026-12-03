/** 유튜브 제목으로 메뉴 분류 (null = 주일설교 페이지에만 자동 표시) */
export function classify(title: string): "찬양대" | "특별행사" | "초청강의" | null {
  if (/축제|대회|체육|선교\s*보고|수련회|행사|발표회|성탄|임직|헌당/.test(title)) return "특별행사";
  if (/찬양대/.test(title)) return "찬양대";
  if (/초청|간증|특강|강의|세미나|부흥회|집회/.test(title)) return "초청강의";
  return null;
}
