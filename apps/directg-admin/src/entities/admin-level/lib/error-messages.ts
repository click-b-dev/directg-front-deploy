import { EnvelopeError, type ApiErrorMessages } from "@shared/api/envelope";

// 서버 code → legacy admin_level_ps.php 문구. 문구는 legacy 원문 그대로.
// FORBIDDEN은 legacy _ps의 99 거부 응답("접근 권한이 없습니다.").

// POST /api/admin/admin-levels — legacy mode=insert
export const ADMIN_LEVEL_CREATE_ERRORS: ApiErrorMessages = {
  BAD_REQUEST: "등급값은 1~98 사이의 숫자여야 합니다. (99는 최고관리자 예약)",
  ADMIN_LEVEL_DUPLICATED: "이미 존재하는 등급값입니다.",
  FORBIDDEN: "접근 권한이 없습니다.",
};

// PUT /api/admin/admin-levels/{level} — legacy mode=update
export const ADMIN_LEVEL_UPDATE_ERRORS: ApiErrorMessages = {
  BAD_REQUEST: "등급명을 입력하세요.",
  NOT_FOUND: "존재하지 않는 등급입니다.",
  FORBIDDEN: "접근 권한이 없습니다.",
};

// DELETE /api/admin/admin-levels/{level} — legacy mode=delete.
// 사용 중 문구의 N은 legacy가 삭제 시점에 센 값 — 타겟은 화면 목록의 adminCount를 쓴다.
// 99 거부 code는 swagger 미기재 → menu-auths와 같은 ADMIN_LEVEL_RESERVED로 가정(백엔드 확인 필요).
export const adminLevelDeleteErrors = (adminCount: number): ApiErrorMessages => ({
  ADMIN_LEVEL_RESERVED: "최고관리자(99) 등급은 삭제할 수 없습니다.",
  NOT_FOUND: "존재하지 않는 등급입니다.",
  ADMIN_LEVEL_IN_USE: `이 등급을 쓰는 관리자가 ${adminCount}명 있어 삭제할 수 없습니다. 먼저 해당 계정의 등급을 변경하세요.`,
  FORBIDDEN: "접근 권한이 없습니다.",
});

// legacy ajax error 콜백 — 매핑되지 않은 오류(네트워크/5xx 등).
export const ADMIN_LEVEL_FALLBACK_MESSAGE = "처리 중 오류가 발생했습니다.";

export const toAdminLevelErrorMessage = (error: unknown): string =>
  (error instanceof EnvelopeError && error.userMessage) || ADMIN_LEVEL_FALLBACK_MESSAGE;

// legacy는 _ps의 텍스트 응답(성공·오류 문구 모두 HTTP 200)이면 alert 후 reload,
// ajax error 콜백(HTTP 실패)이면 reload하지 않는다. 매핑된 서버 오류 = legacy 텍스트 응답.
export const isLegacyTextResponseError = (error: unknown): boolean =>
  error instanceof EnvelopeError && Boolean(error.userMessage);

// legacy (int)filter_input(..., FILTER_SANITIZE_NUMBER_INT): 숫자·+·- 외 제거 후 정수 변환, 실패 시 0.
export const toLegacyInt = (value: string): number => {
  const parsed = Number.parseInt(value.replace(/[^0-9+-]/g, ""), 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};
