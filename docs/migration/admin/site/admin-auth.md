# 메뉴 접근권한 설정 (#271)

## 원본

- 파일: `pc/_Admin_/site/admin_auth.php`, `site/admin_auth_ps.php` (변형 파일 없음)
- 도메인: `src/classes/AdminMenu.php` (`getMenuList`, `getAuthMap`, `authTypeList`, `saveAuth`, `clearAuth`), `AdminMember::adminLevelList()`
- 관련: [메뉴 접근권한 판정(#265)](../auth/menu-auth.md) — 여기서 저장한 값을 판정이 읽는다.

## 화면·플로우

### 진입

- 99가 아니면 `msg("접근 권한이 없습니다.","/_Admin_/main.php")` → 타겟 `SuperAdminGuard deny="main"`.
- 제목 `메뉴 접근권한`, breadcrumb `홈 / 권한 관리 / 메뉴 접근권한`.

### 안내 (`alert alert-warning`) — 원문 그대로

- 제목 `설정 전 확인`, 배지 범례 `사용`(bg-success) 제한 없음 / `조회만`(bg-warning text-dark) 메뉴는 보이되 등록·수정·삭제 버튼을 숨김 / `숨김`(bg-secondary) 상단메뉴에서 안 보임 (배지 사이 `&nbsp;`)
- 안내 4줄 + 빨간 1줄(1등급 하드코딩 병행)

### 등급 카드 (등급마다 1장, `adminLevelList()` 순서 = sort asc, level asc, 99 제외)

- 헤더: `{등급명} <span class="text-muted">({등급값})</span>` + 설정 있음 `badge bg-primary "설정 있음 — 체크 해제된 메뉴는 숨겨집니다"` / 없음 `badge bg-secondary "설정 없음 — 현재 전체 허용"`
- 본문: 메뉴마다 `col-6 col-md-4 col-lg-3 > border rounded p-2` 칸에 메뉴명(굵게)과 select(`사용 W` / `조회만 R` / `숨김 N`). 선택값 = 설정이 있고 그 메뉴 값이 있으면 그 값, 아니면 W.
- 하단 왼쪽: `전체 사용` / `전체 조회만` / `전체 숨김` (`btn-outline-secondary`) — 그 카드 select를 모두 해당 값으로(저장은 안 함).
- 하단 오른쪽: 설정이 있을 때만 `설정 초기화`(`btn-outline-danger`), 그리고 `저장`(`btn-primary`, submit).

### 저장 (카드별 form POST → admin_auth_ps.php mode=save)

1. 카드의 select가 모두 N이면 confirm `모든 메뉴가 숨김입니다.\n이 등급의 관리자는 상단메뉴가 비어 보입니다.\n계속하시겠습니까?` — 취소면 중단.
2. 서버
   - 99가 아니면 `접근 권한이 없습니다.` 텍스트 출력(화면에서는 도달 불가).
   - 등급이 99 → `msg("최고 관리자는 항상 전체 메뉴를 사용합니다.",-1)` (alert 후 뒤로).
   - 정의되지 않은 등급 → `msg("잘못된 권한 등급입니다.",-1)`.
   - `saveAuth`: 메뉴 마스터 전체를 UPSERT. 넘어오지 않았거나 정의되지 않은 값은 W.
   - 성공 → `msg("저장되었습니다.","admin_auth.php")` (alert 후 페이지 새로 열기).

### 설정 초기화 (ajax mode=clear)

1. confirm `[{등급명}] 등급의 권한 설정을 모두 삭제합니다.\n삭제하면 이 등급은 다시 전체 메뉴를 사용할 수 있게 됩니다.\n계속하시겠습니까?`
2. 성공 응답(빈 텍스트)이면 alert 없이 `location.reload()`. 응답 텍스트가 있으면 그 텍스트를 alert 후 reload.
   - 등급 검증 실패는 `msg()`가 HTML(`<meta …><script>alert('…')</script><script>history.go(-1)</script>`)을 출력하므로, ajax에서는 **그 HTML 원문이 alert**된 뒤 reload된다(경합 상황에서만 발생).
3. HTTP 실패 → `처리 중 오류가 발생했습니다.` (reload 없음).

## 데이터 (legacy)

- 메뉴 목록: `select menu_code, min(menu_name) from tbl_admin_menu where menu_depth='1' group by menu_code order by min(idx)`
- 등급별 설정: `tbl_admin_menu_auth where admin_level=?` → `{menu_code: auth_type}`
- 저장: `insert … on duplicate key update auth_type` (메뉴마다), 초기화: `delete … where admin_level=?`

## API 계약 (실서버 swagger 확인, 2026-12-16)

- `GET /api/admin/menu-auths` (SUPER_ADMIN) → `{ menus: [{menuCode, menuName}], levels: [{adminLevel, levelName, hasSetting, auths: [{menuCode, authType}]}] }` — 99 제외, 설정 행이 없으면 W.
- `PUT /api/admin/menu-auths/{adminLevel}` body `{ auths: { [menuCode]: "N"|"R"|"W" } }` → `AppResponseVoid`. 누락·허용 외 값은 W. 99면 `ADMIN_LEVEL_RESERVED`. 없는 등급 404 `NOT_FOUND`.
- `DELETE /api/admin/menu-auths/{adminLevel}` → `AppResponseVoid`. 99면 `ADMIN_LEVEL_RESERVED`, 없는 등급 404.

에러 문구 매핑:

| API        | code                   | 문구                                            |
| ---------- | ---------------------- | ----------------------------------------------- |
| PUT        | `ADMIN_LEVEL_RESERVED` | 최고 관리자는 항상 전체 메뉴를 사용합니다.      |
| PUT        | `NOT_FOUND`            | 잘못된 권한 등급입니다.                         |
| PUT/DELETE | `FORBIDDEN`            | 접근 권한이 없습니다.                           |
| DELETE     | `ADMIN_LEVEL_RESERVED` | legacy `msg()` HTML 원문(최고 관리자 문구)      |
| DELETE     | `NOT_FOUND`            | legacy `msg()` HTML 원문(잘못된 권한 등급 문구) |

### 확인 필요 (백엔드)

1. `levels` 순서가 legacy `adminLevelList()`(sort asc, level asc)와 같은지, 등급이 하나도 없을 때 기본 3등급(1·10, 99 제외) 대체를 하는지.
2. `menus` 순서가 `min(idx)` 순인지, 메뉴 마스터에 12개 코드가 들어 있는지(#265 매핑 표와 같은 코드).
3. `ADMIN_LEVEL_RESERVED`의 HTTP status.

## 타겟 매핑

- 라우트: `/site/admin_auth`, `SuperAdminGuard deny="main"`
- entities: `entities/menu-auth` (fetcher, `useMenuAuthList`, `useSaveMenuAuth`, `useClearMenuAuth`, 문구 매핑)
- screen: `screens/admin-auth` — 카드는 `dataUpdatedAt`을 key로 써서 재조회 후 select를 서버 값으로 되돌린다.
- mock: 없음(실서버 API 존재, MSW bypass).

### 차이·대응

- 저장 성공: legacy는 alert 후 `admin_auth.php`로 새로 연다 → 타겟은 alert 후 재조회 + 맨 위로 스크롤.
- 저장 실패(`msg(…,-1)`): legacy는 alert 후 뒤로(이전 화면 = 저장 전 이 화면) → 타겟은 alert 후 그대로 머문다(재조회 없음).
- HTTP 실패(envelope 없음): legacy 저장은 PDO 오류 페이지 → 타겟은 `처리 중 오류가 발생했습니다.`.

## Parity 체크리스트 (✅ 개발자 승인 완료)

- [x] 진입 가드·제목·breadcrumb·안내문
- [x] 등급 카드(순서·헤더 배지·메뉴 칸·선택값·버튼 노출 조건)
- [x] 전체 사용/조회만/숨김
- [x] 저장(전부 숨김 confirm·성공·실패 문구)
- [x] 설정 초기화(confirm·성공 reload·오류)
- 기계 검증: tsc 0 / lint 0 / build 성공. 실서버 호출은 브라우저 확인 대상.
