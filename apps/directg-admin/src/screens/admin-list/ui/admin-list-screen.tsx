import { useEffect } from "react";
import {
  toAdminAccountErrorMessage,
  useAdminAccountList,
  useUpdateAdminAccountStatus,
  type AdminAccountListItem,
  type AdminAccountStatus,
} from "@entities/admin-account";
import { useAuthSession } from "@shared/lib/auth/provider";
import { toMysqlDateTime } from "@shared/lib/datetime";

// legacy site/admin_list.php + admin_ps.php mode=status
// (docs/migration/admin/site/admin-list.md). 99 진입 가드는 라우트에서 처리.

const LIST_PATH = "/site/admin_list";
const FORM_PATH = "/site/admin_form";

const levelBadgeClass = (level: number | null) => {
  if (level === 99) return "badge bg-danger";
  if (level === 1) return "badge bg-secondary";
  return "badge bg-info";
};

// legacy $id_count — 현재 목록(검색 결과) 안에서 같은 아이디 개수.
const countAdminIds = (rows: AdminAccountListItem[]) =>
  rows.reduce<Record<string, number>>((counts, row) => {
    counts[row.adminId] = (counts[row.adminId] ?? 0) + 1;
    return counts;
  }, {});

type AdminListScreenProps = {
  searchKeyword: string;
};

export const AdminListScreen = ({ searchKeyword }: AdminListScreenProps) => {
  useEffect(() => {
    document.title = "관리자 계정 관리";
  }, []);

  const { session } = useAuthSession();
  const { data: admins } = useAdminAccountList(searchKeyword);
  const statusMutation = useUpdateAdminAccountStatus();

  const idCount = countAdminIds(admins ?? []);
  const myAdminId = session?.user?.id;

  // legacy .btn_status — 성공은 빈 응답이라 alert 없이 재조회.
  const handleStatusChange = (row: AdminAccountListItem, status: AdminAccountStatus) => {
    const label = status === "y" ? "사용" : "중지";
    if (!window.confirm(`[${row.adminId}] 계정을 ${label} 상태로 변경하시겠습니까?`)) return;

    statusMutation.mutate(
      { id: row.id, status },
      { onError: (error) => window.alert(toAdminAccountErrorMessage(error)) },
    );
  };

  return (
    <>
      {/* start page title */}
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
                <li className="breadcrumb-item active">관리자 계정 관리</li>
              </ol>
            </div>
            <h4 className="page-title">관리자 계정 관리</h4>
          </div>
        </div>
      </div>
      {/* end page title */}

      <div className="card">
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-6">
              <form method="get" action={LIST_PATH} className="d-flex">
                <input
                  type="text"
                  className="form-control me-2"
                  name="search_keyword"
                  defaultValue={searchKeyword}
                  placeholder="아이디 또는 이름"
                />
                <button type="submit" className="btn btn-secondary text-nowrap">
                  검색
                </button>
              </form>
            </div>
            <div className="col-md-6 text-end">
              <a href={FORM_PATH} className="btn btn-primary">
                관리자 등록
              </a>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-bordered table-hover mb-0">
              <thead className="table-light">
                <tr className="text-center">
                  <th>번호</th>
                  <th>아이디</th>
                  <th>이름</th>
                  <th>연락처</th>
                  <th>권한</th>
                  <th>상태</th>
                  <th>최종 로그인</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {admins?.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-4">
                      등록된 관리자가 없습니다.
                    </td>
                  </tr>
                )}
                {admins?.map((row) => (
                  <tr key={row.id} className="text-center">
                    <td>{row.id}</td>
                    <td className="text-start">
                      {row.adminId}
                      {(idCount[row.adminId] ?? 0) > 1 && (
                        <>
                          {" "}
                          <span
                            className="badge bg-danger"
                            title="같은 아이디가 2개 이상 등록되어 있습니다. 로그인 시 어느 계정으로 붙을지 불확실합니다."
                          >
                            아이디 중복
                          </span>
                        </>
                      )}
                    </td>
                    <td>{row.adminName}</td>
                    <td>{row.phoneNumber}</td>
                    <td>
                      <span className={levelBadgeClass(row.adminLevel)}>{row.adminLevelName}</span>
                    </td>
                    <td>
                      {row.status === "y" ? (
                        <span className="text-success fw-bold">사용</span>
                      ) : (
                        <span className="text-danger fw-bold">중지</span>
                      )}
                    </td>
                    <td>{row.lastLoginAt ? toMysqlDateTime(row.lastLoginAt) : "-"}</td>
                    <td>
                      <a
                        href={`${FORM_PATH}?idx=${row.id}`}
                        className="btn btn-sm btn-outline-primary"
                      >
                        수정
                      </a>{" "}
                      {row.adminId !== myAdminId ? (
                        row.status === "y" ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger btn_status"
                            onClick={() => handleStatusChange(row, "0")}
                          >
                            중지
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success btn_status"
                            onClick={() => handleStatusChange(row, "y")}
                          >
                            사용
                          </button>
                        )
                      ) : (
                        <span className="badge bg-light text-dark">본인</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="alert alert-secondary mt-3 mb-0">
            <div className="fw-bold mb-1">권한 안내</div>
            <div>
              · <span className="fw-bold">최고 관리자(99)</span> — 전체 기능. 퍼블리셔 코드 수정, 이
              화면 접근 가능
            </div>
            <div>
              · <span className="fw-bold">일반 관리자(10)</span> — 기본 관리 기능
            </div>
            <div>
              · <span className="fw-bold">상품조회 전용(1)</span> — 로그인 시 디지털상품 목록으로
              이동, 상단메뉴가 상품 관련으로 제한됨
            </div>
            <div className="mt-2">
              계정은 삭제하지 않고 <span className="fw-bold">중지</span>로 관리합니다. 중지된 계정은
              로그인할 수 없습니다.
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
