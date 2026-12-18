import { apiClient } from "@shared/api/client";
import { unwrapEnvelope, type AppResponse } from "@shared/api/envelope";
import type { AdminMe } from "../model/types";

// legacy AdminMenu::getAuthMap($admin_level) 등가 — 서버가 DB 최신 등급 기준으로 메뉴별 권한을 준다.
export const fetchAdminMe = () => unwrapEnvelope(apiClient.get<AppResponse<AdminMe>>("/admin/me"));
