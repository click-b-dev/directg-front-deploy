# 공통 인증 처리 + 비밀번호 변경 (#273)

> 기준: 2026-12-16 백엔드 연동 요청서(화면 1·2, 2절 공통 처리) + 현행 DGKR legacy.

## 원본

- `pc/_Admin_/admin_pwd_change.php`, `admin_pwd_change_ps.php`
- `pc/_Admin_/lib/lib.php:49-51` — 옛 해시 계정이면 변경 화면·처리 외 모든 화면을 `admin_pwd_change.php`로 리다이렉트
- `inc/topbar.php:197`, `main.php:218` — 프로필 드롭다운 = `비밀번호 변경` + `로그아웃` (현행. 예전 legacy의 프로필 관리·설정·활동이력·화면잠금은 없음)

## 화면·플로우 (legacy)

- 단독 레이아웃(`authentication-bg`, 로고 카드, footer `2024 © H2 Interactive`). 제목 `비밀번호 변경`.
- 변경 필요(`needPasswordChange`)면 `alert-warning` 3줄 + 버튼 `변경`·`로그아웃`, 아니면 `alert-info` 1줄 + `변경`·`취소`(history.back).
- 필드: 아이디(readonly) / 새 비밀번호 / 새 비밀번호 확인 — 모두 `required`, password-eye 토글.
- JS: 새 비밀번호 빈 값 → `새 비밀번호를 입력해주세요.`(focus), 불일치 → `새 비밀번호와 확인이 서로 다릅니다.`(확인 칸 focus).
- 처리: 지금 비밀번호와 같으면 `지금 사용 중인 비밀번호와 다른 비밀번호를 입력해주세요.`(-1). 성공 → `비밀번호가 변경되었습니다.` 후 1등급은 `goods/title_list.php`, 그 외 `main.php`(location.replace).

## 연동 요청서 반영

- 화면 2: **현재 비밀번호** 입력 추가(기존 화면에 없던 항목). 변경 후에도 기존 토큰 그대로.
- 화면 1: 로그인 응답 `passwordChangeRequired: true`면 비밀번호 변경 화면으로. 변경 전에는 다른 API가 모두 막힌다.
- 2절: 403 `PASSWORD_CHANGE_REQUIRED` → 비밀번호 변경 화면(토큰 유지). 401(`UNAUTHORIZED`, `ADMIN_ACCOUNT_DISABLED`) → 토큰 삭제 후 로그인(기존 authHooks가 401 전체를 처리, 로그인 API 제외). 로그아웃 API 없음 → 토큰만 삭제.
- 오류 문구: 서버 `message` 그대로(실서버 확인: `BAD_REQUEST` / `새 비밀번호와 확인이 서로 다릅니다.`).

## API (실서버)

- `GET /api/admin/me/password-status` → `{ passwordChangeRequired }` (변경 필요 상태에서도 호출 가능)
- `PUT /api/admin/me/password` body `{ currentPassword, newPassword, newPasswordConfirm }` → 200 / 400 `BAD_REQUEST`(message 표시)

## 타겟 구현

- 라우트 `/admin_pwd_change` — 로그인 필요, 단독 레이아웃(`shared/lib/layout` `isStandalonePath`).
- `entities/admin-auth`: `fetchPasswordStatus`/`usePasswordStatus`(캐시 없음), `changeAdminPassword`/`useChangeAdminPassword`, 로그인 타입에 `passwordChangeRequired`. `adminLogout`·logout mock 삭제.
- 세션 `passwordChangeRequired` 플래그
  - 로그인 시 저장, 403 `PASSWORD_CHANGE_REQUIRED` 수신 시 true(`shared/api/client` afterResponse 훅), 변경 성공 시 false, 변경 화면 진입 시 서버 판정으로 동기화.
  - `RouteGuard`/`canAccessRoute`: true면 `/admin_pwd_change` 외 모든 경로를 그쪽으로 리다이렉트(legacy lib.php).
- `EnvelopeError.serverMessage` 추가(서버 message 원문 보관).
- topbar 드롭다운: `비밀번호 변경`(`/admin_pwd_change`) + `로그아웃`(세션 삭제 후 `/login`).

### 차이

- 처리 실패: legacy는 alert 후 뒤로(= 같은 화면) → 타겟은 alert 후 머문다.
- 현재 비밀번호 칸: 요청서 요구로 추가. 빈 값은 `required`로 브라우저가 막는다.

## Parity 체크리스트 (✅ 개발자 승인 완료)

- [x] 화면 요소(안내 2종·버튼 2종·필드)
- [x] 검증 문구·focus
- [x] 성공 이동·실패 처리
- [x] 변경 필요 계정 차단(로그인·403)
- [x] 드롭다운·로그아웃
- 기계 검증: tsc 0 / lint 0 / build 성공. 실서버: 로그인 응답 `passwordChangeRequired`, password-status, PUT 오류 응답 확인(비밀번호 실제 변경은 안 함).
