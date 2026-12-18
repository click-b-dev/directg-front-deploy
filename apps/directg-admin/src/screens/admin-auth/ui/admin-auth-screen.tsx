import { useState, type FormEvent } from "react";
import {
  MENU_AUTH_TYPE_OPTIONS,
  toMenuAuthErrorMessage,
  useClearMenuAuth,
  useMenuAuthList,
  useSaveMenuAuth,
  type MenuAuthLevel,
  type MenuAuthMenu,
} from "@entities/menu-auth";

// legacy site/admin_auth.php + admin_auth_ps.php (docs/migration/admin/site/admin-auth.md).
// 99 진입 가드는 라우트에서 처리.

const AUTH_WRITE = "W";
const AUTH_NONE = "N";

type LevelCardProps = { level: MenuAuthLevel; menus: MenuAuthMenu[] };

const LevelCard = ({ level, menus }: LevelCardProps) => {
  const saveMutation = useSaveMenuAuth();
  const clearMutation = useClearMenuAuth();
  // 설정이 없는 등급은 제한 없는 상태이므로 기본은 '사용'
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const current = new Map(level.auths.map((auth) => [auth.menuCode, auth.authType]));
    return Object.fromEntries(
      menus.map((menu) => [
        menu.menuCode,
        (level.hasSetting && current.get(menu.menuCode)) || AUTH_WRITE,
      ]),
    );
  });

  // legacy .btn_set_all — 이 카드의 select만 바꾼다(저장 안 함).
  const setAll = (authType: string) =>
    setSelected(Object.fromEntries(menus.map((menu) => [menu.menuCode, authType])));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saveMutation.isPending) return;
    const values = menus.map((menu) => selected[menu.menuCode]);
    const total = values.length;
    const hidden = values.filter((value) => value === AUTH_NONE).length;
    if (
      total > 0 &&
      total === hidden &&
      !window.confirm(
        "모든 메뉴가 숨김입니다.\n이 등급의 관리자는 상단메뉴가 비어 보입니다.\n계속하시겠습니까?",
      )
    ) {
      return;
    }
    saveMutation.mutate(
      { adminLevel: level.adminLevel, auths: selected },
      {
        // legacy msg("저장되었습니다.","admin_auth.php") — 페이지를 새로 연다.
        onSuccess: () => {
          window.alert("저장되었습니다.");
          window.scrollTo(0, 0);
        },
        onError: (error) => window.alert(toMenuAuthErrorMessage(error)),
      },
    );
  };

  // legacy .btn_clear (ajax)
  const handleClear = () => {
    if (
      !window.confirm(
        `[${level.levelName}] 등급의 권한 설정을 모두 삭제합니다.\n삭제하면 이 등급은 다시 전체 메뉴를 사용할 수 있게 됩니다.\n계속하시겠습니까?`,
      )
    ) {
      return;
    }
    clearMutation.mutate(level.adminLevel, {
      onError: (error) => window.alert(toMenuAuthErrorMessage(error)),
    });
  };

  return (
    <div className="card">
      <div className="card-header bg-light d-flex justify-content-between align-items-center">
        <h5 className="mb-0">
          {level.levelName} <span className="text-muted">({level.adminLevel})</span>
        </h5>
        {level.hasSetting ? (
          <span className="badge bg-primary">설정 있음 — 체크 해제된 메뉴는 숨겨집니다</span>
        ) : (
          <span className="badge bg-secondary">설정 없음 — 현재 전체 허용</span>
        )}
      </div>
      <div className="card-body">
        <form method="post" className="auth-form" onSubmit={handleSubmit}>
          <div className="row g-2 mb-3">
            {menus.map((menu) => (
              <div key={menu.menuCode} className="col-6 col-md-4 col-lg-3">
                <div className="border rounded p-2">
                  <div className="fw-bold mb-1">{menu.menuName}</div>
                  <select
                    className="form-select form-select-sm auth-select"
                    name={`auth[${menu.menuCode}]`}
                    data-level={level.adminLevel}
                    value={selected[menu.menuCode]}
                    onChange={(event) =>
                      setSelected((prev) => ({ ...prev, [menu.menuCode]: event.target.value }))
                    }
                  >
                    {MENU_AUTH_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="d-flex justify-content-between">
            <div>
              <button
                type="button"
                className="btn btn-outline-secondary btn_set_all"
                onClick={() => setAll("W")}
              >
                전체 사용
              </button>{" "}
              <button
                type="button"
                className="btn btn-outline-secondary btn_set_all"
                onClick={() => setAll("R")}
              >
                전체 조회만
              </button>{" "}
              <button
                type="button"
                className="btn btn-outline-secondary btn_set_all"
                onClick={() => setAll("N")}
              >
                전체 숨김
              </button>
            </div>
            <div>
              {level.hasSetting && (
                <>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn_clear"
                    onClick={handleClear}
                  >
                    설정 초기화
                  </button>{" "}
                </>
              )}
              <button type="submit" className="btn btn-primary">
                저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AdminAuthScreen = () => {
  const query = useMenuAuthList();
  if (!query.isSuccess) return null;
  const { menus, levels } = query.data;

  return (
    <div className="container-fluid">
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
                <li className="breadcrumb-item active">메뉴 접근권한</li>
              </ol>
            </div>
            <h4 className="page-title">메뉴 접근권한</h4>
          </div>
        </div>
      </div>

      <div className="alert alert-warning">
        <div className="fw-bold mb-1">설정 전 확인</div>
        <div className="mb-2">
          <span className="badge bg-success">사용</span> 제한 없음{" \u00a0 "}
          <span className="badge bg-warning text-dark">조회만</span> 메뉴는 보이되 등록·수정·삭제
          버튼을 숨김{" \u00a0 "}
          <span className="badge bg-secondary">숨김</span> 상단메뉴에서 안 보임
        </div>
        <div>
          · <span className="fw-bold">화면 표시만</span> 제어합니다. 접근 자체를 막지는 않으므로,
          URL을 직접 입력하면 해당 페이지는 열립니다.
        </div>
        <div>
          · <span className="fw-bold">최고 관리자(99)</span>는 이 설정과 무관하게 항상 전부
          사용합니다.
        </div>
        <div>
          · 등급에 <span className="fw-bold">설정이 하나도 없으면 전부 사용</span>입니다. 아래에서
          저장하는 순간부터 적용됩니다.
        </div>
        <div>
          · 되돌리려면 해당 등급의 <span className="fw-bold">[설정 초기화]</span>를 누르면 즉시 제한
          없는 상태로 돌아갑니다.
        </div>
        <div className="mt-2 text-danger">
          · <span className="fw-bold">상품조회 전용(1)</span> 등급은 아직 기존 하드코딩도 함께
          적용됩니다. 상품 메뉴를 <span className="fw-bold">사용</span>으로 바꿔도 등록·수정 버튼은
          계속 숨겨집니다.
        </div>
      </div>

      {levels.map((level) => (
        // 재조회(저장·초기화 후)마다 select를 서버 값으로 되돌린다(legacy 페이지 재로딩).
        <LevelCard key={`${level.adminLevel}-${query.dataUpdatedAt}`} level={level} menus={menus} />
      ))}
    </div>
  );
};
