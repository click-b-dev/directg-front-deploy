# 관리자 계정 목록 (#267)

> 영역: 사이트 > 권한 관리 > 관리자 계정 관리. 최고관리자(99) 전용. 등록/수정 폼(`admin_form.php`)은 #268.

## 원본

- 파일: `pc/_Admin_/site/admin_list.php`(191줄) + `admin_ps.php` mode=status — DGKR 라이브(변형 파일 없음)
- 도메인: `src/classes/AdminMember.php` `getAdminList`/`getAdmin`/`updateAdminStatus`/`getActiveMasterCount`/`adminLevelList`/`adminLevelName`
- 참조: [super-admin-guard](../auth/super-admin-guard.md), [admin-level-list](admin-level-list.md)

## 화면·플로우

- 진입: `/_Admin_/site/admin_list.php?search_keyword=` → `/site/admin_list?search_keyword=`. 99가 아니면 `msg("접근 권한이 없습니다.","/_Admin_/main.php")` → `SuperAdminGuard deny="main"`.
- breadcrumb: 홈 / **사이트** / 관리자 계정 관리 (등급 관리 화면의 "권한 관리"와 다름 — 그대로).
- `card > card-body`:
  - 상단 `row mb-3`: 좌 `col-md-6` GET 검색 폼(`d-flex`, `search_keyword` 입력 `form-control me-2` placeholder "아이디 또는 이름", [검색] `btn btn-secondary text-nowrap`) / 우 `col-md-6 text-end` [관리자 등록] `btn btn-primary` → `admin_form.php`
  - 표 `table table-bordered table-hover mb-0`, thead `table-light`, `tr.text-center`: 번호 / 아이디 / 이름 / 연락처 / 권한 / 상태 / 최종 로그인 / 관리
  - 0건: `td colspan=8 text-center py-4` "등록된 관리자가 없습니다."
  - 행 `tr.text-center`:
    - 번호: idx
    - 아이디: `td.text-start`, 같은 아이디가 **현재 목록 안에서** 2개 이상이면 `badge bg-danger` "아이디 중복"(title: `같은 아이디가 2개 이상 등록되어 있습니다. 로그인 시 어느 계정으로 붙을지 불확실합니다.`)
    - 권한: 99 → `badge bg-danger`, 1 → `badge bg-secondary`, 그 외 `badge bg-info` + `adminLevelName`(미정의 값은 `기타(N)`, NULL/빈값은 `미지정`)
    - 상태: `y` → `span.text-success.fw-bold` "사용", 그 외 `span.text-danger.fw-bold` "중지"
    - 최종 로그인: `login_date` 원문(`YYYY-MM-DD HH:MM:SS`), 없으면 `-`
    - 관리: [수정] `btn-sm btn-outline-primary` → `admin_form.php?idx=` / 본인(`admin_id == 세션 admin_id`)이면 `badge bg-light text-dark` "본인", 아니면 상태 `y` → [중지] `btn-sm btn-outline-danger`, 그 외 → [사용] `btn-sm btn-outline-success`
  - 하단 `alert alert-secondary mt-3 mb-0` "권한 안내" 4줄 + "계정은 삭제하지 않고 **중지**로 관리합니다. 중지된 계정은 로그인할 수 없습니다."
- 정렬: `admin_level desc, admin_id asc`. 비페이징. 검색: `admin_id like %kw% or admin_name like %kw%`.

### 사용/중지 토글 (ajax `mode=status`)

- confirm `[아이디] 계정을 사용|중지 상태로 변경하시겠습니까?` → 취소 시 중단
- 서버 응답 문구(있으면 alert) 후 `location.reload()` — 성공은 빈 응답이라 alert 없이 reload
  - 본인 → `본인 계정은 변경할 수 없습니다.` / 미존재 → `존재하지 않는 관리자입니다.` / 마지막 활성 99 중지 → `마지막 최고 관리자입니다. 다른 최고 관리자를 먼저 지정해주세요.` / idx 없음 → `잘못된 접근입니다.` / 99 아님 → `접근 권한이 없습니다.`
