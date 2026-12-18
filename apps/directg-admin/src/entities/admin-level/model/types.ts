// swagger: /api/admin/admin-levels (https://directg-classic-api.clickb.co.kr/swagger-ui/index.html)
// legacy tbl_admin_level + 등급별 tbl_admin 사용 계정 수.

// legacy $RESERVED_LEVEL — 최고관리자 등급. 추가·삭제 불가.
export const RESERVED_ADMIN_LEVEL = 99;

export type AdminLevelListItem = {
  level: number;
  levelName: string;
  sort: number;
  adminCount: number;
  regDate: string | null;
  updateDate: string | null;
  deletable: boolean;
};

export type AdminLevelCreateRequest = {
  level: number;
  levelName: string;
  sort: number;
};

export type AdminLevelCreateResponse = {
  level: number;
  levelName: string;
  sort: number;
};

export type AdminLevelUpdateRequest = {
  levelName: string;
  sort: number;
};

export type AdminLevelUpdateResponse = {
  level: number;
  levelName: string;
  sort: number;
  updateDate: string | null;
};
