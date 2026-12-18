// swagger: POST /api/admin/login (https://directg-classic-api.clickb.co.kr/swagger-ui/index.html)
export type AdminRole = "MEMBER" | "ADMIN" | "SUPER_ADMIN" | "PUBLISHER" | "CODE";

export type AdminLoginRequest = {
  loginId: string;
  password: string;
};

export type AdminLoginContent = {
  accessToken: string;
  loginId: string;
  name: string;
  role: AdminRole;
  /** 옛 해시 계정이면 true — 비밀번호 변경 전에는 다른 API가 403 PASSWORD_CHANGE_REQUIRED. */
  passwordChangeRequired?: boolean;
};

import type { AppResponse } from "@shared/api/envelope";

export type AdminLoginResponse = AppResponse<AdminLoginContent>;

// PUT /api/admin/me/password — 연동 요청서: 현재 비밀번호는 기존 화면에 없던 항목.
export type AdminPasswordChangeRequest = {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
};

// GET /api/admin/me/password-status
export type AdminPasswordStatus = {
  passwordChangeRequired: boolean;
};
