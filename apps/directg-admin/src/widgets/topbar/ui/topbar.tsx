import { useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useMenuAuth, type TopMenuCode } from "@entities/admin-me";
import { useAuthSession } from "@shared/lib/auth/provider";
import { GOODS_ONLY_MENU, TOP_MENU_ITEMS, resolveActiveKey } from "../model/menu";
import "./topbar.css";

// legacy: pc/_Admin_/inc/topbar.php (사이드바 레이아웃) + pc/_Admin_/main.php 인라인 topbar(topnav)
// docs/migration/admin/layout/topbar.md
type TopbarVariant = "sidebar" | "topnav";

export const Topbar = ({ variant = "sidebar" }: { variant?: TopbarVariant }) => {
  const { session, setSession } = useAuthSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isTopnav = variant === "topnav";

  // legacy inc/menu_auth.php $menu_show — 대시보드 외 메뉴는 숨김(N)이 아니면 노출.
  // inc/topbar.php: goods_api가 숨김이면 상품 1개만. main.php(topnav)에는 이 분기가 없다.
  const menuAuth = useMenuAuth();
  const shownItems = TOP_MENU_ITEMS.filter(
    (item) => item.key === "dashboard" || menuAuth.isMenuShown(item.key as TopMenuCode),
  );
  const fullItems = !isTopnav && !menuAuth.isMenuShown("goods_api") ? GOODS_ONLY_MENU : shownItems;
  // 판정 전에는 메뉴를 그리지 않는다(숨김 메뉴가 잠깐 보이지 않게).
  const items = menuAuth.ready ? fullItems : [];
  const activeKey = resolveActiveKey(pathname, items);
  const adminName = session?.user?.name ?? "";
  const adminLevel = session?.user?.role ?? "";

  // legacy logout.php: session_destroy 후 로그인으로. 로그아웃 API는 없다(연동 요청서) — 토큰만 삭제.
  const handleLogout = () => {
    setSession(null);
    void navigate({ to: "/login" });
  };

  const menuList = (
    <ul
      className={
        isTopnav
          ? "nav nav-pills col-9 justify-content-start"
          : "nav nav-pills col-12 col-lg-auto me-lg-auto justify-content-start border border-secondary mh-100"
      }
      id="topmenu"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isActive = activeKey === item.key;
        return (
          <li key={item.key} className={`nav-item${isLast ? "" : " border-end border-secondary"}`}>
            <a href={item.href} className={`nav-link px-2 rounded-0${isActive ? " active" : ""}`}>
              <div className="d-flex flex-column text-center">
                <i className={`${item.icon} font-22`} />
                <span>{item.label}</span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );

  const dropdownItems = (
    // Bootstrap JS(Popper) 미로드 → 우측 정렬 규칙(.dropdown-menu-end[data-bs-popper])이 안 걸림.
    // JS가 열 때 붙이는 data-bs-popper를 정적으로 부여해 top:100%/right:0(end) 위치를 재현.
    <div
      data-bs-popper="static"
      className={`dropdown-menu dropdown-menu-end dropdown-menu-animated topbar-dropdown-menu profile-dropdown${
        menuOpen ? " show" : ""
      }`}
    >
      {/* legacy inc/topbar.php·main.php(현행): 비밀번호 변경 + 로그아웃 */}
      <a href="/admin_pwd_change" className="dropdown-item notify-item">
        <i className="mdi mdi-account-edit me-1" />
        <span>비밀번호 변경</span>
      </a>
      {/* legacy: 로그아웃 → logout.php. SPA는 세션(토큰) 파기 후 /login */}
      <button type="button" className="dropdown-item notify-item" onClick={handleLogout}>
        <i className="mdi mdi-logout me-1" />
        <span>로그아웃</span>
      </button>
    </div>
  );

  // topnav 레이아웃(main.php): 로고 + nav-user 텍스트 프로필
  if (isTopnav) {
    return (
      <div className="navbar-custom topnav-navbar topnav-navbar-dark">
        <div className="container-fluid">
          <div className="d-flex flex-row">
            <div className="px-0 text-center">
              <a href="/main" className="topnav-logo">
                <span className="topnav-logo-lg">
                  <img src="/assets/images/logo/H2_DG_BI_nm_194x45_v2.png" alt="" />
                </span>
                <span className="topnav-logo-sm">
                  <img src="/assets/images/logo/H2_DG_BI_nm_194x45_v2.png" alt="" />
                </span>
              </a>
            </div>

            {menuList}

            <div className={`dropdown float-end col-1${menuOpen ? " show" : ""}`}>
              <a
                className="nav-link dropdown-toggle nav-user arrow-none me-0"
                href="#"
                role="button"
                aria-haspopup="true"
                aria-expanded={menuOpen}
                onClick={(event) => {
                  event.preventDefault();
                  setMenuOpen((open) => !open);
                }}
              >
                <span className="account-user-name">{adminName}</span>({adminLevel})
              </a>
              {dropdownItems}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 사이드바 레이아웃(inc/topbar.php): 로고 없음 + 아바타 원형 프로필
  return (
    <div className="navbar-custom px-2">
      <header className="p-0">
        <div className="container-fluid">
          <div className="d-flex flex-wrap align-items-center justify-content-start justify-content-lg-start">
            {menuList}

            <div className={`dropdown text-end${menuOpen ? " show" : ""}`}>
              <a
                className="nav-link dropdown-toggle arrow-none me-0"
                href="#"
                role="button"
                aria-haspopup="true"
                aria-expanded={menuOpen}
                onClick={(event) => {
                  event.preventDefault();
                  setMenuOpen((open) => !open);
                }}
              >
                <div className="avatar-md">
                  <span className="avatar-title bg-success rounded-circle">{adminName}</span>
                </div>
              </a>
              {dropdownItems}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
};
