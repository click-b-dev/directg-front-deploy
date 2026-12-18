import { useEffect, useRef, type PropsWithChildren } from "react";
import { useAuthSession } from "@shared/lib/auth/provider";
import { isAdminOrAbove } from "@shared/lib/admin-role";

// 연동 요청서 7~13번(코드 3종·Asset 4종) 진입 가드 — "관리자"(SUPER_ADMIN·ADMIN)만 사용.
// MEMBER는 최고관리자 가드(SuperAdminGuard deny="main")와 같은 방식으로
// "접근 권한이 없습니다." 안내 후 /main으로 보낸다 (docs/migration/admin/auth/role-access.md).
const DENY_MESSAGE = "접근 권한이 없습니다.";

export const AdminGuard = ({ children }: PropsWithChildren) => {
  const { session, isAuthenticated, isHydrated } = useAuthSession();
  // 비로그인은 RouteGuard가 로그인 화면으로 보낸다 — 여기서는 판정하지 않는다.
  const denied = isHydrated && isAuthenticated && !isAdminOrAbove(session?.user?.role);
  // StrictMode의 effect 이중 실행에서 alert가 두 번 뜨지 않도록 1회만 처리한다.
  const handledRef = useRef(false);

  useEffect(() => {
    if (!denied || handledRef.current) return;
    handledRef.current = true;

    window.alert(DENY_MESSAGE);
    window.location.replace("/main");
  }, [denied]);

  // 세션 복원 전·거부 시에는 본문을 그리지 않는다 (본문의 API 요청도 나가지 않게).
  if (!isHydrated || denied) return null;

  return <>{children}</>;
};
