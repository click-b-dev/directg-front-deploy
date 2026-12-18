import { useMutation, useQuery } from "@tanstack/react-query";
import { changeAdminPassword, fetchPasswordStatus } from "./fetcher";
import type { AdminPasswordChangeRequest } from "../model/types";

// legacy admin_pwd_change.php는 진입할 때마다 DB로 판정한다 — 캐시하지 않는다.
export const usePasswordStatus = () =>
  useQuery({
    queryKey: ["admin", "me", "password-status"],
    queryFn: fetchPasswordStatus,
    gcTime: 0,
    retry: false,
  });

export const useChangeAdminPassword = () =>
  useMutation({
    mutationFn: (payload: AdminPasswordChangeRequest) => changeAdminPassword(payload),
  });
