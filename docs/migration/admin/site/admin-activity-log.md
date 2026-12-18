# 관리자 활동 로그 (#269)

> 영역: 사이트 > 권한 관리 > 관리자 활동 로그. 최고관리자(99) 전용. 조회 전용.

## 원본

- 파일: `pc/_Admin_/site/admin_activity_log.php`(234줄) — DGKR 라이브(변형 파일 없음)
- 도메인: `src/classes/AdminActivityLog.php` `describe`(행동 요약), 화면 내 `resolve_menu_name`(url → `tbl_admin_menu` 최장 접두 메뉴명), `page_url`

## 화면·플로우

- 진입: `admin_activity_log.php?sdate&edate&admin_id&method&mode&keyword&show_self&page` → `/site/admin_activity_log?…`(같은 쿼리 이름). 99 아니면 `msg("접근 권한이 없습니다.","/_Admin_/main.php")`.
- breadcrumb: 홈 / 사이트 / 관리자 활동 로그. 제목 `관리자 활동 로그 <small class="text-muted">관리자 전수 행동 기록</small>`.
- `row > col-12 > card > card-body`:
  - 검색 폼(GET, action 없음 = 현재 URL) `row g-2 align-items-end mb-3`, 각 `col-auto`, 라벨 `form-label mb-1 font-12`:
    - 기간: `input-group input-group-sm` date `sdate` ~ date `edate`
    - 관리자: `form-select-sm` `admin_id` — "전체" + 로그에 기록된 관리자(`admin_id` 오름차순), 라벨 `아이디 (이름)`(이름 없으면 아이디만)
    - Method: "전체" / GET / POST
    - mode: text, placeholder `예: order_reject`
    - 검색어(url·params·ip): text, placeholder `키워드`
    - 체크박스 `show_self=1` "로그 열람기록 포함"(`form-check mt-1`)
    - [검색] `btn-sm btn-primary shadow-none` / [초기화] `btn-sm btn-light shadow-none` → 쿼리 없는 URL
  - 요약 `d-flex justify-content-between align-items-center mb-2`: `총 <b class="text-primary">{총건수 천단위}</b>건 <span class="text-muted font-12">({page}/{total_pages} 페이지)</span>`
  - 표 `table table-bordered table-sm table-hover align-middle mb-0 font-12`, thead `table-light`: 일시(140, center) / 관리자(130, center) / IP(110, center) / Method(56, center) / 메뉴(110, center) / 행동(240) / URL / params
    - 일시 `text-center text-nowrap`: reg_date 원문
    - 관리자 `text-center`: 아이디 + (이름 있으면 `<br><small class="text-muted">이름</small>`) + (등급 있으면 ` <span class="badge bg-dark fw-normal">Lv{등급}</span>`)
    - IP `text-center text-nowrap`
    - Method `text-center`: `badge {GET bg-secondary / POST bg-primary / PUT bg-info / DELETE bg-danger / 그 외 bg-secondary} fw-normal`
    - 메뉴 `text-center`: 메뉴명, 없으면 `<span class="text-muted">-</span>`
    - 행동: `describe()` 결과
    - URL `text-break`
    - params `text-break`: `<span title="{params 전체}">{mb_strimwidth(params, 0, 120, '…')}</span>`
    - 0건: `td colspan=8 text-center text-muted py-3` "기록이 없습니다."
  - 페이지네이션(총 페이지 > 1일 때만) `nav.mt-3 > ul.pagination.pagination-sm.justify-content-center.mb-0`: « (1) / ‹ (page-1) / 블록 10개 / › (page+1) / » (마지막). 첫 페이지면 «‹ `disabled`, 마지막이면 ›» `disabled`, 현재 `active`. 링크는 비어 있지 않은 필터(sdate, edate, admin_id, method, mode, keyword, show_self 순) + page.
  - 하단 안내 `p.font-12.text-muted.mt-2.mb-0`: `※ 관리자 모든 요청(조회 포함)이 기록됩니다. params 는 민감필드 마스킹·길이제한된 스냅샷입니다. 메뉴명은 현재 메뉴 설정 기준으로 표시됩니다.`
