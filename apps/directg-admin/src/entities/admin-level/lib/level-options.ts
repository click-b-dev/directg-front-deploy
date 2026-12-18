import { RESERVED_ADMIN_LEVEL, type AdminLevelListItem } from "../model/types";

export type AdminLevelOption = { level: number; levelName: string };

// legacy AdminMember::adminLevelList() — 데이터가 없거나 조회 실패 시 기본 3등급.
const DEFAULT_ADMIN_LEVEL_OPTIONS: readonly AdminLevelOption[] = [
  { level: 1, levelName: "상품조회 전용" },
  { level: 10, levelName: "일반 관리자" },
  { level: RESERVED_ADMIN_LEVEL, levelName: "최고 관리자" },
];

// legacy adminLevelList(): tbl_admin_level(sort, level 순) → 비면 기본 3등급 → 99가 없으면 "최고 관리자" 추가.
// 등급 관리 화면(getAdminLevelRows)과 달리 계정 폼의 권한 선택지·등급명은 이 보정을 거친다.
export const toAdminLevelOptions = (rows: AdminLevelListItem[] | undefined): AdminLevelOption[] => {
  const options = rows?.length
    ? rows.map(({ level, levelName }) => ({ level, levelName }))
    : [...DEFAULT_ADMIN_LEVEL_OPTIONS];
  if (!options.some((option) => option.level === RESERVED_ADMIN_LEVEL)) {
    options.push({ level: RESERVED_ADMIN_LEVEL, levelName: "최고 관리자" });
  }
  return options;
};
