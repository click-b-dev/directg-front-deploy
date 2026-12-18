import type { RequestHandler } from "msw";

// 로그인(POST /api/admin/login)·비밀번호 변경은 실서버 연동 — mock 없음(onUnhandledRequest: bypass).
// 로그아웃 API는 없다(연동 요청서 2절) — 클라이언트가 토큰만 삭제한다.
// tbl_admin 시드는 mock DB(db.admin)로 이관 — shared/mocks/db/tables/admin.ts 참조.
export const adminAuthHandlers: RequestHandler[] = [];
