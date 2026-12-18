import { apiClient } from "@shared/api/client";
import { unwrapEnvelope, type AppResponse } from "@shared/api/envelope";
import { API_MODE_SAVE_ERRORS } from "../lib/error-messages";
import type { ApiModeSaveRequest, ApiModeSaveResponse, ApiModeState } from "../model/types";

// legacy api_mode.php 화면용 값(config_mode.php 파일 + dg_db_info + dg_api_mode_list + 로그 10줄).
export const fetchApiMode = () =>
  unwrapEnvelope(apiClient.get<AppResponse<ApiModeState>>("/admin/api-mode"));

// legacy api_mode.php POST — 모드 파일 재작성 + 변경 기록.
export const saveApiMode = (payload: ApiModeSaveRequest) =>
  unwrapEnvelope(
    apiClient.put<AppResponse<ApiModeSaveResponse>>("/admin/api-mode", payload),
    API_MODE_SAVE_ERRORS,
  );
