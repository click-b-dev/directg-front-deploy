# API / DB 모드 (#270)

## 원본

- 파일: `pc/_Admin_/site/api_mode.php` (변형 파일 없음. 2026-11-17 `c5a45854`에서 추가된 화면)
- 도우미: `conf/config_mode.php` (`dg_api_codes`, `dg_api_fixed_codes`, `dg_api_mode_list`, `dg_api_mode_invalid`, `dg_db_info`)
- 사이드바: `inc/sidebar_site.php` 권한 관리 > API / DB 모드
- 관련(별도 단위, 이번 범위 밖): `inc/mode_bar.php` — 관리자 상단 모드 배지 줄. 99에게 "모드 설정" 링크로 이 화면을 연다.

## 화면·플로우

### 진입

- URL: `/_Admin_/site/api_mode.php` (GET 쿼리 `saved`만 사용)
- 99가 아니면 `msg("접근 권한이 없습니다.","/_Admin_/main.php")` → 타겟 `SuperAdminGuard deny="main"`.
- 제목 `API / DB 모드`, breadcrumb `홈 / 권한 관리 / API / DB 모드`.

### 메시지 영역 (제목 바로 아래, `$msg !== ''`일 때만)

| 상황       | 클래스          | 문구                                                                                                               |
| ---------- | --------------- | ------------------------------------------------------------------------------------------------------------------ |
| `?saved=1` | `alert-success` | 저장했습니다. 아래 "현재 적용 중" 값이 바뀐 값인지 확인하세요.                                                     |
| `?saved=2` | `alert-warning` | 저장했습니다. 다만 변경 기록(log/adm/api_mode.log)은 남기지 못했습니다(권한). 아래 "현재 적용 중" 값을 확인하세요. |
| POST 실패  | `alert-danger`  | 아래 검증 문구(여러 개면 `<br>`로 연결)                                                                            |

POST 실패 시 페이지는 POST 응답으로 다시 그려지므로 URL에 `saved`가 없다(성공 문구는 사라지고 오류 문구만 보인다). 라디오는 **제출한 값이 아니라 파일 값**으로 다시 그려진다.

### 운영 경고 (`!$is_dev_host`일 때만, `alert-danger`)

`dg_pc_base() !== 'https://directg.net'`이면 dev. 문구는 legacy 원문 그대로.

### 안내 (`alert-warning`, 항상) — 6줄 원문 그대로

### 카드 1 "현재 적용 중" (표, max-width 760px)

| 행            | 내용                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| KR DB         | 종류 배지 + 빈 문자열을 뺀 DB 이름 `, `로 연결                                                                                                    |
| JP DB         | `jp_kind`·`jp_fallback` 둘 다 빈 값이면 `-`. 아니면 배지(fallback이 있으면 빨강) + JP DB 이름, fallback이 있으면 아래에 `text-danger mt-1`로 사유 |
| 설정 파일     | `_engine/config_mode.php — 있음/없음(전부 운영), ` + `이 화면에서 저장 가능`(초록) / `쓰기 권한 없음(읽기 전용)`(빨강)                            |
| 테스트 접속값 | `KR 있음`(초록) / `KR 없음 — test 로 바꿀 수 없음`(빨강) `/` `JP 있음`(초록) / `JP 없음 — JP 는 live 만 가능`(muted)                              |

종류 배지: live `badge bg-secondary` "live", test `badge bg-warning text-dark` "test", 그 밖(또는 fallback)은 `badge bg-danger` 값(빈 값이면 `?`).

### 카드 2 "모드 변경" (form)

- DB 모드 표(max-width 760px)
  - KR DB 라디오 `live (운영 DB)` / `test (테스트 DB)`. 체크는 파일 값(없거나 이상하면 live). live는 `!can_write`이면 disabled, test는 `!can_write || !kr_test_ready`이면 disabled.
  - JP DB 라디오 `follow (KR 과 같은 쪽)` / `live (JP 운영 DB)` / `test (JP 테스트 DB)`. 파일 값(없거나 이상하면 follow). test는 `!can_write || !jp_test_ready`이면 disabled.
