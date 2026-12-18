import { apiClient } from "@shared/api/client";
import { unwrapEnvelope, type AppResponse } from "@shared/api/envelope";
import {
  ADMIN_LEVEL_CREATE_ERRORS,
  ADMIN_LEVEL_UPDATE_ERRORS,
  adminLevelDeleteErrors,
} from "../lib/error-messages";
import type {
  AdminLevelCreateRequest,
  AdminLevelCreateResponse,
  AdminLevelListItem,
  AdminLevelUpdateRequest,
  AdminLevelUpdateResponse,
} from "../model/types";

// legacy getAdminLevelRows + countAdminsByLevel — sort, level 오름차순.
export const fetchAdminLevelList = () =>
  unwrapEnvelope(apiClient.get<AppResponse<AdminLevelListItem[]>>("/admin/admin-levels"));

// legacy admin_level_ps.php mode=insert
export const createAdminLevel = (payload: AdminLevelCreateRequest) =>
  unwrapEnvelope(
    apiClient.post<AppResponse<AdminLevelCreateResponse>>("/admin/admin-levels", payload),
    ADMIN_LEVEL_CREATE_ERRORS,
  );

// legacy admin_level_ps.php mode=update — 등급명·정렬만(등급값 변경 불가).
export const updateAdminLevel = (level: number, payload: AdminLevelUpdateRequest) =>
  unwrapEnvelope(
    apiClient.put<AppResponse<AdminLevelUpdateResponse>>(`/admin/admin-levels/${level}`, payload),
    ADMIN_LEVEL_UPDATE_ERRORS,
  );

// legacy admin_level_ps.php mode=delete — 해당 등급 메뉴 접근권한도 서버가 함께 삭제.
export const deleteAdminLevel = (level: number, adminCount: number) =>
  unwrapEnvelope(
    apiClient.del<AppResponse<null>>(`/admin/admin-levels/${level}`),
    adminLevelDeleteErrors(adminCount),
  );
