import { EnvelopeError, type ApiErrorMessages } from "@shared/api/envelope";
import type { ApiModeSaveRequest, ApiModeState } from "../model/types";

// legacy api_mode.php POST 처리 문구(원문 그대로).
const KR_DB_MODE_INVALID = "KR DB 모드 값이 올바르지 않습니다.";
const JP_DB_MODE_INVALID = "JP DB 모드 값이 올바르지 않습니다.";
const KR_TEST_NOT_READY =
  "KR 테스트 DB 접속값(_engine/dbconn.php 의 DB_KR_TEST_* / DB_DG_TEST_*)이 없거나 두 세트의 호스트가 달라 test 로 바꿀 수 없습니다. 이대로 바꾸면 사이트가 멈춥니다.";
const KR_LIVE_NOT_READY =
  "KR 운영 DB 접속값(DB_KR_LIVE_* / DB_DG_LIVE_*)이 없어 live 로 바꿀 수 없습니다.";
const JP_TEST_NOT_READY =
  "JP 테스트 DB 접속값(DB_JP_TEST_*)이 없습니다. 이 선택은 JP 운영 DB 로 접속하게 되므로 JP 를 live 로 고르세요.";

// PUT /api/admin/api-mode — 서버 code → legacy 문구.
export const API_MODE_SAVE_ERRORS: ApiErrorMessages = {
  FORBIDDEN: "접근 권한이 없습니다.",
  API_MODE_NOT_WRITABLE:
    "이 체크아웃의 _engine/config_mode.php 에 쓸 수 없습니다(권한). 서버에서 파일을 직접 고치거나 권한을 조정하세요.",
  KR_DB_MODE_INVALID,
  JP_DB_MODE_INVALID,
  // 가정: 서버 code만으로는 연동사 이름을 알 수 없다(프론트 선검증이 이름 포함 문구를 낸다).
  API_MODE_INVALID: "API 모드 값이 올바르지 않습니다.",
  KR_TEST_NOT_READY,
  KR_LIVE_NOT_READY,
  JP_TEST_NOT_READY,
  API_MODE_SAVE_FAILED: "파일 저장에 실패했습니다. 서버 권한을 확인하세요.",
};

const API_MODE_FALLBACK_MESSAGE = "처리 중 오류가 발생했습니다.";

export const toApiModeErrorMessage = (error: unknown): string =>
  (error instanceof EnvelopeError && error.userMessage) || API_MODE_FALLBACK_MESSAGE;

// legacy POST 검증(값 → 접속값 순, 단계마다 모두 모음). 문구 배열, 비어 있으면 통과.
export const validateApiModeSave = (
  state: ApiModeState,
  { dbMode, dbJpMode, apiModes }: ApiModeSaveRequest,
): string[] => {
  const errors: string[] = [];
  if (dbMode !== "live" && dbMode !== "test") errors.push(KR_DB_MODE_INVALID);
  if (!["follow", "live", "test"].includes(dbJpMode)) errors.push(JP_DB_MODE_INVALID);
  for (const api of state.apis) {
    if (!api.switchable) continue;
    const value = apiModes[api.code];
    if (value !== "live" && value !== "test")
      errors.push(`${api.label} 모드 값이 올바르지 않습니다.`);
  }
  if (errors.length > 0) return errors;

  if (dbMode === "test" && !state.db.krTestReady) errors.push(KR_TEST_NOT_READY);
  if (dbMode === "live" && !state.db.krLiveReady) errors.push(KR_LIVE_NOT_READY);
  const jpTarget = dbJpMode === "follow" ? dbMode : dbJpMode;
  if (jpTarget === "test" && !state.db.jpTestReady) errors.push(JP_TEST_NOT_READY);
  return errors;
};
