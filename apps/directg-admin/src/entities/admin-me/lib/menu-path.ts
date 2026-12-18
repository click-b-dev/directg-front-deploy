// legacy tbl_admin_menu(menu_code, menu_depth=1, menu_url) — 운영 데이터를 받을 수 없어
// 프론트 경로로 정한 표(docs/migration/admin/auth/menu-auth.md "경로→메뉴 매핑 표").
// goods_api는 화면이 아니라 레이아웃 전환 플래그라 경로가 없다.
export const ADMIN_MENU_PATHS: ReadonlyArray<{ menuCode: string; menuUrl: string }> = [
  { menuCode: "site", menuUrl: "/site/" },
  { menuCode: "goods", menuUrl: "/goods/" },
  { menuCode: "stock", menuUrl: "/goods/stock/" },
  { menuCode: "member", menuUrl: "/member/" },
  { menuCode: "order", menuUrl: "/order/" },
  { menuCode: "promotion", menuUrl: "/promotion/" },
  { menuCode: "event", menuUrl: "/event/" },
  { menuCode: "board", menuUrl: "/board/" },
  { menuCode: "statistics", menuUrl: "/statistics/" },
  { menuCode: "china", menuUrl: "/china/" },
  { menuCode: "partner", menuUrl: "/partner/" },
];

// legacy AdminMenu::getMenuCodeByPath — `:path like concat(menu_url,'%')` 중 가장 긴 menu_url 1건. 없으면 "".
export const getMenuCodeByPath = (path: string): string => {
  let best = { menuCode: "", length: -1 };
  for (const { menuCode, menuUrl } of ADMIN_MENU_PATHS) {
    if (menuUrl !== "" && path.startsWith(menuUrl) && menuUrl.length > best.length) {
      best = { menuCode, length: menuUrl.length };
    }
  }
  return best.menuCode;
};
