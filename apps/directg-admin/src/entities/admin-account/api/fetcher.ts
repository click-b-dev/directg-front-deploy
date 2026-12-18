import { apiClient } from "@shared/api/client";
import { unwrapEnvelope, type AppResponse } from "@shared/api/envelope";
import {
  ADMIN_CREATE_ERRORS,
  ADMIN_DETAIL_ERRORS,
  ADMIN_STATUS_ERRORS,
  ADMIN_UPDATE_ERRORS,
} from "../lib/error-messages";
import type {
  AdminAccountCreateRequest,
  AdminAccountCreateResponse,
  AdminAccountDetail,
  AdminAccountUpdateRequest,
  AdminAccountListItem,
  AdminAccountStatus,
  AdminAccountStatusUpdateResponse,
} from "../model/types";

// legacy getAdminList — 비페이징, 아이디·이름 부분일치.
export const fetchAdminAccountList = (keyword: string) =>
  unwrapEnvelope(
    apiClient.get<AppResponse<AdminAccountListItem[]>>("/admin/admins", {
      searchParams: keyword === "" ? {} : { keyword },
    }),
  );

// legacy admin_ps.php mode=status
export const updateAdminAccountStatus = (id: number, status: AdminAccountStatus) =>
  unwrapEnvelope(
    apiClient.patch<AppResponse<AdminAccountStatusUpdateResponse>>(`/admin/admins/${id}/status`, {
      status,
    }),
    ADMIN_STATUS_ERRORS,
  );

// legacy getAdmin — 비밀번호 제외.
export const fetchAdminAccountDetail = (id: number) =>
  unwrapEnvelope(
    apiClient.get<AppResponse<AdminAccountDetail>>(`/admin/admins/${id}`),
    ADMIN_DETAIL_ERRORS,
  );

// legacy admin_ps.php mode=register
export const createAdminAccount = (payload: AdminAccountCreateRequest) =>
  unwrapEnvelope(
    apiClient.post<AppResponse<AdminAccountCreateResponse>>("/admin/admins", payload),
    ADMIN_CREATE_ERRORS,
  );

// legacy admin_ps.php mode=modify
export const updateAdminAccount = (id: number, payload: AdminAccountUpdateRequest) =>
  unwrapEnvelope(
    apiClient.put<AppResponse<AdminAccountDetail>>(`/admin/admins/${id}`, payload),
    ADMIN_UPDATE_ERRORS,
  );
