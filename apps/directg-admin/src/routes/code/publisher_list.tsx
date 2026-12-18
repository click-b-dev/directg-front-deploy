import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@features/admin-guard";
import { CodePublisherListScreen } from "@screens/code-publisher-list";
import type { PublisherSearch } from "@entities/code";

// legacy pc/_Admin_/code/publisher_list.php → /code/publisher_list
// 연동 요청서: "관리자"(SUPER_ADMIN·ADMIN)만 사용 — MEMBER는 AdminGuard에서 거부.
const str = (value: unknown) => (typeof value === "string" ? value : "");

const PublisherListRoute = () => {
  const search = Route.useSearch();
  return (
    <AdminGuard>
      <CodePublisherListScreen {...search} />
    </AdminGuard>
  );
};

export const Route = createFileRoute("/code/publisher_list")({
  validateSearch: (search: Record<string, unknown>): PublisherSearch => ({
    // 서버는 page 1 미만이면 400 — legacy 페이징처럼 1로 보정한다.
    page: Math.max(1, Math.trunc(Number(search.page)) || 1),
    search_type: str(search.search_type),
    search_value: str(search.search_value),
  }),
  component: PublisherListRoute,
});
