import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@features/admin-guard";
import { CodeDeliveryMethodScreen } from "@screens/code-delivery-method";

// legacy pc/_Admin_/code/delivery_method.php → /code/delivery_method
// 연동 요청서: "관리자"(SUPER_ADMIN·ADMIN)만 사용 — MEMBER는 AdminGuard에서 거부.

const DeliveryMethodRoute = () => (
  <AdminGuard>
    <CodeDeliveryMethodScreen />
  </AdminGuard>
);

export const Route = createFileRoute("/code/delivery_method")({
  component: DeliveryMethodRoute,
});
