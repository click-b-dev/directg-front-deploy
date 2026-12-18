import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@features/admin-guard";
import { AssetListScreen, type AssetSearchProps } from "@screens/asset-list";

// legacy pc/_Admin_/goods/asset/asset_list.php → /goods/asset/asset_list
// 연동 요청서: "관리자"(SUPER_ADMIN·ADMIN)만 사용 — MEMBER는 AdminGuard에서 거부.
const str = (value: unknown) => (typeof value === "string" ? value : "");

const AssetListRoute = () => {
  const search = Route.useSearch();
  return (
    <AdminGuard>
      <AssetListScreen {...search} />
    </AdminGuard>
  );
};

export const Route = createFileRoute("/goods/asset/asset_list")({
  validateSearch: (search: Record<string, unknown>): AssetSearchProps => ({
    page: Number(search.page) || 1,
    searchValue: str(search.searchValue),
    searchID: str(search.searchID),
    publisherCd: str(search.publisherCd),
    productTypeCd: str(search.productTypeCd),
    assetTypeCd: str(search.assetTypeCd),
    platformCd: str(search.platformCd),
  }),
  component: AssetListRoute,
});
