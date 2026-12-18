import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  isAdminNotFoundError,
  toAdminAccountErrorMessage,
  useAdminAccountDetail,
  useCreateAdminAccount,
  useUpdateAdminAccount,
  type AdminAccountDetail,
} from "@entities/admin-account";
import {
  RESERVED_ADMIN_LEVEL,
  toAdminLevelOptions,
  useAdminLevelList,
  type AdminLevelOption,
} from "@entities/admin-level";
import { useAuthSession } from "@shared/lib/auth/provider";
import { toMysqlDateTime } from "@shared/lib/datetime";

// legacy site/admin_form.php + admin_ps.php mode=register/modify
// (docs/migration/admin/site/admin-form.md). 99 진입 가드는 라우트에서 처리.

const LIST_PATH = "/site/admin_list";
const NOT_FOUND_MESSAGE = "존재하지 않는 관리자입니다.";
// legacy: 권한이 등급 목록에 없으면(NULL 포함) 일반 관리자(10)를 기본 선택.
const FALLBACK_LEVEL = 10;
const SUPER_ADMIN_CONFIRM =
  "최고 관리자 권한을 부여합니다.\n전체 기능과 관리자 계정 관리까지 사용할 수 있습니다.\n계속하시겠습니까?";

// legacy JS: .replace(/\s/g,"") 후 빈 값 검사.
const isBlank = (value: string) => value.replace(/\s/g, "") === "";

type AdminFormProps = {
  detail: AdminAccountDetail | null;
  levelOptions: AdminLevelOption[];
  myAdminId: string | undefined;
  onDone: () => void;
};

const AdminForm = ({ detail, levelOptions, myAdminId, onDone }: AdminFormProps) => {
  const isModify = detail !== null;
  // legacy $is_self — 본인은 권한/상태를 바꾸지 못한다.
  const isSelf = isModify && detail.adminId === myAdminId;
  const currentLevelDefined = levelOptions.some((option) => option.level === detail?.adminLevel);
  const initialLevel = isModify
    ? currentLevelDefined
      ? (detail.adminLevel as number)
      : FALLBACK_LEVEL
    : FALLBACK_LEVEL;

  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [adminName, setAdminName] = useState(detail?.adminName ?? "");
  const [phoneNumber, setPhoneNumber] = useState(detail?.phoneNumber ?? "");
  const [level, setLevel] = useState(String(initialLevel));
  const [status, setStatus] = useState(detail?.status === "y" || !isModify ? "y" : "0");

  const createMutation = useCreateAdminAccount();
  const updateMutation = useUpdateAdminAccount();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isBlank(adminName)) {
      window.alert("이름을 입력해주세요.");
      return;
    }
    if (!isModify) {
      if (isBlank(adminId)) {
        window.alert("아이디를 입력해주세요.");
        return;
      }
      if (password === "") {
        window.alert("비밀번호를 입력해주세요.");
        return;
      }
    }
    // 본인(이미 99) 수정에서도 disabled select 값이 99라 legacy는 confirm을 띄운다.
    if (Number(level) === RESERVED_ADMIN_LEVEL && !window.confirm(SUPER_ADMIN_CONFIRM)) {
      return;
    }

    const onError = (error: unknown) => {
      window.alert(toAdminAccountErrorMessage(error));
      // legacy: 없는 관리자면 목록으로, 그 외 실패는 history.go(-1)로 입력값 유지.
      if (isAdminNotFoundError(error)) onDone();
    };

    if (!isModify) {
      createMutation.mutate(
        { adminId, password, adminName, phoneNumber, adminLevel: Number(level), status },
        {
          onSuccess: () => {
            window.alert("등록되었습니다.");
            onDone();
          },
          onError,
        },
      );
      return;
    }

    updateMutation.mutate(
      {
        id: detail.id,
        adminName,
        phoneNumber,
        // 본인은 hidden으로 기존값(권한은 보정된 선택값, 상태는 원래 값)을 보낸다.
        adminLevel: Number(level),
        status: isSelf ? detail.status : status,
        ...(password === "" ? {} : { password }),
      },
      {
        onSuccess: () => {
          window.alert("수정되었습니다.");
          onDone();
        },
        onError,
      },
    );
  };

  return (
    <form name="adminFrm" id="adminFrm" onSubmit={handleSubmit}>
      <div className="row mb-3">
        <label className="col-sm-2 col-form-label">
          아이디 <span className="text-danger">*</span>
        </label>
        <div className="col-sm-5">
          {isModify ? (
            <>
              <input type="text" className="form-control" value={detail.adminId} readOnly />
              <div className="form-text">아이디는 변경할 수 없습니다.</div>
            </>
          ) : (
            <>
              <input
                type="text"
                className="form-control"
                name="admin_id"
                id="admin_id"
                maxLength={50}
                required
                value={adminId}
                onChange={(event) => setAdminId(event.target.value)}
              />
              <div className="form-text">
                영문/숫자 조합을 권장합니다. 중복된 아이디는 등록할 수 없습니다.
              </div>
            </>
          )}
        </div>
      </div>

      <div className="row mb-3">
        <label className="col-sm-2 col-form-label">
          비밀번호 {!isModify && <span className="text-danger">*</span>}
        </label>
        <div className="col-sm-5">
          <input
            type="password"
            className="form-control"
            name="admin_pwd"
            id="admin_pwd"
            maxLength={50}
            autoComplete="new-password"
            required={!isModify}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {isModify && (
            <div className="form-text">
              변경할 때만 입력하세요.{" "}
              <span className="fw-bold">비워두면 기존 비밀번호가 유지됩니다.</span>
            </div>
          )}
        </div>
      </div>

      <div className="row mb-3">
        <label className="col-sm-2 col-form-label">
          이름 <span className="text-danger">*</span>
        </label>
        <div className="col-sm-5">
          <input
            type="text"
            className="form-control"
            name="admin_name"
            id="admin_name"
            maxLength={30}
            required
            value={adminName}
            onChange={(event) => setAdminName(event.target.value)}
          />
        </div>
      </div>

      <div className="row mb-3">
        <label className="col-sm-2 col-form-label">연락처</label>
        <div className="col-sm-5">
          <input
            type="text"
            className="form-control"
            name="admin_hp"
            id="admin_hp"
            maxLength={15}
            placeholder="010-0000-0000"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
          />
        </div>
      </div>

      <div className="row mb-3">
        <label className="col-sm-2 col-form-label">
          권한 <span className="text-danger">*</span>
        </label>
        <div className="col-sm-5">
          <select
            className="form-select"
            name="admin_level"
            id="admin_level"
            disabled={isSelf}
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            {levelOptions.map((option) => (
              <option key={option.level} value={option.level}>
                {option.levelName} ({option.level})
              </option>
            ))}
          </select>
          {isSelf && (
            <div className="form-text text-danger">
              본인 계정의 권한은 변경할 수 없습니다. 다른 최고관리자에게 요청하세요.
            </div>
          )}
          {isModify && !currentLevelDefined && (
            <div className="form-text text-danger">
              현재 권한값이 <span className="fw-bold">{detail.adminLevelName}</span> 입니다.
              저장하면 위에 선택된 등급으로 변경됩니다.
            </div>
          )}
        </div>
      </div>

      <div className="row mb-3">
        <label className="col-sm-2 col-form-label">
          상태 <span className="text-danger">*</span>
        </label>
        <div className="col-sm-5">
          <select
            className="form-select"
            name="status"
            id="status"
            disabled={isSelf}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="y">사용</option>
            <option value="0">중지</option>
          </select>
          {isSelf ? (
            <div className="form-text text-danger">본인 계정의 상태는 변경할 수 없습니다.</div>
          ) : (
            <div className="form-text">중지된 계정은 로그인할 수 없습니다.</div>
          )}
        </div>
      </div>

      {isModify && (
        <div className="row mb-3">
          <label className="col-sm-2 col-form-label">최종 로그인</label>
          <div className="col-sm-5">
            <div className="form-control-plaintext">
              {detail.lastLoginAt
                ? `${toMysqlDateTime(detail.lastLoginAt)} (${detail.lastLoginIp ?? ""})`
                : "기록 없음"}
            </div>
          </div>
        </div>
      )}

      <div className="text-center mt-4">
        <a href={LIST_PATH} className="btn btn-secondary">
          목록
        </a>{" "}
        <button type="submit" className="btn btn-primary" id="btn_submit">
          {isModify ? "수정" : "등록"}
        </button>
      </div>
    </form>
  );
};

