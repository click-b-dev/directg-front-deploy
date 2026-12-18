# 권한 등급 관리 (#266)

> 영역: 사이트 > 권한 관리 > 권한 등급 관리. 최고관리자(99) 전용.

## 원본

- 파일: `pc/_Admin_/site/admin_level_list.php`(206줄) + `admin_level_ps.php`(88줄) — DGKR 라이브(변형 파일 없음)
- 도메인: `src/classes/AdminMember.php` `getAdminLevelRows`/`isAdminLevelExists`/`countAdminsByLevel`/`insertAdminLevel`/`updateAdminLevel`/`deleteAdminLevel`, `AdminMenu::clearAuth`
- 참조: [super-admin-guard](../auth/super-admin-guard.md), [menu-auth](../auth/menu-auth.md)

## 화면·플로우

- 진입: `/_Admin_/site/admin_level_list.php` → `/site/admin_level_list`. sidebar_site(권한 관리 그룹), `$topmenu['site']`, `$page_title="권한 등급 관리"`.
- 권한: 99가 아니면 `msg("접근 권한이 없습니다.","/_Admin_/main.php")` → `SuperAdminGuard deny="main"`.
- breadcrumb: 홈 / 권한 관리 / 권한 등급 관리.
- 안내 박스 `alert alert-warning`: 제목 "안내" + 4줄(메뉴 접근권한 자동 반영 / 등급값 변경 불가 / 99 삭제 불가 / 사용 중 등급 삭제 불가). 굵게 표시 위치 그대로.
- 카드 1 "등급 추가" (`card-header bg-secondary text-white`): `form.row.g-2.align-items-end`
  - 등급값(숫자): `number`, `min=2 max=98`, placeholder "예: 20", required (col-md-2)
  - 등급명: `text`, maxlength 50, placeholder "예: CS 전용", required (col-md-4)
  - 정렬: `number`, 기본값 50, required (col-md-2)
  - [등급 추가] `btn btn-primary w-100` (col-md-2)
  - 브라우저 기본 검증(required/min/max)이 먼저 동작한다.
- 카드 2 목록: `table table-bordered table-hover mb-0`, thead `table-light`, `tr.text-center`
  - 열: 등급값(120px) / 등급명 / 정렬(120px) / 사용 계정(120px) / 관리(180px)
  - 0건: `<td colspan=5 class="text-center py-4">등록된 등급이 없습니다.</td>`
  - 등급값: `td.fw-bold` + 99면 `badge bg-danger` "최고관리자"
  - 등급명: `td.text-start` 안 `form-control form-control-sm` 입력(maxlength 50), 정렬: `form-control-sm` number 입력
  - 사용 계정: >0이면 `badge bg-info` "N 명", 0이면 `span.text-muted` "0"
  - 관리: [저장] `btn-sm btn-outline-primary` 항상, [삭제] `btn-sm btn-outline-danger`는 **99가 아니고 사용 계정 0일 때만**
- 정렬: `sort asc, level asc`.

### 동작

| 동작                 | 클라이언트                                                                                                | 서버 결과                                                                                                                                                                                                                 | 후처리                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 등급 추가(form POST) | 브라우저 required/min/max                                                                                 | 범위 밖(1~98 아님/99) → `등급값은 1~98 사이의 숫자여야 합니다. (99는 최고관리자 예약)` / 이름 공백 → `등급명을 입력하세요.` / 중복 → `이미 존재하는 등급값입니다.` (모두 alert + history.go(-1))                          | 성공: alert `등급이 추가되었습니다.` + 목록 재진입(폼 초기화)             |
| 저장(ajax)           | trim 공백이면 alert `등급명을 입력하세요.` 후 중단                                                        | 미존재 → `존재하지 않는 등급입니다.` / 이름 공백 → `등급명을 입력하세요.` / 성공 → 빈 문자열                                                                                                                              | 응답이 비면 `저장되었습니다.`, 있으면 그 문구 alert → `location.reload()` |
| 삭제(ajax)           | confirm `[이름(등급)] 등급을 삭제하시겠습니까?\n메뉴 접근권한에 저장된 이 등급의 설정도 함께 정리됩니다.` | 99 → `최고관리자(99) 등급은 삭제할 수 없습니다.` / 미존재 → `존재하지 않는 등급입니다.` / 사용 중 → `이 등급을 쓰는 관리자가 N명 있어 삭제할 수 없습니다. 먼저 해당 계정의 등급을 변경하세요.` / 성공 → `삭제되었습니다.` | 응답 문구가 있으면 alert → `location.reload()` (오류여도 reload)          |
| ajax HTTP 실패       | —                                                                                                         | —                                                                                                                                                                                                                         | alert `처리 중 오류가 발생했습니다.` (reload 없음)                        |

