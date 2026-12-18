// legacy: $_SESSION['admin']['admin_level']=="99" → 최고관리자.
// 서버 role SUPER_ADMIN은 로그인 시 toSessionRole로 "99"로 변환되어 session.user.role에 저장된다.
export const SUPER_ADMIN_LEVEL = "99";

export const isSuperAdmin = (role: string | null | undefined): boolean =>
  role === SUPER_ADMIN_LEVEL;
