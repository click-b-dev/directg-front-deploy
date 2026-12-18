import { createFileRoute } from "@tanstack/react-router";
import { SuperAdminGuard } from "@features/super-admin-guard";
import { ApiModeScreen } from "@screens/api-mode";

// legacy pc/_Admin_/site/api_mode.php?saved=1|2 → /site/api_mode
// legacy: 최고관리자(99)만 접근 — 아니면 "접근 권한이 없습니다." 후 main.php로 이동.
type ApiModeSearch = { saved?: string };

const ApiModeRoute = () => {
  const { saved } = Route.useSearch();
  return (
    <SuperAdminGuard deny="main">
      <ApiModeScreen saved={saved} />
    </SuperAdminGuard>
  );
};

export const Route = createFileRoute("/site/api_mode")({
  validateSearch: (search: Record<string, unknown>): ApiModeSearch => {
    const saved = search.saved;
    return typeof saved === "string" || typeof saved === "number" ? { saved: String(saved) } : {};
  },
  component: ApiModeRoute,
});