type AdminFormScreenProps = {
  /** legacy idx(FILTER_SANITIZE_NUMBER_INT 결과) — 빈 값이면 등록, 아니면 수정. */
  idx: string;
};

export const AdminFormScreen = ({ idx }: AdminFormScreenProps) => {
  const isModify = idx !== "";
  const pageTitle = isModify ? "관리자 수정" : "관리자 등록";
  const adminNumber = Number(idx);
  const validId = isModify && Number.isInteger(adminNumber);

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  const navigate = useNavigate();
  const { session } = useAuthSession();
  const levelsQuery = useAdminLevelList();
  const detailQuery = useAdminAccountDetail(validId ? adminNumber : null);

  // legacy msg(..., "admin_list.php") = alert 후 location.replace(목록).
  const goToList = () =>
    void navigate({ to: LIST_PATH, search: { search_keyword: "" }, replace: true });

  // legacy getAdmin 실패 → "존재하지 않는 관리자입니다." 후 목록. StrictMode에서 1회만.
  const notFoundHandledRef = useRef(false);
  const detailFailed = isModify && (!validId || detailQuery.isError);
  useEffect(() => {
    if (!detailFailed || notFoundHandledRef.current) return;
    notFoundHandledRef.current = true;
    window.alert(
      !validId || isAdminNotFoundError(detailQuery.error)
        ? NOT_FOUND_MESSAGE
        : toAdminAccountErrorMessage(detailQuery.error),
    );
    goToList();
  });

  // legacy는 서버에서 다 읽은 뒤 한 번에 출력(없는 관리자면 출력 없이 alert) — 등급 목록(실패해도
  // 기본 3등급으로 진행)과 상세가 준비되기 전에는 아무것도 그리지 않는다.
  const levelsReady = levelsQuery.isSuccess || levelsQuery.isError;
  const detailReady = !isModify || detailQuery.isSuccess;
  const ready = levelsReady && detailReady && !detailFailed;
  if (!ready) return null;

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
                  <a href={LIST_PATH}>관리자 계정 관리</a>
                </li>
                <li className="breadcrumb-item active">{pageTitle}</li>
              </ol>
            </div>
            <h4 className="page-title">{pageTitle}</h4>
          </div>
        </div>
      </div>
      {/* end page title */}

      <div className="card">
        <div className="card-body">
          <AdminForm
            detail={isModify ? (detailQuery.data ?? null) : null}
            levelOptions={toAdminLevelOptions(levelsQuery.data)}
            myAdminId={session?.user?.id}
            onDone={goToList}
          />
        </div>
      </div>
    </>
  );
};
