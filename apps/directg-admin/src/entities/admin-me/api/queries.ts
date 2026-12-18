import { useQuery } from "@tanstack/react-query";
import { fetchAdminMe } from "./fetcher";

export const adminMeQueryKey = (loginId: string) => ["admin", "me", loginId] as const;

// 로그인 세션 동안 한 번 조회. legacy는 요청마다 읽지만, 권한 설정 저장은 다음 로그인/새로고침부터 반영.
export const useAdminMe = (loginId: string, enabled: boolean) =>
  useQuery({
    queryKey: adminMeQueryKey(loginId),
    queryFn: fetchAdminMe,
    enabled,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
