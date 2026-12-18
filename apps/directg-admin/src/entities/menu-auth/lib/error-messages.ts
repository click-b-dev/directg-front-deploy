import { EnvelopeError, type ApiErrorMessages } from "@shared/api/envelope";

// legacy admin_auth_ps.php 문구(원문 그대로).
const RESERVED = "최고 관리자는 항상 전체 메뉴를 사용합니다.";
const INVALID_LEVEL = "잘못된 권한 등급입니다.";

// legacy msg($msg,-1) 출력 — ajax(초기화)에서는 이 HTML 원문이 그대로 alert된다.
const msgBackHtml = (message: string) =>
  `<meta http-equiv="Content-Type" content="text/html; charset=utf-8"><script>alert('${message}')</script><script>history.go(-1)</script>`;

// PUT /api/admin/menu-auths/{adminLevel} — legacy mode=save(form POST)
export const MENU_AUTH_SAVE_ERRORS: ApiErrorMessages = {
  ADMIN_LEVEL_RESERVED: RESERVED,
  NOT_FOUND: INVALID_LEVEL,
  FORBIDDEN: "접근 권한이 없습니다.",
};

// DELETE /api/admin/menu-auths/{adminLevel} — legacy mode=clear(ajax)
export const MENU_AUTH_CLEAR_ERRORS: ApiErrorMessages = {
  ADMIN_LEVEL_RESERVED: msgBackHtml(RESERVED),
  NOT_FOUND: msgBackHtml(INVALID_LEVEL),
  FORBIDDEN: "접근 권한이 없습니다.",
};

const MENU_AUTH_FALLBACK_MESSAGE = "처리 중 오류가 발생했습니다.";

export const toMenuAuthErrorMessage = (error: unknown): string =>
  (error instanceof EnvelopeError && error.userMessage) || MENU_AUTH_FALLBACK_MESSAGE;

// legacy ajax: 텍스트 응답(HTTP 200)이면 alert 후 reload, HTTP 실패면 reload하지 않는다.
export const isLegacyTextResponseError = (error: unknown): boolean =>
  error instanceof EnvelopeError && Boolean(error.userMessage);