- 페이지: `(int)` 변환, 1 미만이면 1, 총 페이지 초과면 마지막 페이지로 보정. 50건/페이지. `total_pages = max(1, ceil(총건수/50))`.

## 데이터 (legacy)

- `tbl_admin_activity_log`(구 DB): idx, reg_date, admin_id, admin_name, admin_level, ip, method, mode, title, url, params
- 필터: sdate → `reg_date >= sdate 00:00:00`, edate → `<= edate 23:59:59`, admin_id/method/mode 일치, keyword → url·params·ip 부분일치, show_self≠1 → `url not like %admin_activity_log.php%`. 정렬 idx desc.
- 관리자 후보: `select admin_id, min(admin_name) … group by admin_id order by admin_id`

## API 계약 (swagger — 구현 완료된 백엔드)

- `GET /api/admin/activity-logs?page&size&startDate&endDate&adminId&method&mode&keyword&includeSelf` → `PageResponse{totalPage, currentPage, totalCount, currentCount, content[], hasNext, hasPrevious}`, 항목 {id, regDate, adminId, adminName, adminLevel, ip, method, menuName, actionSummary, url, params}. idx desc, 기본 size 50(최대 100).
- `GET /api/admin/activity-logs/admins` → [{adminId, adminName}] (distinct admin_id, MIN(admin_name))
- 프론트 매핑: sdate→startDate, edate→endDate, admin_id→adminId, show_self=1→includeSelf=true, size=50 고정, page는 legacy 값 그대로(1부터).
- **백엔드 확인 필요**
  - `page`가 1부터인지, 총 페이지를 넘는 page를 마지막 페이지로 보정하는지(legacy 동작). 프론트는 응답의 `currentPage`·`totalPage`로 표시한다.
  - `actionSummary`가 legacy `describe()`와 같은지(제목/`페이지` · 동사 · (대상)), `menuName`이 `tbl_admin_menu` 최장 접두 규칙과 같은지
  - `includeSelf=false`일 때 제외 기준 — legacy는 `admin_activity_log.php` URL. 새 구조에서 열람 기록이 어떤 URL로 쌓이는지(새 프론트의 API 요청이 기록되는지 포함)
  - `regDate` 형식(오프셋 없는 로컬 시각)

## 타겟 매핑

- 라우트: `routes/site/admin_activity_log.tsx` (`SuperAdminGuard deny="main"`, legacy 쿼리 이름 그대로)
- 스크린: `screens/admin-activity-log` (전용 페이지네이션 포함)
- 엔티티: `entities/admin-activity-log` (list, admins)
- 공용: `shared/lib/mb-strimwidth`(PHP `mb_strimwidth` 재현), `shared/lib/datetime` `toMysqlDateTime`
- 검색·초기화·페이지 이동: 네이티브 GET 폼과 일반 링크(legacy와 같은 전체 이동).
- mock: 없음 (실서버 API).

## Parity 체크리스트 (✅ 개발자 승인 완료)

- [x] 진입 가드
- [x] 제목·검색 폼(필드·라벨·선택 유지)·초기화
- [x] 요약(총건수·페이지)
- [x] 표 열·관리자 셀·Method 배지·메뉴 `-`·params 자르기와 title
- [x] 0건 문구
- [x] 페이지네이션(노출 조건·블록·disabled/active·필터 유지 링크)
- [x] 하단 안내문
- 기계 검증: tsc 0 / lint 0 / build 성공. `mbStrimwidth` 수동 확인: ASCII 130자 → 118자+…(폭 120), 한글 70자 → 59자+…(폭 120), 120폭 이하는 그대로.
- params 자르기는 PHP 8.2 이하 폭 표 기준 — **운영 PHP 버전 확인 필요**(8.3 이상이면 East Asian Width 기준이라 `…` 폭이 1).
