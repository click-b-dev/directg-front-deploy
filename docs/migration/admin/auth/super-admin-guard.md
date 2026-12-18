# 최고관리자(99) 권한 체크 공통 기능 (#264)

> 영역: 관리자 인증·권한 공통. legacy의 `$_SESSION['admin']['admin_level']=="99"` 판정을 타겟의 공통 판정 함수·페이지 가드·사이드바 노출 조건으로 이식한다.
> 이 단위는 **공통 기능만** 다룬다. 99 전용 화면 각각(관리자 계정 관리 등)은 별도 단위에서 이 가드를 사용해 이관한다.

## 원본

- legacy 저장소: `DGKR` (`pc/_Admin_/`). 판별 근거: 99 전용 메뉴·화면이 `26-11-20` ~ `26-11-30` 이종석 작업분으로 추가된 라이브 코드.
- 판정 기준: `$_SESSION['admin']['admin_level']` 문자열 `"99"` 비교 (`src/classes/AdminMember.php:154` — 실제 분기 등급은 1과 99뿐).
- 메시지 헬퍼: `lib/lib_func.php` `msg($msg, $code)` — `alert($msg)` 후 `$code`가 정수면 `history.go($code)`, 문자열이면 `go($code)` = `location.replace($code)`.
- 참조: [session-guard-logout](session-guard-logout.md), [sidebar](../layout/sidebar.md).

## 화면·플로우

### 1. 판정

- 최고관리자 = `admin_level == "99"`. 타겟 세션은 서버 role `SUPER_ADMIN`을 `toSessionRole`로 `"99"`로 변환해 저장(기존, `entities/admin-auth`).

### 2. 페이지 진입 가드 (legacy 2가지 패턴)

`lib.php`(로그인 가드) 이후, 본문 출력 전에 판정하고 `exit` — 화면 본문은 출력되지 않는다.

| 패턴   | 메시지                             | 이동                                    | legacy 사용처                                                                                                                                                                                 |
| ------ | ---------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main` | `접근 권한이 없습니다.`            | `location.replace('/_Admin_/main.php')` | `site/admin_list`·`admin_form`·`admin_level_list`·`admin_auth`·`admin_activity_log`·`api_mode`·`dg_operation_service`, `member/member_leave_list`(직접 `alert`+`location.replace`, 동작 동일) |
| `back` | `최고관리자만 사용할 수 있습니다.` | `history.go(-1)`                        | `order/asset_change`·`asset_change_view`·`vaultn_resend`                                                                                                                                      |

- 비로그인은 `lib.php`가 먼저 로그인 화면으로 보낸다 → 99 판정보다 로그인 가드가 우선.

### 3. 사이드바 노출 (99일 때만 렌더)

| 사이드바                 | 위치                                                                                                             | 항목                                                                                                                                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sidebar_site.php:49-80` | `사이트 관리` 그룹 뒤, 신규 그룹 `권한 관리` (`uil uil-users-alt font-22`, `#sidebarAdminAuth`, `collapse show`) | 관리자 계정 관리(`site/admin_list`) / 권한 등급 관리(`site/admin_level_list`) / 메뉴 접근권한(`site/admin_auth`) / 관리자 활동 로그(`site/admin_activity_log`) / API / DB 모드(`site/api_mode`) |
| `sidebar_member.php:42`  | `회원 관리` 그룹, 간편로그인 연동현황 다음                                                                       | 탈퇴회원 목록(`member/member_leave_list`)                                                                                                                                                       |
| `sidebar_order.php:102`  | `주문 관리 v2` 그룹, 과거주문 리스트 다음                                                                        | Asset 키 재발송·교체(`order/asset_change_view`) / VaultN 키 재발송(`order/vaultn_resend`)                                                                                                       |

### 4. 이미 이관된 화면 중 현재 legacy에서 99 가드가 붙은 곳

