# 버튼 권한 코드 3종 (#272)

## 원본

- 판정: `inc/menu_auth.php`의 `$menu_auth`(등급별 `{menu_code: auth_type}`)와 `$menu_readonly` — [#265](menu-auth.md)
- 사용처(현행 DGKR)

| 코드                | 화면                                    | 버튼                  | legacy 조건                                                                              |
| ------------------- | --------------------------------------- | --------------------- | ---------------------------------------------------------------------------------------- |
| `member_withdraw`   | `member/member_list.php:430`            | 목록 행의 `탈퇴`      | `!$menu_readonly && (99 \|\| !isset($menu_auth['member_withdraw']) \|\| =="W")`          |
| `member_cert_reset` | `member/member_view.php:210`            | `인증 초기화`         | `is_auth=="Y" && !$menu_readonly && (99 \|\| !isset(…['member_cert_reset']) \|\| =="W")` |
| `add_repay_approve` | `promotion/promotion_add_repay.php:129` | 승인 (`$can_approve`) | `99 \|\| !isset(…['add_repay_approve']) \|\| =="W"` — `$menu_readonly` 조건 없음         |

- 이 3개 코드는 상단메뉴(`tbl_admin_menu` depth 1)가 아니라 버튼용 설정 코드다. 버튼이 숨겨질 뿐 처리(\_ps)는 막지 않는다.

## 타겟 구현

- `useMenuAuth()`(`entities/admin-me`)의 `readonly`, `canUse(code)` 사용.
  - `canUse(code)` = 99이거나, `/me` `menus`에 그 코드가 없거나, 값이 W.
  - `readonly`는 #265 결정대로 1등급 하드코딩 병행 포함. 판정 전에는 true(버튼 숨김).
- `screens/member-list`: `canLeave = !readonly && canUse("member_withdraw")` — false면 빈 칸.
- `screens/member-view`: `is_auth=="Y" && !readonly && canUse("member_cert_reset")`.
- `add_repay_approve`: **타겟에 `promotion/promotion_add_repay` 화면이 아직 없다.** 그 화면을 이관할 때 `canUse("add_repay_approve")`만으로 승인 버튼을 판정한다(`readonly` 조건 없음 — legacy 그대로).

## 확인 필요 (백엔드)

- `/api/admin/me`의 `menus`에 이 3개 코드의 설정이 내려오는지. 내려오지 않으면 항상 W(버튼 노출)로 판정된다.
- 3개 코드를 설정하는 화면이 legacy에 없다(`admin_auth.php`는 depth 1 메뉴만 보여 준다). 운영에서 어떻게 넣는지(DB 직접) 확인.

## Parity 체크리스트 (셀프 검증 🟢 — 개발자 승인 대기)

- [x] 탈퇴 버튼 조건
- [x] 인증 초기화 버튼 조건
- [x] 승인 버튼 조건 기록(화면 미이관)
- 기계 검증: tsc 0 / lint 0 / build 성공.
