/** 회원이면 누구나 글을 쓸 수 있는 게시판 (분류 → 메뉴 주소). 본인 글만 수정·삭제, 관리자는 전부 */
export const MEMBER_BOARDS: Record<string, string> = {
  다산칼럼: "/info/column",
  교우소식: "/info/members",
  중보기도: "/info/prayer",
};
export const isMemberBoard = (c: string) => c in MEMBER_BOARDS;
