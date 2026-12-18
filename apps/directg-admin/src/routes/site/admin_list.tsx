import { createFileRoute } from "@tanstack/react-router";
import { SuperAdminGuard } from "@features/super-admin-guard";
import { AdminListScreen } from "@screens/admin-list";

// legacy pc/_Admin_/site/admin_list.php?search_keyword= → /site/admin_list?search_keyword=
// legacy: 최고관리자(99)만 접근 — 아니면 "접근 권한이 없습니다." 후 main.php로 이동.
type AdminListSearch = { search_keyword: string };

const AdminListRoute = () => {
  const { search_keyword } = Route.useSearch();
  return (
    <SuperAdminGuard deny="main">
      <AdminListScreen searchKeyword={search_keyword} />
    </SuperAdminGuard>
  );
};

export const Route = createFileRoute("/site/admin_list")({
  validateSearch: (search: Record<string, unknown>): AdminListSearch => ({
    search_keyword: typeof search.search_keyword === "string" ? search.search_keyword : "",
  }),
  component: AdminListRoute,
});
