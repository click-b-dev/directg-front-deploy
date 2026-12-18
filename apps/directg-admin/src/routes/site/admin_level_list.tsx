import { createFileRoute } from "@tanstack/react-router";
import { SuperAdminGuard } from "@features/super-admin-guard";
import { AdminLevelListScreen } from "@screens/admin-level-list";

// legacy pc/_Admin_/site/admin_level_list.php → /site/admin_level_list
// legacy: 최고관리자(99)만 접근 — 아니면 "접근 권한이 없습니다." 후 main.php로 이동.
const AdminLevelListRoute = () => (
  <SuperAdminGuard deny="main">
    <AdminLevelListScreen />
  </SuperAdminGuard>
);

export const Route = createFileRoute("/site/admin_level_list")({
  component: AdminLevelListRoute,
});
