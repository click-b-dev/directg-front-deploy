import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@features/admin-guard";
import { AssetCodeRegisterScreen } from "@screens/asset-code-register";

// legacy pc/_Admin_/goods/asset/asset_code_register.php → /goods/asset/asset_code_register
// 연동 요청서: "관리자"(SUPER_ADMIN·ADMIN)만 사용 — MEMBER는 AdminGuard에서 거부.

const AssetCodeRegisterRoute = () => (
  <AdminGuard>
    <AssetCodeRegisterScreen />
  </AdminGuard>
);

export const Route = createFileRoute("/goods/asset/asset_code_register")({
  component: AssetCodeRegisterRoute,
});
