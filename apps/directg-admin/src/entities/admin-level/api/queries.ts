import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminLevel,
  deleteAdminLevel,
  fetchAdminLevelList,
  updateAdminLevel,
} from "./fetcher";
import { isLegacyTextResponseError } from "../lib/error-messages";
import type { AdminLevelCreateRequest, AdminLevelUpdateRequest } from "../model/types";

const ADMIN_LEVEL_KEY = ["admin", "admin-levels"] as const;

export const adminLevelListQueryKey = () => [...ADMIN_LEVEL_KEY, "list"] as const;

export const useAdminLevelList = () =>
  useQuery({
    queryKey: adminLevelListQueryKey(),
    queryFn: fetchAdminLevelList,
  });

// legacy: 처리 후 페이지 재로딩(location.reload / 목록 재진입) = 목록 재조회.
const useInvalidateAdminLevels = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ADMIN_LEVEL_KEY });
};

// 저장·삭제(ajax)는 서버 문구 응답이면 성공·오류 모두 reload, HTTP 실패면 reload 없음.
const useInvalidateAfterAjax = () => {
  const invalidate = useInvalidateAdminLevels();
  return (_data: unknown, error: unknown) => {
    if (!error || isLegacyTextResponseError(error)) void invalidate();
  };
};

export const useCreateAdminLevel = () => {
  const invalidate = useInvalidateAdminLevels();
  return useMutation({
    mutationFn: (payload: AdminLevelCreateRequest) => createAdminLevel(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateAdminLevel = () => {
  const onSettled = useInvalidateAfterAjax();
  return useMutation({
    mutationFn: ({ level, ...payload }: AdminLevelUpdateRequest & { level: number }) =>
      updateAdminLevel(level, payload),
    onSettled,
  });
};

export const useDeleteAdminLevel = () => {
  const onSettled = useInvalidateAfterAjax();
  return useMutation({
    mutationFn: ({ level, adminCount }: { level: number; adminCount: number }) =>
      deleteAdminLevel(level, adminCount),
    onSettled,
  });
};
