// swagger: /api/admin/admins (https://directg-classic-api.clickb.co.kr/swagger-ui/index.html)
// legacy tbl_admin (구 DB directgames).

export type AdminAccountListItem = {
  id: number;
  adminId: string;
  adminName: string;
  phoneNumber: string | null;
  adminLevel: number | null;
  adminLevelName: string;
  status: string;
  active: boolean;
  duplicatedId: boolean;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  self: boolean;
};

// legacy admin_ps.php mode=status — "y"(사용) 외에는 "0"(중지)으로 저장.
export type AdminAccountStatus = "y" | "0";

export type AdminAccountStatusUpdateResponse = {
  id: number;
  status: string;
  active: boolean;
};

export type AdminAccountDetail = {
  id: number;
  adminId: string;
  adminName: string;
  phoneNumber: string | null;
  adminLevel: number | null;
  adminLevelName: string;
  status: string;
  active: boolean;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  registeredAt: string | null;
  self: boolean;
};

export type AdminAccountCreateRequest = {
  adminId: string;
  password: string;
  adminName: string;
  phoneNumber: string;
  adminLevel: number;
  status: string;
};

export type AdminAccountCreateResponse = {
  id: number;
};

// password는 입력했을 때만 보낸다(legacy: 비워두면 기존 비밀번호 유지).
export type AdminAccountUpdateRequest = {
  adminName: string;
  phoneNumber: string;
  adminLevel: number;
  status: string;
  password?: string;
};
