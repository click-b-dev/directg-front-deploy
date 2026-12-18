// GET /api/admin/me — 실서버 swagger AdminMeResponse.

/** legacy AdminMenu::AUTH_* — N 숨김, R 조회만, W 사용. */
export type MenuAuthType = "N" | "R" | "W";

export type AdminMenuAuth = {
  menuCode: string;
  menuName: string;
  authType: string;
};

export type AdminMe = {
  loginId: string;
  name: string;
  role: string;
  adminLevel: number;
  adminLevelName: string;
  menus: AdminMenuAuth[];
};

/** legacy inc/menu_auth.php — 상단메뉴 노출을 판정하는 12개 코드. */
export const TOP_MENU_CODES = [
  "site",
  "goods",
  "goods_api",
  "stock",
  "member",
  "order",
  "promotion",
  "event",
  "board",
  "statistics",
  "china",
  "partner",
] as const;

export type TopMenuCode = (typeof TOP_MENU_CODES)[number];
