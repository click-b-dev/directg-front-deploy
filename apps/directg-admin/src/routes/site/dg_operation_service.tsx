import { createFileRoute } from "@tanstack/react-router";
import { SuperAdminGuard } from "@features/super-admin-guard";
import { OperationServiceScreen } from "@screens/operation-service";

// legacy pc/_Admin_/site/dg_operation_service.php → /site/dg_operation_service
// legacy: 최고관리자(99)만 접근 — 아니면 "접근 권한이 없습니다." 후 main.php로 이동.
const DgOperationServiceRoute = () => (
  <SuperAdminGuard deny="main">
    <OperationServiceScreen />
  </SuperAdminGuard>
);

export const Route = createFileRoute("/site/dg_operation_service")({
  component: DgOperationServiceRoute,
});
