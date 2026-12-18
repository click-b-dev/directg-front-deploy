// swagger: /api/admin/activity-logs (https://directg-classic-api.clickb.co.kr/swagger-ui/index.html)
// legacy tbl_admin_activity_log (구 DB directgames).

// legacy 쿼리 이름 그대로(sdate/edate/admin_id/method/mode/keyword/show_self/page).
export type AdminActivityLogSearch = {
  sdate: string;
  edate: string;
  admin_id: string;
  method: string;
  mode: string;
  keyword: string;
  show_self: string;
  page: number;
};

export type AdminActivityLogItem = {
  id: number;
  regDate: string | null;
  adminId: string;
  adminName: string | null;
  adminLevel: number | null;
  ip: string | null;
  method: string;
  menuName: string | null;
  actionSummary: string;
  url: string;
  params: string | null;
};

export type AdminActivityLogPage = {
  totalPage: number;
  currentPage: number;
  totalCount: number;
  currentCount: number;
  content: AdminActivityLogItem[];
  hasNext: boolean;
  hasPrevious: boolean;
};

export type AdminActivityLogAdmin = {
  adminId: string;
  adminName: string | null;
};
