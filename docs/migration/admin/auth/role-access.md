# 역할별 화면 접근 제한 (#275)

## 원본
- legacy 대응 없음: 백엔드 연동 요청서 **2절 "권한"**에 새로 나온 요구다. legacy는 `admin_level` 99 여부(최고관리자)와 `inc/menu_auth.php` 메뉴 권한으로만 접근을 나눴다.
- 요청서 원문:

  | role | 의미 | 사용 가능 화면 |
  | --- | --- | --- |
  | `SUPER_ADMIN` | 최고관리자 (등급 99) | 전체 |
  | `ADMIN` | 관리자 (등급 10, 90) | 1, 2, 7~13 |
  | `MEMBER` | 그 외 등급 | 1, 2 |

  표의 "관리자"에는 최고관리자도 포함된다.

## 적용 범위 (개발자 결정)
- 요청서 **13개 화면에만** 적용한다. 13개 밖의 이관 화면(`/main`, 상품·회원·주문 등)은 손대지 않는다.
- 화면별 적용:

  | # | 화면 | 라우트 | 허용 | 처리 |
  | --- | --- | --- | --- | --- |
  | 1 | 로그인 | `/login` | 전체 | 공개 경로 (변경 없음) |
  | 2 | 비밀번호 변경 | `/admin_pwd_change` | 로그인한 계정 | RouteGuard 로그인 체크 (변경 없음) |
  | 3~6 | 관리자 계정·권한 등급·메뉴 접근권한·활동 로그 | `/site/admin_list`·`admin_form`·`admin_level_list`·`admin_auth`·`admin_activity_log` | SUPER_ADMIN | 기존 `SuperAdminGuard deny="main"` (변경 없음) |
  | 7 | 플랫폼 설정 | `/code/platform_list` | SUPER_ADMIN·ADMIN | `AdminGuard` 신규 |
  | 8 | 공급처 설정 | `/code/publisher_list` | SUPER_ADMIN·ADMIN | `AdminGuard` 신규 (등록 버튼은 기존대로 SUPER_ADMIN만) |
  | 9 | 배송방법 설정 | `/code/delivery_method` | SUPER_ADMIN·ADMIN | `AdminGuard` 신규 |
  | 10 | Asset 현황 | `/goods/asset/asset_list` | SUPER_ADMIN·ADMIN | `AdminGuard` 신규 |
  | 11 | Asset 등록 | `/goods/asset/asset_register` | SUPER_ADMIN·ADMIN | `AdminGuard` 신규 |
  | 12 | Asset Code 현황 | `/goods/asset/asset_code_list` | SUPER_ADMIN·ADMIN | `AdminGuard` 신규 |
  | 13 | Asset Code 등록 | `/goods/asset/asset_code_register` | SUPER_ADMIN·ADMIN | `AdminGuard` 신규 |

## 화면·플로우
- 역할 판정: 세션 `user.role`. `toSessionRole`이 `SUPER_ADMIN`만 `"99"`로 바꾸고 나머지는 원문(`ADMIN`, `MEMBER`)을 저장한다.
  - `isAdminOrAbove(role)` = `"99"` 또는 `"ADMIN"` (`shared/lib/admin-role.ts`)
- 거부 처리(`AdminGuard`): 기존 최고관리자 가드(`SuperAdminGuard deny="main"`)와 같은 방식이다.
  - alert "접근 권한이 없습니다." → `location.replace("/main")`
  - 세션 복원 전과 거부 시에는 본문을 그리지 않아 화면 API 요청도 나가지 않는다.
  - 비로그인은 판정하지 않고 RouteGuard(로그인 화면 이동)에 맡긴다.
- 메뉴: 사이드바 7~13번 항목에 `adminOnly`를 붙여 MEMBER에게 숨긴다.
  - 코드 관리 그룹은 3개 항목이 모두 숨겨지므로 그룹째 사라진다 (SITE·상품 영역 두 곳).
  - Asset 그룹은 예약현황·다운로드만 남는다 (요청서 범위 밖 화면이라 그대로 둠).
  - 상단바 메뉴에는 7~13번 직접 링크가 없어 변경하지 않는다.

## API 계약 (백엔드 전달)
- 신규 엔드포인트 없음.
- 서버 강제는 백엔드 책임: 7~13번 API를 MEMBER가 호출하면 403 `FORBIDDEN`. 프론트 가드는 화면 진입과 메뉴 노출만 제어한다.

## 타겟 매핑
- `shared/lib/admin-role.ts` (`ADMIN_ROLE`, `isAdminOrAbove`)
- `shared/lib/use-admin-or-above.ts`
- `features/admin-guard` (`AdminGuard`)
- 라우트 7개: `routes/code/{platform_list,publisher_list,delivery_method}.tsx`, `routes/goods/asset/{asset_list,asset_register,asset_code_list,asset_code_register}.tsx`
- `widgets/sidebar/model/nav.ts` (`adminOnly`, `filterSideNavForAdmin`), `widgets/sidebar/ui/sidebar.tsx`

## 확인 필요 (백엔드)
- 일반 관리자(등급 10) 테스트 계정 정보가 요청서에 없다. ADMIN 화면 확인에 필요하다.
- MEMBER 테스트 계정 유무.

## Parity 체크리스트
- [x] 3~6번 SUPER_ADMIN 전용 (기존 가드)
- [x] 7~13번 MEMBER 진입 거부 + 메뉴 숨김
- [x] 13개 밖 화면 변경 없음
- [ ] ADMIN·MEMBER 계정으로 실제 확인 (계정 수령 후)
