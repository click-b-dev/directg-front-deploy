import { useLocation } from "@tanstack/react-router";
import { useAuthSession } from "@shared/lib/auth/provider";
import { isSuperAdmin } from "@shared/lib/super-admin";
import { useAdminMe } from "../api/queries";
import type { MenuAuthType, TopMenuCode } from "../model/types";
import { getMenuCodeByPath } from "./menu-path";

// 2026-12-16 백엔드 연동 요청서 4절: "로그인한 관리자의 메뉴 권한 조회(저장한 권한을 실제 메뉴에 적용)"는
// 이번 범위 제외 → /me를 호출하지 않고 "설정 없음(전부 W)"으로 판정한다. 다음 범위에서 true로 켠다.
export const MENU_AUTH_ENABLED = false;

const AUTH_WRITE: MenuAuthType = "W";
const AUTH_NONE: MenuAuthType = "N";

export type MenuAuth = {
  /** 판정 결과가 준비됐는가(99는 즉시, 그 외는 /me 응답 또는 실패 후). */
  ready: boolean;
  /** legacy $menu_show[code] — 숨김(N)이 아니면 true. */
  isMenuShown: (code: TopMenuCode) => boolean;
  /** legacy $menu_auth_type — 현재 경로의 권한 유형. */
  authType: string;
  /** legacy $menu_readonly (+ 1등급 하드코딩 병행). */
  readonly: boolean;
  /** legacy `99 || !isset($menu_auth[code]) || $menu_auth[code]=="W"` — 버튼 권한 코드용. */
  canUse: (code: string) => boolean;
};

// legacy inc/menu_auth.php + AdminMenu (docs/migration/admin/auth/menu-auth.md).
// 화면 표시만 제어한다 — 접근 차단은 하지 않는다.
export const useMenuAuth = (): MenuAuth => {
  const { session, isAuthenticated } = useAuthSession();
  const { pathname } = useLocation();
  const role = session?.user?.role;
  const superAdmin = isSuperAdmin(role);
  // legacy: 99는 DB 조회를 하지 않는다.
  const query = useAdminMe(
    session?.user?.id ?? "",
    MENU_AUTH_ENABLED && isAuthenticated && !superAdmin,
  );

  // legacy: 조회 실패 시 빈 맵(전부 W). 99도 빈 맵.
  const authMap = new Map<string, string>(
    query.isSuccess ? query.data.menus.map((menu) => [menu.menuCode, menu.authType]) : [],
  );
  const ready = !MENU_AUTH_ENABLED || superAdmin || query.isSuccess || query.isError;

  const menuCode = superAdmin ? "" : getMenuCodeByPath(pathname);
  const authType = (menuCode !== "" && authMap.get(menuCode)) || AUTH_WRITE;

  return {
    ready,
    isMenuShown: (code) => authMap.get(code) !== AUTH_NONE,
    authType,
    // 1등급 하드코딩 병행(권한 설정 화면 안내문). 판정 전에는 버튼을 숨긴다.
    readonly: !ready || role === "1" || authType !== AUTH_WRITE,
    canUse: (code) => superAdmin || !authMap.has(code) || authMap.get(code) === AUTH_WRITE,
  };
};

// legacy $menu_readonly — 등록·수정·삭제 버튼과 쓰기 처리를 막는다(기존 product_viewer 대체).
export const useMenuReadonly = (): boolean => useMenuAuth().readonly;
