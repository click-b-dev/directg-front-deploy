import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminAccount,
  fetchAdminAccountDetail,
  fetchAdminAccountList,
  updateAdminAccount,
  updateAdminAccountStatus,
} from "./fetcher";
import { isLegacyTextResponseError } from "../lib/error-messages";
import type {
  AdminAccountCreateRequest,
  AdminAccountStatus,
  AdminAccountUpdateRequest,
} from "../model/types";

const ADMIN_ACCOUNT_KEY = ["admin", "admin-accounts"] as const;

export const adminAccountListQueryKey = (keyword: string) =>
  [...ADMIN_ACCOUNT_KEY, "list", keyword] as const;

export const useAdminAccountList = (keyword: string) =>
  useQuery({
    queryKey: adminAccountListQueryKey(keyword),
    queryFn: () => fetchAdminAccountList(keyword),
  });

// legacy: 서버 문구 응답이면 성공·오류 모두 location.reload(), HTTP 실패면 reload 없음.
export const useUpdateAdminAccountStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: AdminAccountStatus }) =>
      updateAdminAccountStatus(id, status),
    onSettled: (_data, error) => {
      if (!error || isLegacyTextResponseError(error)) {
        void queryClient.invalidateQueries({ queryKey: ADMIN_ACCOUNT_KEY });
      }
    },
  });
};

export const adminAccountDetailQueryKey = (id: number) =>
  [...ADMIN_ACCOUNT_KEY, "detail", id] as const;

// legacy 폼은 진입 때마다 서버에서 읽는다 → 캐시 없이 매번 조회, 실패 재시도 없음(404는 즉시 처리).
export const useAdminAccountDetail = (id: number | null) =>
  useQuery({
    queryKey: adminAccountDetailQueryKey(id ?? 0),
    queryFn: () => fetchAdminAccountDetail(id ?? 0),
    enabled: id !== null,
    gcTime: 0,
    retry: false,
  });

// 성공 후 목록으로 이동하므로 목록·상세 캐시를 비운다.
const useInvalidateAdminAccounts = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ADMIN_ACCOUNT_KEY });
};

export const useCreateAdminAccount = () => {
  const invalidate = useInvalidateAdminAccounts();
  return useMutation({
    mutationFn: (payload: AdminAccountCreateRequest) => createAdminAccount(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateAdminAccount = () => {
  const invalidate = useInvalidateAdminAccounts();
  return useMutation({
    mutationFn: ({ id, ...payload }: AdminAccountUpdateRequest & { id: number }) =>
      updateAdminAccount(id, payload),
    onSuccess: invalidate,
  });
};
