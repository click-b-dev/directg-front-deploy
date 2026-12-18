// 백엔드 연동 요청서 4절 "이번 범위에서 제외" — 해당 기능의 버튼·메뉴를 숨긴다.
// 대상: 옵션상품 화면 메뉴, Asset 수정·삭제·키 사용현황·키 등록·기초정보 등록.
// 다음 범위에서 연동되면 false로 바꿔 legacy 그대로 다시 노출한다 (docs/migration/admin/auth/out-of-scope.md).
export const OUT_OF_SCOPE_HIDDEN = true;
