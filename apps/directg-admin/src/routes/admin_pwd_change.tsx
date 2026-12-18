import { createFileRoute } from "@tanstack/react-router";
import { AdminPwdChangeScreen } from "@screens/admin-pwd-change";

// legacy pc/_Admin_/admin_pwd_change.php → /admin_pwd_change (로그인한 계정 전체)
export const Route = createFileRoute("/admin_pwd_change")({
  component: AdminPwdChangeScreen,
});
