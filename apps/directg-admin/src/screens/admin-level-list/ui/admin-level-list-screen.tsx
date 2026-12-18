import { useEffect, useState, type FormEvent } from "react";
import {
  RESERVED_ADMIN_LEVEL,
  toAdminLevelErrorMessage,
  toLegacyInt,
  useAdminLevelList,
  useCreateAdminLevel,
  useDeleteAdminLevel,
  useUpdateAdminLevel,
  type AdminLevelListItem,
} from "@entities/admin-level";

// legacy site/admin_level_list.php + admin_level_ps.php
// (docs/migration/admin/site/admin-level-list.md). 99 진입 가드는 라우트에서 처리.

const INITIAL_SORT = "50";

const AdminLevelRow = ({ item }: { item: AdminLevelListItem }) => {
  const [levelName, setLevelName] = useState(item.levelName);
  const [sort, setSort] = useState(String(item.sort));
  const updateMutation = useUpdateAdminLevel();
  const deleteMutation = useDeleteAdminLevel();

  const isReserved = item.level === RESERVED_ADMIN_LEVEL;

  // legacy .btn_save — 공백 이름은 요청하지 않는다. 성공 응답(빈 문자열)이면 "저장되었습니다.".
  const handleSave = () => {
    if (levelName.trim() === "") {
      window.alert("등급명을 입력하세요.");
      return;
    }
    updateMutation.mutate(
      { level: item.level, levelName: levelName.trim(), sort: toLegacyInt(sort) },
      {
        onSuccess: () => window.alert("저장되었습니다."),
        onError: (error) => window.alert(toAdminLevelErrorMessage(error)),
      },
    );
  };

  // legacy .btn_del
  const handleDelete = () => {
    if (
      !window.confirm(
        `[${item.levelName}(${item.level})] 등급을 삭제하시겠습니까?\n메뉴 접근권한에 저장된 이 등급의 설정도 함께 정리됩니다.`,
      )
    ) {
      return;
    }
    deleteMutation.mutate(
      { level: item.level, adminCount: item.adminCount },
      {
        onSuccess: () => window.alert("삭제되었습니다."),
        onError: (error) => window.alert(toAdminLevelErrorMessage(error)),
      },
    );
  };

  return (
    <tr className="text-center align-middle">
      <td className="fw-bold">
        {item.level}
        {isReserved && (
          <>
            {" "}
            <span className="badge bg-danger">최고관리자</span>
          </>
        )}
      </td>
      <td className="text-start">
        <input
          type="text"
          className="form-control form-control-sm lvl_name"
          data-level={item.level}
          value={levelName}
          maxLength={50}
          onChange={(event) => setLevelName(event.target.value)}
        />
      </td>
      <td>
        <input
          type="number"
          className="form-control form-control-sm lvl_sort"
          data-level={item.level}
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        />
      </td>
      <td>
        {item.adminCount > 0 ? (
          <span className="badge bg-info">{item.adminCount} 명</span>
        ) : (
          <span className="text-muted">0</span>
        )}
      </td>
      <td>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary btn_save"
          data-level={item.level}
          onClick={handleSave}
        >
          저장
        </button>
        {!isReserved && item.adminCount === 0 && (
          <>
            {" "}
            <button
              type="button"
              className="btn btn-sm btn-outline-danger btn_del"
              data-level={item.level}
              data-name={item.levelName}
              onClick={handleDelete}
            >
              삭제
            </button>
          </>
        )}
      </td>
    </tr>
  );
};

