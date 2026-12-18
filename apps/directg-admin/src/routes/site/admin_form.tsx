import { createFileRoute } from "@tanstack/react-router";
import { SuperAdminGuard } from "@features/super-admin-guard";
import { AdminFormScreen } from "@screens/admin-form";

// legacy pc/_Admin_/site/admin_form.php?idx= → /site/admin_form?idx=
// legacy: 최고관리자(99)만 접근 — 아니면 "접근 권한이 없습니다." 후 main.php로 이동.
type AdminFormSearch = { idx: string };

// legacy filter_input(INPUT_GET,'idx',FILTER_SANITIZE_NUMBER_INT): 숫자·+·- 외 제거. 빈 값이면 등록.
const toLegacyIdx = (value: unknown) =>
  typeof value === "string" || typeof value === "number"
    ? String(value).replace(/[^0-9+-]/g, "")
    : "";

const AdminFormRoute = () => {
  const { idx } = Route.useSearch();
  return (
    <SuperAdminGuard deny="main">
      <AdminFormScreen key={idx} idx={idx} />
    </SuperAdminGuard>
  );
};

export const Route = createFileRoute("/site/admin_form")({
  validateSearch: (search: Record<string, unknown>): AdminFormSearch => ({
    idx: toLegacyIdx(search.idx),
  }),
  component: AdminFormRoute,
});