- API 모드 표(max-width 980px): 열 `구분 / 연동사 / 모드 / 설명`. 순서는 결제 → 키 발급 시스템, 같은 구분 안은 정의 순서.
  - 전환 8종(KCP, TOSS, TOSSPAY, PAYCO, NAVERPAY, GENBA, VAULTN, POINTNEXUS): `live`/`test` 라디오, `!can_write`이면 disabled.
  - 고정 3종(IAMPORT, ASSET, ZTORM): `<span class="text-muted">{mode} (고정)</span>`.
  - 설명 칸 `text-muted`.
- 모드 파일에 잘못된 API 값이 있으면 표 아래 `text-danger mb-2`: `모드 파일에 잘못된 값이 있습니다(코드, …) — live 로 동작 중입니다. 저장하면 바로잡힙니다.`
- `can_write`면 `저장` 버튼, 아니면 `text-danger` 안내문.

### 저장 (submit)

1. JS: 체크된 KR·JP 라디오가 없으면 `alert("KR DB 와 JP DB 모드를 모두 고르세요.")`.
2. JS confirm:
   ```
   모드를 저장합니다.\n\nKR DB: {파일값} → {선택}\nJP DB: {파일값} → {선택}\nAPI test: {test인 코드들 ", "} 또는 "없음(전부 live)"\n\n
   ```
   운영 호스트면 `※ 운영 사이트입니다. 여기서 바꾼 DB·API 모드는 고객 화면에 바로 적용됩니다.\n\n`, dev이면서 KR이 live면 `※ dev 화면이 운영 DB 를 읽고 씁니다. 조회만 하고 끝나면 test 로 되돌리세요.\n\n`. 끝에 `계속할까요?`.
   API test 목록은 **코드**(name에서 `mode_`를 뗀 값)다.
3. 서버(POST) 검증 순서와 문구:
   1. CSRF 토큰 불일치 → `요청 확인값이 맞지 않습니다. 화면을 새로 고친 뒤 다시 저장하세요.`
   2. `!can_write` → `이 체크아웃의 _engine/config_mode.php 에 쓸 수 없습니다(권한). 서버에서 파일을 직접 고치거나 권한을 조정하세요.`
   3. 값 검증(모두 모아 `<br>`):
      - `KR DB 모드 값이 올바르지 않습니다.`
      - `JP DB 모드 값이 올바르지 않습니다.`
      - `{연동사 표시 이름} 모드 값이 올바르지 않습니다.` (8종 각각)
   4. 값이 다 맞으면 접속값 검증(모두 모아 `<br>`):
      - KR test인데 `!kr_test_ready` → `KR 테스트 DB 접속값(_engine/dbconn.php 의 DB_KR_TEST_* / DB_DG_TEST_*)이 없거나 두 세트의 호스트가 달라 test 로 바꿀 수 없습니다. 이대로 바꾸면 사이트가 멈춥니다.`
      - KR live인데 `!kr_live_ready` → `KR 운영 DB 접속값(DB_KR_LIVE_* / DB_DG_LIVE_*)이 없어 live 로 바꿀 수 없습니다.`
      - JP 대상(`follow`면 KR 값)이 test인데 `!jp_test_ready` → `JP 테스트 DB 접속값(DB_JP_TEST_*)이 없습니다. 이 선택은 JP 운영 DB 로 접속하게 되므로 JP 를 live 로 고르세요.`
   5. 파일 쓰기 실패 → `파일 저장에 실패했습니다. 서버 권한을 확인하세요.`
   6. 성공 → 로그 한 줄 추가, `Location: api_mode.php?saved=1`(로그 실패면 `2`).
4. **disabled 라디오는 폼 전송에서 빠진다.** 파일 값이 test인데 테스트 접속값이 없어 test 라디오가 disabled+checked면, JS 확인은 통과하지만 POST에 `db_mode`가 없어 `KR DB 모드 값이 올바르지 않습니다.`가 난다(JP도 같다). 타겟도 그대로 재현한다.

### 카드 3 "최근 변경 10건"

- 로그 파일 마지막 10줄을 최신순으로 `<pre class="mb-0" style="font-size:12px; white-space:pre-wrap;">`.
- 없으면 `<div class="text-muted">변경 기록이 없습니다.</div>`.
- 로그 줄 형식: `[Y-m-d H:i:s] {admin_id} {REMOTE_ADDR} host={HTTP_HOST} | before: DG_DB_MODE={v} DG_DB_JP_MODE={v} KCP={v} … | after: DG_DB_MODE={v} DG_DB_JP_MODE={v} KCP={v} …` (파일에 없던 값은 `-`).