export const AdminLevelListScreen = () => {
  useEffect(() => {
    document.title = "권한 등급 관리";
  }, []);

  const { data: levels, dataUpdatedAt } = useAdminLevelList();
  const createMutation = useCreateAdminLevel();

  const [newLevel, setNewLevel] = useState("");
  const [newLevelName, setNewLevelName] = useState("");
  const [newSort, setNewSort] = useState(INITIAL_SORT);

  // legacy #frm_add — 브라우저 required/min/max 검증 통과 후 전송.
  // 실패: alert 후 history.go(-1)(입력값 유지), 성공: alert 후 목록 재진입(폼 초기화).
  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const level = toLegacyInt(newLevel);
    if (level < 1 || level > 98 || level === RESERVED_ADMIN_LEVEL) {
      window.alert("등급값은 1~98 사이의 숫자여야 합니다. (99는 최고관리자 예약)");
      return;
    }
    const levelName = newLevelName.trim();
    if (levelName === "") {
      window.alert("등급명을 입력하세요.");
      return;
    }
    createMutation.mutate(
      { level, levelName, sort: toLegacyInt(newSort) },
      {
        onSuccess: () => {
          window.alert("등급이 추가되었습니다.");
          setNewLevel("");
          setNewLevelName("");
          setNewSort(INITIAL_SORT);
        },
        onError: (error) => window.alert(toAdminLevelErrorMessage(error)),
      },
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
                    권한 관리
                  </a>
                </li>
                <li className="breadcrumb-item active">권한 등급 관리</li>
              </ol>
            </div>
            <h4 className="page-title">권한 등급 관리</h4>
          </div>
        </div>
      </div>
      {/* end page title */}

      <div className="alert alert-warning">
        <div className="fw-bold mb-1">안내</div>
        <div>
          · 등급을 추가/수정하면 <span className="fw-bold">권한 관리 &gt; 메뉴 접근권한</span>{" "}
          화면에 해당 등급이 자동으로 나타납니다.
        </div>
        <div>
          · <span className="fw-bold">등급값</span>은 관리자 계정에 부여하는 숫자입니다. 등록 후에는
          변경할 수 없습니다(등급명·정렬만 수정 가능).
        </div>
        <div>
          · <span className="fw-bold">최고 관리자(99)</span>는 항상 전체 권한이며 삭제할 수
          없습니다.
        </div>
        <div>
          · 사용 중인 계정이 있는 등급은 삭제할 수 없습니다. 먼저 해당 계정들의 등급을 바꿔주세요.
        </div>
      </div>

      <div className="card">
        <div className="card-header bg-secondary text-white">
          <h5 className="mb-0">등급 추가</h5>
        </div>
        <div className="card-body">
          <form className="row g-2 align-items-end" id="frm_add" onSubmit={handleCreate}>
            <div className="col-md-2">
              <label className="form-label mb-1">등급값(숫자)</label>
              <input
                type="number"
                className="form-control"
                name="level"
                min={2}
                max={98}
                placeholder="예: 20"
                required
                value={newLevel}
                onChange={(event) => setNewLevel(event.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label mb-1">등급명</label>
              <input
                type="text"
                className="form-control"
                name="level_name"
                maxLength={50}
                placeholder="예: CS 전용"
                required
                value={newLevelName}
                onChange={(event) => setNewLevelName(event.target.value)}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label mb-1">정렬</label>
              <input
                type="number"
                className="form-control"
                name="sort"
                required
                value={newSort}
                onChange={(event) => setNewSort(event.target.value)}
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-primary w-100">
                등급 추가
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-bordered table-hover mb-0">
              <thead className="table-light">
                <tr className="text-center">
                  <th style={{ width: "120px" }}>등급값</th>
                  <th>등급명</th>
                  <th style={{ width: "120px" }}>정렬</th>
                  <th style={{ width: "120px" }}>사용 계정</th>
                  <th style={{ width: "180px" }}>관리</th>
                </tr>
              </thead>
              <tbody>
                {levels?.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-4">
                      등록된 등급이 없습니다.
                    </td>
                  </tr>
                )}
                {/* legacy는 처리 후 reload — 재조회 시 행 입력값을 서버 값으로 되돌린다(key에 조회 시각). */}
                {levels?.map((item) => (
                  <AdminLevelRow key={`${item.level}-${dataUpdatedAt}`} item={item} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};
