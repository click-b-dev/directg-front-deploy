import { isSuperAdmin } from "./super-admin";

// 연동 요청서 2절 권한: 로그인 응답 role로 화면 사용 범위를 구분한다.
// - SUPER_ADMIN(세션 "99"): 전체 / ADMIN(등급 10·90): 1·2·7~13번 / MEMBER(그 외): 1·2번
// toSessionRole은 SUPER_ADMIN만 "99"로 바꾸고 나머지 role은 원문 그대로 세션에 저장한다.
export const ADMIN_ROLE = "ADMIN";

// 요청서 표의 "관리자" — 최고관리자 포함.
export const isAdminOrAbove = (role: string | null | undefined): boolean =>
  isSuperAdmin(role) || role === ADMIN_ROLE;
