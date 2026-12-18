import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clearMenuAuth, fetchMenuAuthList, saveMenuAuth } from "./fetcher";
import { isLegacyTextResponseError } from "../lib/error-messages";
import type { MenuAuthSaveRequest } from "../model/types";

const MENU_AUTH_KEY = ["admin", "menu-auths"] as const;

export const menuAuthListQueryKey = () => [...MENU_AUTH_KEY, "list"] as const;

export const useMenuAuthList = () =>
  useQuery({
    queryKey: menuAuthListQueryKey(),
    queryFn: fetchMenuAuthList,
  });

// legacy save: 성공이면 msg 후 admin_auth.php 재진입 = 재조회. 실패(msg -1)는 뒤로 = 재조회 없음.
export const useSaveMenuAuth = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ adminLevel, ...payload }: MenuAuthSaveRequest & { adminLevel: number }) =>
      saveMenuAuth(adminLevel, payload),
    // alert를 먼저 띄우도록 재조회를 기다리지 않는다(legacy: alert 후 재진입).
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MENU_AUTH_KEY });
    },
  });
};

// legacy clear(ajax): 텍스트 응답이면 성공·오류 모두 reload, HTTP 실패면 reload 없음.
export const useClearMenuAuth = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (adminLevel: number) => clearMenuAuth(adminLevel),
    onSettled: (_data, error) => {
      if (!error || isLegacyTextResponseError(error)) {
        void queryClient.invalidateQueries({ queryKey: MENU_AUTH_KEY });
      }
    },
  });
};