## 데이터 (legacy)

- DB 쿼리 없음. 체크아웃의 `_engine/config_mode.php`(define 상수)를 읽고 다시 쓴다.
- 파일 재작성: 관리 키(`DG_DB_MODE`, `DG_DB_JP_MODE`, `DG_MODE_<code>`)는 새 값으로, 나머지 줄은 원문 유지. 폴더 쓰기 가능이면 `.tmp` → rename, 아니면 제자리 덮어쓰기. 저장 후 `opcache_invalidate`.
- 저장 즉시 다음 요청부터 PC·모바일·관리자 전체의 DB 접속과 연동사 모드가 바뀐다.

## API 계약 (백엔드 전달)

> 새 구조에서는 DB 접속·연동사 설정이 백엔드 소관이다. 이 화면이 의미를 가지려면 **백엔드가 실행 중에 KR/JP DB 접속 세트와 연동사 8종의 live/test를 바꿀 수 있어야** 한다. 백엔드가 이를 지원할지, 어디에 저장할지(파일/DB/설정 서버)는 백엔드 결정이다. 아래는 화면이 필요로 하는 최소 계약이다. 백엔드 준비 전에는 MSW mock으로 동작한다.

### `GET /api/admin/api-mode`

- 권한: 99만. 아니면 403 `FORBIDDEN`.
- 응답 `content`:

```ts
{
  isDevHost: boolean;          // legacy dg_pc_base() !== 'https://directg.net'
  fileExists: boolean;         // 모드 저장소가 있는가(없으면 전부 운영)
  canWrite: boolean;           // 이 환경에서 저장 가능한가
  db: {
    krKind: string;            // 'live' | 'test' | '?'  (현재 실제로 붙어 있는 쪽)
    krNames: string[];         // [메인 DB 이름, 구 DB 이름] — 빈 문자열 가능
    jpKind: string;            // 'live' | 'test' | ''
    jpName: string;
    jpFallback: string;        // JP 를 고른 대로 붙지 못한 사유, 정상이면 ''
    krTestReady: boolean;
    krLiveReady: boolean;
    jpTestReady: boolean;
  };
  setting: {                   // 저장된 값(없거나 잘못되면 live / follow 로 정규화)
    dbMode: "live" | "test";
    dbJpMode: "follow" | "live" | "test";
  };
  apis: Array<{                // 결제 → 키 발급 시스템 순, 같은 구분 안은 정의 순서
    code: string;              // KCP | TOSS | TOSSPAY | PAYCO | NAVERPAY | GENBA | VAULTN | POINTNEXUS | IAMPORT | ASSET | ZTORM
    group: string;             // '결제' | '키 발급 시스템'
    label: string;
    mode: string;              // 전환형: 'live' | 'test'(잘못된 값은 live) / 고정형: 'live' | '계정 방식'
    switchable: boolean;
    note: string;
  }>;
  apiInvalid: string[];        // 저장값이 live/test 가 아닌 전환형 코드
  recentLogs: string[];        // 변경 기록 최신 10줄(최신이 먼저), 형식은 legacy 로그 줄 그대로
}
```

- 표시 이름·설명 문구는 legacy `dg_api_codes()`/`dg_api_fixed_codes()` 원문 그대로.
- 호스트·계정·비밀번호는 내려주지 않는다(legacy 원칙).

### `PUT /api/admin/api-mode`

- 요청: `{ dbMode: string, dbJpMode: string, apiModes: Record<code, string> }` — 전환형 8종 전부.
- 서버 검증·저장 순서는 위 "저장" 3번과 같다. 값이 잘못되면 저장하지 않는다.
- 성공 `content`: `{ logged: boolean }` — 변경 기록을 남겼으면 `true`(legacy `saved=1`), 못 남겼으면 `false`(`saved=2`).
- 에러 code(문구는 프론트가 legacy 원문으로 매핑):

