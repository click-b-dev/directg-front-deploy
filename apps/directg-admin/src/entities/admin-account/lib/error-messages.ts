import { EnvelopeError, type ApiErrorMessages } from "@shared/api/envelope";

// 서버 code → legacy admin_ps.php 문구(원문 그대로).

// PATCH /api/admin/admins/{id}/status — legacy mode=status
export const ADMIN_STATUS_ERRORS: ApiErrorMessages = {
  SELF_CHANGE_FORBIDDEN: "본인 계정은 변경할 수 없습니다.",
  LAST_SUPER_ADMIN: "마지막 최고 관리자입니다. 다른 최고 관리자를 먼저 지정해주세요.",
  NOT_FOUND: "존재하지 않는 관리자입니다.",
  BAD_REQUEST: "잘못된 접근입니다.",
  FORBIDDEN: "접근 권한이 없습니다.",
};

// legacy ajax error 콜백 — 매핑되지 않은 오류(네트워크/5xx 등).
export const ADMIN_ACCOUNT_FALLBACK_MESSAGE = "처리 중 오류가 발생했습니다.";

export const toAdminAccountErrorMessage = (error: unknown): string =>
  (error instanceof EnvelopeError && error.userMessage) || ADMIN_ACCOUNT_FALLBACK_MESSAGE;

// legacy는 _ps의 텍스트 응답(HTTP 200)이면 alert 후 reload, HTTP 실패면 reload하지 않는다.
export const isLegacyTextResponseError = (error: unknown): boolean =>
  error instanceof EnvelopeError && Boolean(error.userMessage);

// GET /api/admin/admins/{id} — legacy admin_form.php 진입 시 getAdmin 실패
export const ADMIN_DETAIL_ERRORS: ApiErrorMessages = {
  NOT_FOUND: "존재하지 않는 관리자입니다.",
  FORBIDDEN: "접근 권한이 없습니다.",
};

// POST /api/admin/admins — legacy mode=register
export const ADMIN_CREATE_ERRORS: ApiErrorMessages = {
  BAD_REQUEST: "필수 항목이 입력되지 않았습니다.",
  CONFLICT: "이미 사용중인 아이디입니다.",
  FORBIDDEN: "접근 권한이 없습니다.",
};

// PUT /api/admin/admins/{id} — legacy mode=modify
export const ADMIN_UPDATE_ERRORS: ApiErrorMessages = {
  BAD_REQUEST: "필수 항목이 입력되지 않았습니다.",
  NOT_FOUND: "존재하지 않는 관리자입니다.",
  LAST_SUPER_ADMIN: "마지막 최고 관리자입니다. 다른 최고 관리자를 먼저 지정해주세요.",
  FORBIDDEN: "접근 권한이 없습니다.",
};

// legacy: 없는 관리자면 alert 후 목록으로 이동(다른 오류는 머무름).
export const isAdminNotFoundError = (error: unknown): boolean =>
  error instanceof EnvelopeError && error.code === "NOT_FOUND";
