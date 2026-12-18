import { createFileRoute } from "@tanstack/react-router";
import { SuperAdminGuard } from "@features/super-admin-guard";
import { AdminAuthScreen } from "@screens/admin-auth";

// legacy pc/_Admin_/site/admin_auth.php → /site/admin_auth
// legacy: 최고관리자(99)만 접근 — 아니면 "접근 권한이 없습니다." 후 main.php로 이동.
const AdminAuthRoute = () => (
  <SuperAdminGuard deny="main">
    <AdminAuthScreen />
  </SuperAdminGuard>
);

export const Route = createFileRoute("/site/admin_auth")({
  component: AdminAuthRoute,
});