- `site/dg_operation_service.php` (#15, ✅) — 현재 legacy는 진입 시 `main` 패턴 가드. 타겟 라우트에 가드만 적용한다(본문 변경은 아래 "범위 밖" 참조).
- `code/publisher_list.php`의 공급처 등록 버튼 — 이미 `useSuperAdmin`으로 이관됨(#66). 변경 없음.

## 데이터 (legacy)

- 세션 값만 사용. SQL 없음.

## API 계약 (백엔드 전달)

- **신규 엔드포인트 없음.** 판정은 로그인 응답 `role`(`SUPER_ADMIN`)을 사용한다.
- **백엔드 책임 (서버측 강제)**: legacy는 화면뿐 아니라 처리 파일에서도 99를 재검증한다. 아래 처리에 대응하는 API는 서버에서 `role == SUPER_ADMIN`이 아니면 거부해야 한다 (프론트 가드는 서버 차단을 대체하지 않는다).
  - `site/admin_ps.php`, `admin_level_ps.php`, `admin_auth_ps.php`, `dg_operation_service_ps.php` — 거부 시 `접근 권한이 없습니다.`
  - `order/asset_change_ps.php`, `vaultn_resend_ps.php` — 거부 시 `최고관리자만 사용할 수 있습니다.`
  - `member/member_proc.php` 일괄 완전탈퇴 / `leave_restore` / `leave_delete`
  - `goods/goods_option_ps.php` 옵션상품 하드 삭제 — `삭제 권한이 없습니다. (최고관리자 전용)`
  - `code/publisher_ps.php` register — `권한이 없습니다.`
  - 마지막 최고관리자 강등/중지 차단(`admin_ps.php:74,104`, `AdminMember.php:331`)
  - 각 처리의 정확한 요청/응답 계약은 해당 화면 단위 이관 시 확정한다.

## 타겟 매핑

- `shared/lib/super-admin.ts` — `SUPER_ADMIN_LEVEL = "99"`, `isSuperAdmin(role)`. `use-super-admin.ts`가 이를 사용(동작 동일).
- `features/super-admin-guard` — `SuperAdminGuard` (`deny: "main" | "back"`).
  - hydration 전: 판정할 수 없으므로 본문을 렌더하지 않는다(`null`). legacy는 판정 전 아무것도 출력하지 않음. (2026-12-16 수정 — 처음엔 children을 그려 거부 전에 본문이 잠깐 보이고 본문 API 요청이 나갔음)
  - 비로그인: 판정하지 않음(로그인 가드는 `RouteGuard`가 담당, legacy 순서 동일).
  - 99가 아니면 본문을 렌더하지 않고(`null`) `alert(메시지)` 후 `main` → `location.replace("/main")`, `back` → `history.go(-1)`.
  - StrictMode 이중 effect에서 alert가 두 번 뜨지 않도록 1회 보장.
- `widgets/sidebar` — 항목·그룹에 `superAdminOnly` 플래그, 렌더 시 `useSuperAdmin`으로 필터.
- `routes/site/dg_operation_service.tsx` — `SuperAdminGuard deny="main"`로 감싼다.
- mock: 없음 (로그인은 실서버).

## 의도된 차이 (SPA 구조상)

- legacy는 `msg()`가 레이아웃 출력 전에 `exit`하므로 거부 시 빈 페이지 위에 alert가 뜬다. 타겟은 LayoutShell(topbar/sidebar)이 이미 렌더된 상태에서 본문만 비운 채 alert → 이동. 최종 이동 결과는 동일.

## 범위 밖 (별도 단위)

- 메뉴 접근권한(`inc/menu_auth.php`, `AdminMenu` — R/W/N 판정과 99 bypass): 권한관리 화면 이관과 함께 별도 단위.
- 99 전용 화면 본체: `site/admin_list`·`admin_form`·`admin_level_list`·`admin_auth`·`admin_activity_log`·`api_mode`, `member/member_leave_list`, `order/asset_change(_view)`·`vaultn_resend`.
- `dg_operation_service` 본문: 현재 legacy는 DB(`tbl_admin_service*`) 기반 관리 화면으로 바뀌었으나 #15는 정적 빈 테이블 시점 기준 — 재이관 필요.
- 화면 내 99 조건 요소: `main.php` 운영서비스 보기 전환(`$op_view_auth`), `inc/mode_bar.php` 배지 줄, `goods_option_list` 하드 삭제 버튼, `member_list` 탈퇴·`member_view` 본인인증 초기화·`promotion_add_repay` 승인(menu_auth 의존).
- `sidebar_member.php`의 `admin_level >= "90"` 마케팅 회원목록 다운로드: 99가 아닌 등급 조건이며 서버 role에 대응값 미확정.
- 사이드바의 99 외 drift(현재 legacy: 간편로그인 연동현황 단일 링크, `기획배너 관리` 링크 활성화 등)는 이 단위에서 손대지 않는다.

## Parity 체크리스트 (개발자 승인 완료 — ✅ 검증완료)

- [x] 99 판정 (`"99"` 문자열 비교, SUPER_ADMIN 매핑)
- [x] 가드 `main`: 메시지/`location.replace` 대상
- [x] 가드 `back`: 메시지/`history.go(-1)`
- [x] 비로그인 시 로그인 가드 우선
- [x] 사이드바 99 항목: 위치·라벨·링크·아이콘·그룹 id, 비-99에게 미노출
- [x] `dg_operation_service` 진입 가드
- 기계 검증: tsc 0 / lint 0 / build 성공.
