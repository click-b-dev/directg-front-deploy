import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@features/admin-guard";
import { AssetCodeListScreen } from "@screens/asset-code-list";

// legacy pc/_Admin_/goods/asset/asset_code_list.php → /goods/asset/asset_code_list
// 연동 요청서: "관리자"(SUPER_ADMIN·ADMIN)만 사용 — MEMBER는 AdminGuard에서 거부.

const AssetCodeListRoute = () => (
  <AdminGuard>
    <AssetCodeListScreen />
  </AdminGuard>
);

export const Route = createFileRoute("/goods/asset/asset_code_list")({
  component: AssetCodeListRoute,
});
