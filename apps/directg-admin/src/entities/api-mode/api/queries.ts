import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchApiMode, saveApiMode } from "./fetcher";
import type { ApiModeSaveRequest } from "../model/types";

export const apiModeQueryKey = () => ["admin", "api-mode"] as const;

export const useApiMode = () =>
  useQuery({
    queryKey: apiModeQueryKey(),
    queryFn: fetchApiMode,
  });

// legacy: 성공은 리다이렉트, 실패는 POST 응답 페이지 — 둘 다 파일 값으로 다시 그린다 = 재조회.
export const useSaveApiMode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ApiModeSaveRequest) => saveApiMode(payload),
    onSettled: () => queryClient.invalidateQueries({ queryKey: apiModeQueryKey() }),
  });
};
