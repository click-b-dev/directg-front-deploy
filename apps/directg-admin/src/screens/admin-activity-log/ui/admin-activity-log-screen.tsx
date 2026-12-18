import { useEffect } from "react";
import {
  ADMIN_ACTIVITY_LOG_PAGE_SIZE,
  useAdminActivityLogAdmins,
  useAdminActivityLogList,
  type AdminActivityLogItem,
  type AdminActivityLogSearch,
} from "@entities/admin-activity-log";
import { toMysqlDateTime } from "@shared/lib/datetime";
import { mbStrimwidth } from "@shared/lib/mb-strimwidth";

// legacy site/admin_activity_log.php (docs/migration/admin/site/admin-activity-log.md).
// 99 진입 가드는 라우트에서 처리.

const BASE_PATH = "/site/admin_activity_log";
const PAGE_BLOCK = 10;

const METHOD_BADGE: Record<string, string> = {
  GET: "bg-secondary",
  POST: "bg-primary",
  PUT: "bg-info",
  DELETE: "bg-danger",
};

// legacy page_url(): 비어 있지 않은 필터(선언 순서) + page.
const FILTER_KEYS = [
  "sdate",
  "edate",
  "admin_id",
  "method",
  "mode",
  "keyword",
  "show_self",
] as const;

const pageUrl = (page: number, search: AdminActivityLogSearch) => {
  const query = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    if (search[key] !== "") query.set(key, search[key]);
  }
  query.set("page", String(page));
  return `?${query.toString()}`;
};

const formatNumber = (value: number) => value.toLocaleString("en-US");

const AdminCell = ({ row }: { row: AdminActivityLogItem }) => (
  <td className="text-center">
    {row.adminId}
    {row.adminName ? (
      <>
        <br />
        <small className="text-muted">{row.adminName}</small>
      </>
    ) : null}
    {row.adminLevel !== null && (
      <>
        {" "}
        <span className="badge bg-dark fw-normal">Lv{row.adminLevel}</span>
      </>
    )}
  </td>
);

type PaginationNavProps = {
  page: number;
  totalPages: number;
  search: AdminActivityLogSearch;
};

// legacy 화면 전용 페이지네이션(« ‹ 블록 10 › »).
const PaginationNav = ({ page, totalPages, search }: PaginationNavProps) => {
  const start = Math.floor((page - 1) / PAGE_BLOCK) * PAGE_BLOCK + 1;
  const end = Math.min(start + PAGE_BLOCK - 1, totalPages);
  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  const isFirst = page <= 1;
  const isLast = page >= totalPages;

  return (
    <nav className="mt-3">
      <ul className="pagination pagination-sm justify-content-center mb-0">
        <li className={`page-item ${isFirst ? "disabled" : ""}`}>
          <a className="page-link" href={pageUrl(1, search)}>
            «
          </a>
        </li>
        <li className={`page-item ${isFirst ? "disabled" : ""}`}>
          <a className="page-link" href={pageUrl(Math.max(1, page - 1), search)}>
            ‹
          </a>
        </li>
        {pages.map((p) => (
          <li key={p} className={`page-item ${p === page ? "active" : ""}`}>
            <a className="page-link" href={pageUrl(p, search)}>
              {p}
            </a>
          </li>
        ))}
        <li className={`page-item ${isLast ? "disabled" : ""}`}>
          <a className="page-link" href={pageUrl(Math.min(totalPages, page + 1), search)}>
            ›
          </a>
        </li>
        <li className={`page-item ${isLast ? "disabled" : ""}`}>
          <a className="page-link" href={pageUrl(totalPages, search)}>
            »
          </a>
        </li>
      </ul>
    </nav>
  );
};

