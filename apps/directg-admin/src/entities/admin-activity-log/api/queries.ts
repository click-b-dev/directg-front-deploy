import { useQuery } from "@tanstack/react-query";
import { fetchAdminActivityLogAdmins, fetchAdminActivityLogList } from "./fetcher";
import type { AdminActivityLogSearch } from "../model/types";

const ADMIN_ACTIVITY_LOG_KEY = ["admin", "activity-logs"] as const;

export const adminActivityLogListQueryKey = (search: AdminActivityLogSearch) =>
  [...ADMIN_ACTIVITY_LOG_KEY, "list", search] as const;

export const useAdminActivityLogList = (search: AdminActivityLogSearch) =>
  useQuery({
    queryKey: adminActivityLogListQueryKey(search),
    queryFn: () => fetchAdminActivityLogList(search),
  });

export const useAdminActivityLogAdmins = () =>
  useQuery({
    queryKey: [...ADMIN_ACTIVITY_LOG_KEY, "admins"] as const,
    queryFn: fetchAdminActivityLogAdmins,
  });