- 저장 시 정렬은 `(int)` 변환 — 빈 값은 0으로 저장된다.
- reload로 다른 행의 저장 안 한 입력은 사라진다(서버 값으로 복귀).

## 데이터 (legacy)

- `tbl_admin_level`(구 DB directgames): level, level_name, sort, reg_date, update_date
- 목록: `select ... order by sort asc, level asc` + 등급별 `count(*) from tbl_admin where admin_level=:level`
- 삭제 시 `tbl_admin_menu_auth`에서 해당 등급 행도 삭제(`clearAuth`)

## API 계약 (swagger — 구현 완료된 백엔드)

- `GET /api/admin/admin-levels` → `AdminLevelListItem[]` {level, levelName, sort, adminCount, regDate, updateDate, deletable}. sort·level 오름차순.
- `POST /api/admin/admin-levels` {level, levelName, sort} → 400 `BAD_REQUEST`, 중복 `ADMIN_LEVEL_DUPLICATED`
- `PUT /api/admin/admin-levels/{level}` {levelName, sort} → 400, 404 `NOT_FOUND`
- `DELETE /api/admin/admin-levels/{level}` → 99 불가, 사용 중 `ADMIN_LEVEL_IN_USE`, 404. 메뉴 권한 함께 삭제
- 모두 SUPER_ADMIN 필요(401/403)
- 에러 code → legacy 문구 매핑(프론트):
  - POST `BAD_REQUEST` → 등급값 범위 문구(이름 공백은 프론트에서 먼저 걸러 서버까지 가지 않음 — 아래 참고), `ADMIN_LEVEL_DUPLICATED` → `이미 존재하는 등급값입니다.`
  - PUT `NOT_FOUND` → `존재하지 않는 등급입니다.`, `BAD_REQUEST` → `등급명을 입력하세요.`
  - DELETE `NOT_FOUND` → `존재하지 않는 등급입니다.`, `ADMIN_LEVEL_IN_USE` → `이 등급을 쓰는 관리자가 {adminCount}명 ...` (N은 목록의 adminCount), 99 거부 code → `최고관리자(99) 등급은 삭제할 수 없습니다.`
  - `FORBIDDEN` → `접근 권한이 없습니다.` (legacy \_ps의 99 거부 문구)
  - 그 외(네트워크/5xx) → `처리 중 오류가 발생했습니다.`
- **백엔드 확인 필요**: DELETE 99 거부 시 code(swagger 미기재, `ADMIN_LEVEL_RESERVED`로 추정 — menu-auths에 같은 이름 존재), `ADMIN_LEVEL_IN_USE`의 HTTP status, POST 등급명 공백(trim) 시 400 여부.

## 타겟 매핑

- 라우트: `routes/site/admin_level_list.tsx` (`SuperAdminGuard deny="main"`)
- 스크린: `screens/admin-level-list`
- 엔티티: `entities/admin-level` (fetcher: `unwrapEnvelope` + `lib/error-messages`, queries: list/create/update/delete, 성공 시 목록 invalidate = reload)
- mock: 없음 (실서버 API 존재 — asset 단위와 동일 방침)

## 의도된 차이 (SPA 구조상)

- 등급 추가 실패: legacy는 alert 후 `history.go(-1)`로 입력값이 남은 폼으로 돌아간다. 타겟은 alert 후 그대로 머문다(입력값 유지) — 결과 동일.
- 등급 추가 성공·저장·삭제 후: legacy는 페이지 재로딩. 타겟은 목록 재조회 + 행 입력값을 서버 값으로 초기화(추가 폼도 초기화) — 결과 동일.

## Parity 체크리스트 (개발자 승인 완료 — ✅ 검증완료)

- [x] 진입 가드(99 외 → 접근 권한 문구 + /main)
- [x] breadcrumb/안내 박스/카드·폼 마크업과 클래스
- [x] 추가 폼 브라우저 검증·서버 오류 문구·성공 후 초기화
- [x] 목록 열/배지/0건/정렬
- [x] 삭제 버튼 노출 조건(99 아님 && 사용 0)
- [x] 저장 클라이언트 검증·성공 문구·재조회
- [x] 삭제 confirm 문구·오류 문구·재조회
- 기계 검증: tsc 0 / lint 0 / build 성공. 실서버 호출은 SUPER_ADMIN 토큰 필요 — 브라우저 확인은 개발자 대조 시 수행.
