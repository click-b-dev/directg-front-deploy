import { useAuthSession } from "@shared/lib/auth/provider";
import { isAdminOrAbove } from "@shared/lib/admin-role";

// 요청서 "관리자"(SUPER_ADMIN·ADMIN)인지 — MEMBER면 false.
export const useAdminOrAbove = (): boolean => {
  const { session } = useAuthSession();
  return isAdminOrAbove(session?.user?.role);
};
