import { useEffect, useRef, type PropsWithChildren } from "react";
import { useAuthSession } from "@shared/lib/auth/provider";
import { isSuperAdmin } from "@shared/lib/super-admin";

// legacy 99 전용 페이지의 진입 가드 2종 (docs/migration/admin/auth/super-admin-guard.md).
// - main: msg("접근 권한이 없습니다.", "/_Admin_/main.php") → alert 후 location.replace
//   (site/admin_* · api_mode · dg_operation_service, member/member_leave_list)
// - back: msg("최고관리자만 사용할 수 있습니다.", -1) → alert 후 history.go(-1)
//   (order/asset_change · asset_change_view · vaultn_resend)
export type SuperAdminDenyMode = "main" | "back";

const DENY_MESSAGE: Record<SuperAdminDenyMode, string> = {
  main: "접근 권한이 없습니다.",
  back: "최고관리자만 사용할 수 있습니다.",
};

type SuperAdminGuardProps = PropsWithChildren<{
  deny: SuperAdminDenyMode;
}>;

export const SuperAdminGuard = ({ deny, children }: SuperAdminGuardProps) => {
  const { session, isAuthenticated, isHydrated } = useAuthSession();
  // legacy는 lib.php 로그인 가드가 먼저 실행된다 → 비로그인은 RouteGuard에 맡기고 여기서는 판정하지 않는다.
  const denied = isHydrated && isAuthenticated && !isSuperAdmin(session?.user?.role);
  // StrictMode의 effect 이중 실행에서 alert가 두 번 뜨지 않도록 1회만 처리한다.
  const handledRef = useRef(false);

  useEffect(() => {
    if (!denied || handledRef.current) return;
    handledRef.current = true;

    window.alert(DENY_MESSAGE[deny]);
    if (deny === "back") {
      window.history.go(-1);
      return;
    }
    window.location.replace("/main");
  }, [denied, deny]);

  // legacy는 판정 전에 아무것도 출력하지 않고, 거부면 exit — 본문을 출력하지 않는다.
  // 세션 복원(hydration) 전에는 판정할 수 없으므로 본문을 그리지 않는다
  // (그리면 거부 alert 전에 본문이 잠깐 보이고 본문의 API 요청도 나간다).
  if (!isHydrated || denied) return null;

  return <>{children}</>;
};