export const AdminActivityLogScreen = (search: AdminActivityLogSearch) => {
  useEffect(() => {
    document.title = "관리자 활동 로그";
  }, []);

  const listQuery = useAdminActivityLogList(search);
  const adminsQuery = useAdminActivityLogAdmins();

  // legacy는 서버에서 다 읽은 뒤 한 번에 출력한다.
  if (!listQuery.isSuccess || !adminsQuery.isSuccess) return null;

  const { totalCount, content: rows } = listQuery.data;
  // legacy: total_pages = max(1, ceil(총건수/50)), page는 1~total_pages로 보정.
  const totalPages = Math.max(1, Math.ceil(totalCount / ADMIN_ACTIVITY_LOG_PAGE_SIZE));
  const page = Math.min(search.page, totalPages);

  return (
    <>
      <div className="row">
        <div className="col-12">
          <div className="page-title-box">
            <div className="page-title-right">
              <ol className="breadcrumb m-0">
                <li className="breadcrumb-item">
                  <a href="#" onClick={(event) => event.preventDefault()}>
                    홈
                  </a>
                </li>
                <li className="breadcrumb-item">
                  <a href="#" onClick={(event) => event.preventDefault()}>
                    사이트
                  </a>
                </li>
                <li className="breadcrumb-item active">관리자 활동 로그</li>
              </ol>
            </div>
            <h4 className="page-title">
              관리자 활동 로그 <small className="text-muted">관리자 전수 행동 기록</small>
            </h4>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              {/* 검색 필터 */}
              <form method="get" className="row g-2 align-items-end mb-3">
                <div className="col-auto">
                  <label className="form-label mb-1 font-12">기간</label>
                  <div className="input-group input-group-sm">
                    <input
                      type="date"
                      className="form-control"
                      name="sdate"
                      defaultValue={search.sdate}
                    />
                    <span className="input-group-text">~</span>
                    <input
                      type="date"
                      className="form-control"
                      name="edate"
                      defaultValue={search.edate}
                    />
                  </div>
                </div>
                <div className="col-auto">
                  <label className="form-label mb-1 font-12">관리자</label>
                  <select
                    name="admin_id"
                    className="form-select form-select-sm"
                    defaultValue={search.admin_id}
                  >
                    <option value="">전체</option>
                    {adminsQuery.data.map((admin) => (
                      <option key={admin.adminId} value={admin.adminId}>
                        {admin.adminId}
                        {admin.adminName ? ` (${admin.adminName})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-auto">
                  <label className="form-label mb-1 font-12">Method</label>
                  <select
                    name="method"
                    className="form-select form-select-sm"
                    defaultValue={search.method}
                  >
                    <option value="">전체</option>
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                  </select>
                </div>
                <div className="col-auto">
                  <label className="form-label mb-1 font-12">mode</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="mode"
                    defaultValue={search.mode}
                    placeholder="예: order_reject"
                  />
                </div>
                <div className="col-auto">
                  <label className="form-label mb-1 font-12">검색어(url·params·ip)</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="keyword"
                    defaultValue={search.keyword}
                    placeholder="키워드"
                  />
                </div>
                <div className="col-auto">
                  <div className="form-check mt-1">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="show_self"
                      name="show_self"
                      value="1"
                      defaultChecked={search.show_self === "1"}
                    />
                    <label className="form-check-label font-12" htmlFor="show_self">
                      로그 열람기록 포함
                    </label>
                  </div>
                </div>
                <div className="col-auto">
                  <button type="submit" className="btn btn-sm btn-primary shadow-none">
                    검색
                  </button>{" "}
                  <a href={BASE_PATH} className="btn btn-sm btn-light shadow-none">
                    초기화
                  </a>
                </div>
              </form>

              <div className="d-flex justify-content-between align-items-center mb-2">
                <div>
                  총 <b className="text-primary">{formatNumber(totalCount)}</b>건{" "}
                  <span className="text-muted font-12">
                    ({formatNumber(page)}/{formatNumber(totalPages)} 페이지)
                  </span>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-bordered table-sm table-hover align-middle mb-0 font-12">
                  <thead className="table-light">
                    <tr>
                      <th className="text-center" style={{ width: "140px" }}>
                        일시
                      </th>
                      <th className="text-center" style={{ width: "130px" }}>
                        관리자
                      </th>
                      <th className="text-center" style={{ width: "110px" }}>
                        IP
                      </th>
                      <th className="text-center" style={{ width: "56px" }}>
                        Method
                      </th>
                      <th className="text-center" style={{ width: "110px" }}>
                        메뉴
                      </th>
                      <th style={{ width: "240px" }}>행동</th>
                      <th>URL</th>
                      <th>params</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length > 0 ? (
                      rows.map((row) => (
                        <tr key={row.id}>
                          <td className="text-center text-nowrap">
                            {row.regDate ? toMysqlDateTime(row.regDate) : ""}
                          </td>
                          <AdminCell row={row} />
                          <td className="text-center text-nowrap">{row.ip}</td>
                          <td className="text-center">
                            <span
                              className={`badge ${METHOD_BADGE[row.method] ?? "bg-secondary"} fw-normal`}
                            >
                              {row.method}
                            </span>
                          </td>
                          <td className="text-center">
                            {row.menuName ? row.menuName : <span className="text-muted">-</span>}
                          </td>
                          <td>{row.actionSummary}</td>
                          <td className="text-break">{row.url}</td>
                          <td className="text-break">
                            <span title={row.params ?? ""}>
                              {mbStrimwidth(row.params ?? "", 120, "…")}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="text-center text-muted py-3">
                          기록이 없습니다.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <PaginationNav page={page} totalPages={totalPages} search={search} />
              )}

              <p className="font-12 text-muted mt-2 mb-0">
                ※ 관리자 모든 요청(조회 포함)이 기록됩니다. params 는 민감필드 마스킹·길이제한된
                스냅샷입니다. 메뉴명은 현재 메뉴 설정 기준으로 표시됩니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
