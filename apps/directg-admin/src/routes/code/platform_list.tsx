import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@features/admin-guard";
import { CodePlatformListScreen } from "@screens/code-platform-list";

// legacy pc/_Admin_/code/platform_list.php → /code/platform_list
// 연동 요청서: "관리자"(SUPER_ADMIN·ADMIN)만 사용 — MEMBER는 AdminGuard에서 거부.

const PlatformListRoute = () => (
  <AdminGuard>
    <CodePlatformListScreen />
  </AdminGuard>
);

export const Route = createFileRoute("/code/platform_list")({
  component: PlatformListRoute,
});
