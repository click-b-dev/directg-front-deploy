import { apiClient } from "@shared/api/client";
import { unwrapEnvelope, type AppResponse } from "@shared/api/envelope";
import type {
  AdminActivityLogAdmin,
  AdminActivityLogPage,
  AdminActivityLogSearch,
} from "../model/types";

// legacy $per — 50건/페이지.
export const ADMIN_ACTIVITY_LOG_PAGE_SIZE = 50;

// legacy 필터 → API 파라미터. 빈 값은 보내지 않는다(legacy: 빈 값이면 where 조건 없음).
export const fetchAdminActivityLogList = (search: AdminActivityLogSearch) => {
  const searchParams: Record<string, string> = {
    page: String(search.page),
    size: String(ADMIN_ACTIVITY_LOG_PAGE_SIZE),
    includeSelf: String(search.show_self === "1"),
  };
  const set = (key: string, value: string) => {
    if (value !== "") searchParams[key] = value;
  };
  set("startDate", search.sdate);
  set("endDate", search.edate);
  set("adminId", search.admin_id);
  set("method", search.method);
  set("mode", search.mode);
  set("keyword", search.keyword);

  return unwrapEnvelope(
    apiClient.get<AppResponse<AdminActivityLogPage>>("/admin/activity-logs", { searchParams }),
  );
};

// legacy: 로그에 기록된 admin_id(오름차순) + min(admin_name) — 관리자 드롭다운 후보.
export const fetchAdminActivityLogAdmins = () =>
  unwrapEnvelope(
    apiClient.get<AppResponse<AdminActivityLogAdmin[]>>("/admin/activity-logs/admins"),
  );
