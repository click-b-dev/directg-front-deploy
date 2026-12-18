# 메뉴 접근권한 판정 (#265)

> 2026-12-16 연동 요청서 4절(이번 범위 제외)에 따라 `MENU_AUTH_ENABLED = false`로 적용을 끔 — `/me` 미호출, 전부 W 판정. 코드는 유지, 다음 범위에서 켠다(#272 버튼도 같은 스위치로 항상 노출).

> 2026-12-16 백엔드 답변으로 보류 해소, 같은 날 매핑 표 확정(사용자 승인) 후 구현.

## 원본

- `src/classes/AdminMenu.php`, `pc/_Admin_/inc/menu_auth.php` (DGKR, 2026-11-11 스냅샷부터 존재)
- 사용처: `inc/topbar.php`·`main.php`(상단메뉴 `$menu_show`), `inc/sidebar_goods.php`(`goods_api` 분기), `$menu_readonly` 약 100개 화면, `$menu_auth['member_withdraw'|'member_cert_reset'|'add_repay_approve']` 버튼 3종
- 스키마: `db/schema/directgames.sql` `tbl_admin_menu`(menu_code/menu_depth/menu_name/menu_url), `tbl_admin_menu_auth`(admin_level/menu_code/auth_type) — **데이터 없음**

## 판정 규칙 (legacy)

1. `admin_level == 99` → 항상 W (DB 조회 안 함)
2. 경로(`/_Admin_` 제거) → `:path LIKE concat(menu_url,'%')` 최장 접두 1건 → menu_code. 없으면 W
3. 등급에 그 menu_code 설정 행이 없으면 W. 조회 실패도 W(fail-open)
4. `$menu_show[code]` = 설정이 N이 아니면 true (상단메뉴 12종: site, goods, goods_api, stock, member, order, promotion, event, board, statistics, china, partner)
5. `$menu_readonly` = 현재 경로 authType이 W가 아니면 true

- **화면 표시만 제어**한다. N이어도 URL 직접 입력 시 페이지는 열린다(권한 설정 화면 안내문). → 타겟은 라우트 차단 guard가 아니라 판정 훅으로 이식해야 함.

## 확인된 사항

- 백엔드 `GET /api/admin/me`: `role`, `adminLevel`, `adminLevelName`, `menus[{menuCode, menuName, authType}]` (99는 모두 W, 설정 없음·허용 외 값 W, N 포함). menu_url은 어느 API에도 없음.
- 타겟 현황: `/me` 미호출. `useProductViewer`(role "1") 하드코딩으로 topbar(`PRODUCT_VIEWER_MENU`)와 상품 화면 24개 버튼 숨김.

## 결정 사항 (사용자, 2026-12-16)

- level 1: 권한 설정 화면 안내문대로 **하드코딩 병행 유지** (`readonly = level==1 || authType != W`). legacy 실제 코드는 해당 줄이 주석 처리되어 있으나 안내문 의도를 따른다.
- 경로→메뉴 매핑: 프론트에 최장 접두 매핑 표를 고정하는 방향. 표의 값은 운영 `tbl_admin_menu` 데이터로 맞춘다.

## 백엔드 답변 (2026-12-16, Slack)

- 운영 DB에 접근할 수 없어 `tbl_admin_menu` 데이터는 제공 불가. 추측한 내용으로 작업해도 된다. 메뉴 접근 권한만 관리하면 된다.
- `menu_code`: 메뉴별 설정 코드. 코드가 쓰는 12개 = site, goods, goods_api, stock, member, order, promotion, event, board, statistics, china, partner (`inc/menu_auth.php:43`)
- `menu_depth`: 최상단 메뉴 = 1
- `menu_url`: 도메인을 뺀 **프론트에서 구성한 경로**

## 경로→메뉴 매핑 표 (확정 2026-12-16)

legacy 상단메뉴 링크(`inc/topbar.php`)와 폴더 구조 기준. 타겟 라우트도 legacy 경로를 그대로 쓰므로 같은 접두가 된다. 판정은 최장 접두 1건.

| menu_code  | menu_url(접두)  | 근거(legacy 상단메뉴 링크)                                   |
| ---------- | --------------- | ------------------------------------------------------------ |
| site       | `/site/`        | `/site/banner_list.php`                                      |
| goods      | `/goods/`       | `/goods/dashboard_goods.php`                                 |
| stock      | `/goods/stock/` | `/goods/stock/dashboard_stock.php` — `/goods/`보다 길어 우선 |
| member     | `/member/`      | `/member/dashboard_crm.php`                                  |
| order      | `/order/`       | `/order/dashboard_order.php`                                 |
| promotion  | `/promotion/`   | `/promotion/dashboard_promotion.php`                         |
| event      | `/event/`       | `/event/event_board_list.php`                                |
| board      | `/board/`       | `/board/dashboard_board.php`                                 |
| statistics | `/statistics/`  | `/statistics/order/order_day_count.php`                      |
| china      | `/china/`       | `/china/invoice_list.php`                                    |
| partner    | `/partner/`     | `/partner/partner_list.php`                                  |
| goods_api  | (없음)          | 화면이 아니라 상단·사이드바 레이아웃 전환 플래그             |

- 매핑되지 않는 경로(`/main`, `/code/`, `/steam/`, `/tag/`, `/youtube/`, `/settings` 등)는 legacy 규칙 2대로 W.
- 이 표는 백엔드에도 그대로 전달해 `tbl_admin_menu.menu_url`과 맞춘다.

## goods_api 분기 (재확인 결과, 이전 기록 정정)

- `$menu_show['goods_api']`가 **false(N)**일 때: 상단메뉴는 "상품" 하나, 사이드바 로고 링크 없음, 상품 사이드바는 제한 구성.
- **true(설정 없음·W·R)**일 때: 대시보드·사이트·상품 등 전체 상단메뉴(각각 `$menu_show`로 노출), 로고는 `/main.php` 링크, 상품 사이드바 전체 구성.
- 즉 설정이 없으면 기존과 같은 전체 메뉴다. (이전 기록 "설정이 없으면 API 전용 쪽"은 잘못 읽은 것.)

## 타겟 구현

- `entities/admin-me`
  - `fetchAdminMe` / `useAdminMe(loginId, enabled)` — `GET /api/admin/me`(실서버). 로그인 아이디별로 세션 동안 1회 조회(`staleTime: Infinity`, `retry: false`). 99는 호출하지 않는다(legacy도 DB 조회 안 함).
  - `ADMIN_MENU_PATHS` / `getMenuCodeByPath` — 위 매핑 표, 최장 접두 1건(legacy `getMenuCodeByPath`).
  - `useMenuAuth()` → `{ ready, isMenuShown(code), authType, readonly, canUse(code) }`
    - 조회 실패 = 빈 맵 = 전부 W (legacy fail-open).
    - `readonly = !ready || role=="1" || authType != "W"` — 1등급 하드코딩 병행(사용자 결정). 판정 전에는 버튼을 숨긴다.
    - `canUse(code)` = legacy `99 || !isset($menu_auth[code]) || $menu_auth[code]=="W"` (버튼 권한 코드용, 이번 단위에서는 사용처 미적용).
  - `useMenuReadonly()` — legacy `$menu_readonly`.
- 기존 `shared/lib/use-product-viewer.ts`(role "1" 하드코딩) 삭제 → 상품 화면 24개 + `features/option-package-steam`이 `useMenuReadonly()` 사용.
- topbar(`widgets/topbar`)
  - 사이드바 레이아웃(inc/topbar.php): `goods_api`가 숨김(N)이면 상품 1개(`GOODS_ONLY_MENU`), 아니면 대시보드 + 숨김이 아닌 메뉴.
  - topnav(main.php): `goods_api` 분기 없이 대시보드 + 숨김이 아닌 메뉴.
  - 판정 전에는 메뉴 항목을 그리지 않는다.
  - **변경점**: 기존 타겟은 예전 legacy 기준 `role=="1"`이면 상품 1개였다. 현행 DGKR은 이 하드코딩이 없고 `goods_api` 설정으로 바뀌었으므로 그에 맞췄다. 1등급도 `goods_api`=N 설정이 없으면 전체 메뉴가 보인다.
- sidebar(`widgets/sidebar`)
  - 상품 영역에서 `goods_api`가 숨김이면 `GOODS_LIMITED_SIDE_NAV`(현행 DGKR 축소판)와 로고 링크 `#`. 판정 전에는 상품 영역 메뉴를 그리지 않는다.
  - 축소판 중 `/goods/title_image_chk`, `/goods/goods_voucher_list`, `/goods/randombox/randombox_list`는 타겟 라우트가 아직 없다(현행 DGKR에만 있는 화면).

## 후속 단위 (이번 범위 밖)

- legacy `$menu_readonly`를 쓰는 나머지 화면(약 80개, 상품 외 영역 포함)에 `useMenuReadonly()` 적용.
- ~~버튼 권한 코드 3종 적용~~ → [#272](button-auth.md)에서 처리(`promotion_add_repay`는 화면 미이관).
- 메뉴 접근권한 설정 화면(`site/admin_auth.php`).

## Parity 체크리스트 (✅ 개발자 승인 완료)

- [x] 판정 규칙 1~5 (99 W, 최장 접두, 설정 없음 W, 실패 W, N만 숨김)
- [x] 상단메뉴 노출·goods_api 분기(사이드바 레이아웃/topnav 차이)
- [x] 상품 사이드바 축소판·로고 링크
- [x] 조회 전용 판정(1등급 병행)
- 기계 검증: tsc 0 / lint 0 / build 성공.

## 남은 결정 / 대기

- 버튼 권한 코드 3종(`member_withdraw`, `member_cert_reset`, `add_repay_approve`)이 `/me` `menus`에 포함되는지 백엔드 확인 — 이번 답변에서는 언급 없음
