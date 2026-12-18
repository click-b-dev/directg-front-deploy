import { apiClient } from "@shared/api/client";
import { unwrapEnvelope, type AppResponse } from "@shared/api/envelope";
import { MENU_AUTH_CLEAR_ERRORS, MENU_AUTH_SAVE_ERRORS } from "../lib/error-messages";
import type { MenuAuthList, MenuAuthSaveRequest } from "../model/types";

// legacy getMenuList + adminLevelList(99 제외) + 등급별 getAuthMap
export const fetchMenuAuthList = () =>
  unwrapEnvelope(apiClient.get<AppResponse<MenuAuthList>>("/admin/menu-auths"));

// legacy admin_auth_ps.php mode=save — 메뉴 마스터 전체 UPSERT
export const saveMenuAuth = (adminLevel: number, payload: MenuAuthSaveRequest) =>
  unwrapEnvelope(
    apiClient.put<AppResponse<null>>(`/admin/menu-auths/${adminLevel}`, payload),
    MENU_AUTH_SAVE_ERRORS,
  );

// legacy admin_auth_ps.php mode=clear — 등급 설정 전체 삭제
export const clearMenuAuth = (adminLevel: number) =>
  unwrapEnvelope(
    apiClient.del<AppResponse<null>>(`/admin/menu-auths/${adminLevel}`),
    MENU_AUTH_CLEAR_ERRORS,
  );
