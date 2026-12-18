# 관리자 등록·수정 폼 (#268)

> 영역: 사이트 > 권한 관리 > 관리자 계정 관리 > 등록/수정. 최고관리자(99) 전용. 목록은 [#267](admin-list.md).

## 원본

- 파일: `pc/_Admin_/site/admin_form.php`(219줄) + `admin_ps.php` mode=register/modify — DGKR 라이브(변형 파일 없음)
- 도메인: `AdminMember::getAdmin`/`isDuplicateAdminId`/`insertAdmin`/`updateAdmin`/`getActiveMasterCount`/`adminLevelList`/`adminLevelName`

## 화면·플로우

- 진입: `admin_form.php?idx=` → `/site/admin_form?idx=`. `idx`는 `FILTER_SANITIZE_NUMBER_INT`(숫자·+·- 외 제거) — **빈 값이면 등록, 아니면 수정**. 99 아니면 `msg("접근 권한이 없습니다.","/_Admin_/main.php")`.
- 수정인데 관리자가 없으면 `msg("존재하지 않는 관리자입니다.","admin_list.php")` → alert 후 목록으로 `location.replace`.
- 제목: 수정이면 "관리자 수정", 아니면 "관리자 등록". breadcrumb: 홈 / **관리자 계정 관리(목록 링크)** / 제목.
- 기본값(등록): 아이디·이름·연락처 빈 값, 권한 10, 상태 y.
- 본인 수정(`is_self` = 수정 && 대상 admin_id == 세션 admin_id): 권한·상태 select `disabled` + hidden으로 기존값 전송 + 빨간 안내문.
- 권한 선택값: 대상 권한이 등급 목록에 없으면(NULL 포함) **10을 선택**. 수정이면서 목록에 없으면 빨간 안내 `현재 권한값이 <b>{adminLevelName}</b> 입니다. 저장하면 위에 선택된 등급으로 변경됩니다.`
- 등급 목록(`adminLevelList`): `tbl_admin_level` sort·level 순 → 비거나 실패면 기본 3등급(1 상품조회 전용 / 10 일반 관리자 / 99 최고 관리자) → **99가 없으면 "최고 관리자"를 마지막에 추가**. option 라벨 `{이름} ({값})`.

### 필드 (`card > card-body > form#adminFrm`, 각 `row mb-3` + `label.col-sm-2.col-form-label` + `div.col-sm-5`)

| 필드                                                                 | 등록                                                                                                    | 수정                                                                                               |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 아이디 `*`                                                           | `text` maxlength 50 required, 도움말 "영문/숫자 조합을 권장합니다. 중복된 아이디는 등록할 수 없습니다." | readonly 값 표시, 도움말 "아이디는 변경할 수 없습니다."                                            |
| 비밀번호                                                             | `*` 표시, `password` maxlength 50 required, autocomplete new-password                                   | `*` 없음, required 없음, 도움말 "변경할 때만 입력하세요. **비워두면 기존 비밀번호가 유지됩니다.**" |
| 이름 `*`                                                             | `text` maxlength 30 required                                                                            | 기존값                                                                                             |
| 연락처                                                               | `text` maxlength 15, placeholder `010-0000-0000`                                                        | 기존값                                                                                             |
| 권한 `*`                                                             | `form-select`                                                                                           | 본인이면 disabled + `본인 계정의 권한은 변경할 수 없습니다. 다른 최고관리자에게 요청하세요.`       |
| 상태 `*`                                                             | `form-select` 사용(y)/중지(0), 도움말 "중지된 계정은 로그인할 수 없습니다."                             | 본인이면 disabled + `본인 계정의 상태는 변경할 수 없습니다.`(이때 일반 도움말 없음)                |
| 최종 로그인                                                          | 없음                                                                                                    | `form-control-plaintext`: `login_date (ip)` 또는 `기록 없음`                                       |
| - 하단 `text-center mt-4`: [목록] `btn btn-secondary` → 목록 / [등록 | 수정] `btn btn-primary` submit.                                                                         |

### 제출

1. 브라우저 기본 검증(required, maxlength)
2. JS: 이름에서 공백 문자를 모두 지운 값이 비면 `이름을 입력해주세요.` → (등록만) 아이디 같은 방식 `아이디를 입력해주세요.` → 비밀번호 빈 값 `비밀번호를 입력해주세요.`
3. 선택된 권한이 99면 confirm `최고 관리자 권한을 부여합니다.\n전체 기능과 관리자 계정 관리까지 사용할 수 있습니다.\n계속하시겠습니까?` — **본인(이미 99) 수정에서도 뜬다**(disabled select의 값이 99라서).
4. 서버(form POST, 실패는 alert + `history.go(-1)`로 입력 유지, 성공은 alert + 목록 `location.replace`)
   - 공통: 등급 목록에 없는 권한 → 10, 상태 `y` 외 → `0`
   - 등록: 아이디/비밀번호/이름 빈 값 → `필수 항목이 입력되지 않았습니다.` / 아이디 중복 → `이미 사용중인 아이디입니다.` / 성공 → `등록되었습니다.`
   - 수정: idx·이름 빈 값 → `필수 항목이 입력되지 않았습니다.` / 없음 → `존재하지 않는 관리자입니다.`(목록으로) / 본인이면 권한·상태 기존값으로 되돌림 / 활성 99를 강등·중지하는데 활성 99가 1명 이하 → `마지막 최고 관리자입니다. 다른 최고 관리자를 먼저 지정해주세요.` / 비밀번호는 입력했을 때만 변경 / 성공 → `수정되었습니다.`

## 데이터 (legacy)

- `tbl_admin`: admin_id, admin_pwd(password_hash), admin_name, admin_hp, admin_level, status, ip, login_date, reg_date
- 등급: `tbl_admin_level` + 위 보정

## API 계약 (swagger — 구현 완료된 백엔드)

- `GET /api/admin/admins/{id}` → {id, adminId, adminName, phoneNumber, adminLevel, adminLevelName, status, active, lastLoginAt, lastLoginIp, registeredAt, self}. 404 `NOT_FOUND`
- `POST /api/admin/admins` {adminId, password, adminName, phoneNumber, adminLevel, status} → {id}. 400 `BAD_REQUEST`, 409 `CONFLICT`
- `PUT /api/admin/admins/{id}` {adminName, phoneNumber, adminLevel, status, password?} → detail. 400, 404, `LAST_SUPER_ADMIN`
- 등급 목록: `GET /api/admin/admin-levels` (#266 엔티티 재사용) + 프론트에서 legacy 보정(기본 3등급 / 99 추가)
- 에러 code → legacy 문구(프론트):
  - POST: `BAD_REQUEST` → `필수 항목이 입력되지 않았습니다.`, `CONFLICT` → `이미 사용중인 아이디입니다.`, `FORBIDDEN` → `접근 권한이 없습니다.`
  - PUT: `BAD_REQUEST` → `필수 항목이 입력되지 않았습니다.`, `NOT_FOUND` → `존재하지 않는 관리자입니다.`(목록으로), `LAST_SUPER_ADMIN` → `마지막 최고 관리자입니다. 다른 최고 관리자를 먼저 지정해주세요.`, `FORBIDDEN` → `접근 권한이 없습니다.`
  - GET 상세: `NOT_FOUND` → `존재하지 않는 관리자입니다.`(목록으로)
  - 그 외 → `처리 중 오류가 발생했습니다.`
- **legacy와 다른 백엔드 동작 (확인 필요)**
  - 비밀번호 UTF-8 72바이트 초과 시 `BAD_REQUEST` — legacy `password_hash`는 72바이트 뒤를 잘라 저장하며 거부하지 않는다. 프론트는 `필수 항목이 입력되지 않았습니다.`로 표시하게 됨.
  - 서버가 정의되지 않은 등급을 10으로, `y` 외 상태를 `0`으로 바꾸는지, 본인 수정 시 권한·상태를 기존값으로 되돌리는지 (콘솔 테스트에서 미정의 등급 → 10은 확인됨, 2026-12-16)

## 타겟 매핑

- 라우트: `routes/site/admin_form.tsx` (`?idx=`, `SuperAdminGuard deny="main"`)
- 스크린: `screens/admin-form`
- 엔티티: `entities/admin-account` 확장(detail/create/update), `entities/admin-level`(등급 목록) 재사용
- 등록/수정 성공·상세 404: alert 후 목록으로 `replace` 이동. 실패: alert 후 머무름(입력 유지).

## 의도된 차이 (SPA 구조상)

- 실패 시 `history.go(-1)` 대신 그대로 머문다 — 입력값이 남는 결과는 같다.

## Parity 체크리스트 (개발자 승인 완료 — ✅ 검증완료)

- [x] 진입 가드, idx 유무로 등록/수정 분기, 없는 idx 처리
- [x] 제목·breadcrumb·필드 마크업·도움말(등록/수정/본인 분기)
- [x] 권한 옵션(보정 포함)·기본 선택·미정의 권한 안내
- [x] 제출 검증 순서·문구·99 confirm
- [x] 서버 오류 문구·성공 후 이동
- 기계 검증: tsc 0 / lint 0 / build 성공.
- 같이 바뀐 공용 코드: `shared/lib/datetime`에 `toMysqlDateTime` 추가 → #267 목록의 최종 로그인 표시가 이 함수를 쓰도록 이동(출력 동일).
