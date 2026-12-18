import { createFileRoute } from "@tanstack/react-router";
import type { AdminActivityLogSearch } from "@entities/admin-activity-log";
import { SuperAdminGuard } from "@features/super-admin-guard";
import { AdminActivityLogScreen } from "@screens/admin-activity-log";

// legacy pc/_Admin_/site/admin_activity_log.php?sdate&edate&admin_id&method&mode&keyword&show_self&page
// → /site/admin_activity_log (쿼리 이름 그대로).
// legacy: 최고관리자(99)만 접근 — 아니면 "접근 권한이 없습니다." 후 main.php로 이동.
const str = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";

// legacy (int)filter_input(...,FILTER_SANITIZE_NUMBER_INT), 1 미만이면 1.
const toPage = (value: unknown) => {
  const parsed = Number.parseInt(str(value).replace(/[^0-9+-]/g, ""), 10);
  return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
};

const AdminActivityLogRoute = () => {
  const search = Route.useSearch();
  return (
    <SuperAdminGuard deny="main">
      <AdminActivityLogScreen {...search} />
    </SuperAdminGuard>
  );
};

export const Route = createFileRoute("/site/admin_activity_log")({
  validateSearch: (search: Record<string, unknown>): AdminActivityLogSearch => ({
    sdate: str(search.sdate),
    edate: str(search.edate),
    admin_id: str(search.admin_id),
    method: str(search.method),
    mode: str(search.mode),
    keyword: str(search.keyword),
    show_self: str(search.show_self),
    page: toPage(search.page),
  }),
  component: AdminActivityLogRoute,
});
