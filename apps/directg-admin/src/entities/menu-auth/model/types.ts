// GET/PUT/DELETE /api/admin/menu-auths — 실서버 swagger(MenuAuthListResponse, MenuAuthSaveRequest).

export type MenuAuthMenu = {
  menuCode: string;
  menuName: string;
};

export type MenuAuthLevel = {
  adminLevel: number;
  levelName: string;
  hasSetting: boolean;
  auths: Array<{ menuCode: string; authType: string }>;
};

export type MenuAuthList = {
  menus: MenuAuthMenu[];
  levels: MenuAuthLevel[];
};

export type MenuAuthSaveRequest = {
  auths: Record<string, string>;
};

/** legacy AdminMenu::authTypeList() — 선택지 순서 그대로. */
export const MENU_AUTH_TYPE_OPTIONS = [
  { value: "W", label: "사용" },
  { value: "R", label: "조회만" },
  { value: "N", label: "숨김" },
] as const;