| code                    | HTTP | legacy 문구                                                          |
| ----------------------- | ---- | -------------------------------------------------------------------- |
| `FORBIDDEN`             | 403  | 접근 권한이 없습니다.                                                |
| `API_MODE_NOT_WRITABLE` | 409  | 이 체크아웃의 \_engine/config_mode.php 에 쓸 수 없습니다(권한)…      |
| `KR_DB_MODE_INVALID`    | 400  | KR DB 모드 값이 올바르지 않습니다.                                   |
| `JP_DB_MODE_INVALID`    | 400  | JP DB 모드 값이 올바르지 않습니다.                                   |
| `API_MODE_INVALID`      | 400  | (연동사 이름을 알 수 없어) `API 모드 값이 올바르지 않습니다.` — 가정 |
| `KR_TEST_NOT_READY`     | 409  | KR 테스트 DB 접속값(…)이 없거나 …                                    |
| `KR_LIVE_NOT_READY`     | 409  | KR 운영 DB 접속값(…)이 없어 live 로 바꿀 수 없습니다.                |
| `JP_TEST_NOT_READY`     | 409  | JP 테스트 DB 접속값(DB*JP_TEST*\*)이 없습니다. …                     |
| `API_MODE_SAVE_FAILED`  | 500  | 파일 저장에 실패했습니다. 서버 권한을 확인하세요.                    |

- 백엔드 책임: 99 권한 강제, 값 화이트리스트, 접속값 검증(사이트가 멈추는 조합 거부), 변경 기록(누가·언제·IP·host·before/after).

### 확인 필요 (백엔드)

1. 새 구조에서 런타임 DB 세트/연동사 모드 전환을 지원하는지, 저장 위치는 어디인지.
2. `isDevHost` 판정 기준(legacy는 PC 도메인이 `https://directg.net`인지).
3. 오류가 여러 개일 때: 프론트가 legacy 순서대로 먼저 검증해 문구를 모아 보이므로, 서버는 첫 오류 code 하나만 내려도 된다.
4. `recentLogs`의 줄 형식(legacy 형식 유지 여부, `host=`가 무엇이 될지).
5. 문구 중 `_engine/config_mode.php`, `_engine/dbconn.php` 같은 PHP 경로가 새 구조에서 맞지 않을 수 있다 — 동작 동일성 원칙상 원문 유지, 바꾸려면 별도 결정.

## 타겟 매핑

- 라우트: `/site/api_mode` (`?saved`), `SuperAdminGuard deny="main"`
- entities: `entities/api-mode` (fetcher, `useApiMode`, `useSaveApiMode`, 문구 매핑, legacy 검증 `validateApiModeSave`)
- screen: `screens/api-mode`
- mock: `shared/mocks/handlers/api-mode.ts` (dev 호스트, 저장 가능, KR 테스트 접속값 있음, JP 테스트 접속값 없음)

### 차이·대응

- CSRF 토큰: 타겟 API는 Bearer 토큰 인증이라 세션 CSRF 토큰이 없다. 토큰 불일치 문구는 재현 대상이 없다.
- 저장 실패 시 legacy는 POST 응답 페이지(쿼리 없음)를 다시 그린다 → 타겟은 `saved`를 지운 URL로 바꾸고, 서버 값을 다시 불러와 라디오를 저장 전 값으로 되돌린 뒤 오류 문구를 보인다.
- 저장 성공 → `?saved=1|2`로 이동하고 값을 다시 불러온다(legacy Location 리다이렉트 등가).
- 서버 검증 3·4번은 프론트가 같은 순서·문구로 먼저 수행한다(여러 문구를 한 번에 보이기 위해). 통과하면 PUT, 서버 오류는 code 매핑 문구 하나.
- HTTP 실패(envelope 없음) → `처리 중 오류가 발생했습니다.`를 `alert-danger`로(legacy는 브라우저 오류 페이지).

## Parity 체크리스트 (✅ 개발자 승인 완료)

- [x] 진입 가드·제목·breadcrumb
- [x] 메시지 영역(saved 1/2, 오류)
- [x] 운영 경고·안내문
- [x] 현재 적용 중 표(배지·DB 이름·JP fallback·설정 파일·테스트 접속값)
- [x] 모드 변경 폼(체크·disabled 조건·고정형·잘못된 값 안내·저장 버튼/읽기 전용 안내)
- [x] 저장 플로우(선택 확인 alert·confirm 문구·검증 순서와 문구·disabled 라디오 미전송·성공 이동·실패 시 되돌림)
- [x] 최근 변경 10건
- 기계 검증: tsc 0 / lint 0 / build 성공. 실서버 API가 없어 MSW mock으로만 동작 확인 대상.
