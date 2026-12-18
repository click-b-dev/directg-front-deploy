import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@features/admin-guard";
import { AssetRegisterScreen } from "@screens/asset-register";

// legacy pc/_Admin_/goods/asset/asset_register.php → /goods/asset/asset_register
// 연동 요청서: "관리자"(SUPER_ADMIN·ADMIN)만 사용 — MEMBER는 AdminGuard에서 거부.

const AssetRegisterRoute = () => (
  <AdminGuard>
    <AssetRegisterScreen />
  </AdminGuard>
);

export const Route = createFileRoute("/goods/asset/asset_register")({
  component: AssetRegisterRoute,
});