- HTTP 실패 → alert `처리 중 오류가 발생했습니다.` (reload 없음)
- 상태값: `y` 외에는 서버가 `0`으로 저장.

## 데이터 (legacy)

- `tbl_admin`(구 DB): idx, admin_id, admin_name, admin_hp, admin_level, status, ip, login_date, reg_date
- `adminLevelList()`: `tbl_admin_level` sort·level 순. 비거나 실패 시 기본 3등급(1 상품조회 전용 / 10 일반 관리자 / 99 최고 관리자), **99가 없으면 "최고 관리자"로 추가**.

## API 계약 (swagger — 구현 완료된 백엔드)

- `GET /api/admin/admins?keyword=` → `AdminListItem[]` {id, adminId, adminName, phoneNumber, adminLevel, adminLevelName, status, active, duplicatedId, lastLoginAt, lastLoginIp, self}
- `PATCH /api/admin/admins/{id}/status` {status} → {id, status, active}. 본인 `SELF_CHANGE_FORBIDDEN`, 마지막 활성 99 중지 `LAST_SUPER_ADMIN`, 404 `NOT_FOUND`, 400 `BAD_REQUEST`
- 에러 code → legacy 문구(프론트): `SELF_CHANGE_FORBIDDEN` → `본인 계정은 변경할 수 없습니다.`, `LAST_SUPER_ADMIN` → `마지막 최고 관리자입니다. 다른 최고 관리자를 먼저 지정해주세요.`, `NOT_FOUND` → `존재하지 않는 관리자입니다.`, `BAD_REQUEST` → `잘못된 접근입니다.`, `FORBIDDEN` → `접근 권한이 없습니다.`, 그 외 → `처리 중 오류가 발생했습니다.`(reload 없음)
- **백엔드 확인 필요**
  - 목록 정렬이 `admin_level desc, admin_id asc`인지 (swagger 미기재)
  - `adminLevelName`이 legacy `adminLevelName`과 같은지 (99 미등록 시 "최고 관리자", 미정의 `기타(N)`, NULL `미지정`)
  - `lastLoginAt` 타임존(오프셋 없는 로컬 시각인지)

## 타겟 매핑

- 라우트: `routes/site/admin_list.tsx` (`?search_keyword=`, `SuperAdminGuard deny="main"`)
- 스크린: `screens/admin-list`
- 엔티티: `entities/admin-account` (list/status, `unwrapEnvelope` + `lib/error-messages`)
- 아이디 중복 배지·본인 판정은 legacy와 같게 **프론트에서** 계산한다: 중복은 현재 목록 안의 adminId 개수, 본인은 `adminId === 세션 로그인 아이디`. (서버 `duplicatedId`/`self`는 판정 범위가 다를 수 있어 쓰지 않는다.)
- 최종 로그인: ISO → `YYYY-MM-DD HH:MM:SS` 문자열 변환.
- 검색 폼: 네이티브 GET 폼(기존 `code/publisher_list`와 같은 방식).
- mock: 없음 (실서버 API).

## 의도된 차이 (SPA 구조상)

- 토글 후 reload 대신 목록 재조회 — 결과 동일.

## Parity 체크리스트 (개발자 승인 완료 — ✅ 검증완료)

- [x] 진입 가드
- [x] breadcrumb / 검색 폼 / 등록 버튼 / 표 / 권한 안내 마크업
- [x] 아이디 중복 배지, 권한 배지 색, 상태 표시, 최종 로그인 표시
- [x] 본인 행 "본인" 배지, 사용/중지 버튼 분기
- [x] 토글 confirm·오류 문구·재조회
- [x] 검색(keyword) 동작과 입력값 유지
- 기계 검증: tsc 0 / lint 0 / build 성공.
