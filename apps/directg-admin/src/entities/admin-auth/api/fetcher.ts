import { apiClient } from "@shared/api/client";
import { unwrapEnvelope, type AppResponse } from "@shared/api/envelope";
import type {
  AdminLoginRequest,
  AdminLoginResponse,
  AdminPasswordChangeRequest,
  AdminPasswordStatus,
  AdminRole,
} from "../model/types";

// 401/403은 ky HTTPError로 throw되지만 본문이 {success:false, code, message} envelope이므로
// 호출측이 분기할 수 있게 본문을 그대로 반환한다. envelope이 아닌 에러(네트워크/5xx 등)는 rethrow.
export const adminLogin = async (payload: AdminLoginRequest): Promise<AdminLoginResponse> => {
  try {
    return await apiClient.post<AdminLoginResponse>("/admin/login", payload);
  } catch (error) {
    // ky v2: 에러 시 본문이 error.data에 담긴다(response.json() 사용 불가).
    const httpError = error as { response?: Response; data?: unknown } | null;
    const status = httpError?.response?.status;
    const body = httpError?.data as AdminLoginResponse | null | undefined;
    if ((status === 401 || status === 403) && body && body.success === false) return body;
    throw error;
  }
};

// 기존 화면 가드(use-super-admin 등)는 legacy admin_level 문자열("99"/"1") 비교이므로,
// 서버 role enum을 session.user.role로 옮길 때 변환한다.
// TODO(백엔드 확인): legacy "1"(상품뷰어)에 대응하는 role 미확정 → 매핑 없음.
export const toSessionRole = (role: AdminRole): string => (role === "SUPER_ADMIN" ? "99" : role);

// 연동 요청서 2절: 로그아웃 API는 없다 — 호출측이 토큰(로컬 세션)만 삭제한다.

// legacy admin_pwd_change.php의 $need_change(AdminMember::needPasswordChange) 등가.
export const fetchPasswordStatus = () =>
  unwrapEnvelope(apiClient.get<AppResponse<AdminPasswordStatus>>("/admin/me/password-status"));

// legacy admin_pwd_change_ps.php — 변경 후에도 기존 토큰 그대로 사용.
export const changeAdminPassword = (payload: AdminPasswordChangeRequest) =>
  unwrapEnvelope(apiClient.put<AppResponse<null>>("/admin/me/password", payload));
