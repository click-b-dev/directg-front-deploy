import { createApiClient, createAuthHooks, type AuthHooks } from "@click-b/api-client";
import { AUTH_LOGIN_PATH, PASSWORD_CHANGE_PATH } from "@shared/config/auth";
import { env } from "@shared/config/env";
import { clearSession, getAccessToken, markPasswordChangeRequired } from "@shared/lib/auth/session";

const normalizePrefix = (value: string) => value.replace(/\/$/, "");

// 모든 요청에 `Authorization: Bearer <JWT>`를 붙인다.
// swagger에 토큰 갱신 API가 없으므로 401(로그인 요청 제외)이면 세션을 파기하고 로그인 화면으로 보낸다.
const authHooks = createAuthHooks(
  {
    getAccessToken,
    refreshToken: () => Promise.reject(new Error("토큰 갱신 API 없음")),
    onRefreshFailure: () => {
      clearSession();
      if (typeof window !== "undefined") window.location.href = AUTH_LOGIN_PATH;
    },
  },
  { excludePaths: ["/admin/login"] },
);

// 연동 요청서 2절: 403 PASSWORD_CHANGE_REQUIRED → 비밀번호 변경 화면으로(토큰 유지).
// legacy lib.php의 admin_pwd_change.php 리다이렉트 등가.
// ky 타입은 앱 의존성이 아니므로 api-client가 내보내는 훅 타입을 쓴다.
const passwordChangeHook: AuthHooks["afterResponse"] = async ({ response }) => {
  if (response.status !== 403 || typeof window === "undefined") return;
  const body = (await response
    .clone()
    .json()
    .catch(() => null)) as { code?: unknown } | null;
  if (body?.code !== "PASSWORD_CHANGE_REQUIRED") return;
  markPasswordChangeRequired(true);
  if (!window.location.pathname.startsWith(PASSWORD_CHANGE_PATH)) {
    window.location.href = PASSWORD_CHANGE_PATH;
  }
};

export const apiClient = createApiClient({
  prefix: normalizePrefix(env.apiBaseUrl),
  hooks: {
    beforeRequest: [authHooks.beforeRequest],
    afterResponse: [authHooks.afterResponse, passwordChangeHook],
  },
});
