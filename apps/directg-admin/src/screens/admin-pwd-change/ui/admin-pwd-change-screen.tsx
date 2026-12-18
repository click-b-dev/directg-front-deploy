import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type RefObject,
} from "react";
import { useNavigate } from "@tanstack/react-router";
import { useChangeAdminPassword, usePasswordStatus } from "@entities/admin-auth";
import { EnvelopeError } from "@shared/api/envelope";
import { useAuthSession } from "@shared/lib/auth/provider";

// legacy: pc/_Admin_/admin_pwd_change.php + admin_pwd_change_ps.php
// (docs/migration/admin/auth/password-change.md)
// 연동 요청서 3-2: "현재 비밀번호"는 기존 화면에 없던 항목 — 추가한다.

const FALLBACK_MESSAGE = "처리 중 오류가 발생했습니다.";

// 연동 요청서 2절: 오류는 기본적으로 서버 message를 그대로 보여준다.
const toErrorMessage = (error: unknown) =>
  (error instanceof EnvelopeError && error.serverMessage) || FALLBACK_MESSAGE;

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  autoComplete: string;
};

// legacy input-group-merge + password-eye(app.min.js 토글)
const PasswordField = ({
  id,
  label,
  value,
  onChange,
  inputRef,
  autoComplete,
}: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="input-group input-group-merge">
        <input
          ref={inputRef}
          type={visible ? "text" : "password"}
          id={id}
          name={id}
          className="form-control"
          autoComplete={autoComplete}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <div
          className="input-group-text"
          data-password={visible ? "true" : "false"}
          onClick={() => setVisible((prev) => !prev)}
        >
          <span className="password-eye" />
        </div>
      </div>
    </div>
  );
};

export const AdminPwdChangeScreen = () => {
  const navigate = useNavigate();
  const { session, setSession } = useAuthSession();
  const statusQuery = usePasswordStatus();
  const changeMutation = useChangeAdminPassword();
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [newPwdConfirm, setNewPwdConfirm] = useState("");
  const newPwdRef = useRef<HTMLInputElement>(null);
  const newPwdConfirmRef = useRef<HTMLInputElement>(null);

  // legacy login body: authentication-bg
  useEffect(() => {
    document.body.classList.add("authentication-bg");
    return () => document.body.classList.remove("authentication-bg");
  }, []);

  const needChange = statusQuery.data?.passwordChangeRequired;

  // legacy는 진입마다 DB로 판정한다 — 저장된 세션 표시를 서버 판정에 맞춘다.
  useEffect(() => {
    if (needChange === undefined || !session) return;
    if (Boolean(session.passwordChangeRequired) !== needChange) {
      setSession({ ...session, passwordChangeRequired: needChange });
    }
  }, [needChange, session, setSession]);

  if (!statusQuery.isSuccess || !session) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (changeMutation.isPending) return;
    if (newPwd === "") {
      window.alert("새 비밀번호를 입력해주세요.");
      newPwdRef.current?.focus();
      return;
    }
    if (newPwd !== newPwdConfirm) {
      window.alert("새 비밀번호와 확인이 서로 다릅니다.");
      newPwdConfirmRef.current?.focus();
      return;
    }
    changeMutation.mutate(
      { currentPassword: currentPwd, newPassword: newPwd, newPasswordConfirm: newPwdConfirm },
      {
        onSuccess: () => {
          // 변경 후에도 기존 토큰을 그대로 쓴다(연동 요청서 3-2).
          setSession({ ...session, passwordChangeRequired: false });
          window.alert("비밀번호가 변경되었습니다.");
          // legacy: admin_level=="1"이면 상품 목록, 그 외 대시보드(location.replace)
          window.location.replace(session.user?.role === "1" ? "/goods/title_list" : "/main");
        },
        // legacy msg(…,-1): alert 후 뒤로(= 이 화면) — 그대로 머문다.
        onError: (error) => window.alert(toErrorMessage(error)),
      },
    );
  };

  // legacy logout.php — 로그아웃 API는 없다(토큰만 삭제).
  const handleLogout = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setSession(null);
    void navigate({ to: "/login" });
  };

  return (
    <>
      <div className="account-pages pt-2 pt-sm-5 pb-4 pb-sm-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-xxl-4 col-lg-5">
              <div className="card">
                <div className="card-header pt-3 pb-3 text-center">
                  <img src="/assets/images/logo/H2_DG_BI_nm_194x45_v2.png" alt="" />
                </div>

                <div className="card-body p-4">
                  <h4 className="mt-0 mb-3 text-center">비밀번호 변경</h4>
                  {needChange ? (
                    <div className="alert alert-warning">
                      보안 강화를 위해 비밀번호를 변경해야 합니다.
                      <br />
                      지금 사용 중인 비밀번호와 다른 비밀번호를 입력해주세요.
                      <br />
                      변경하기 전에는 다른 관리자 메뉴를 사용할 수 없습니다.
                    </div>
                  ) : (
                    <div className="alert alert-info">
                      지금 사용 중인 비밀번호와 다른 비밀번호를 입력해주세요.
                    </div>
                  )}

                  <form method="POST" id="pwdFrm" onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label">아이디</label>
                      <input
                        className="form-control"
                        type="text"
                        value={session.user?.id ?? ""}
                        readOnly
                      />
                    </div>

                    <PasswordField
                      id="current_pwd"
                      label="현재 비밀번호"
                      value={currentPwd}
                      onChange={setCurrentPwd}
                      autoComplete="current-password"
                    />
                    <PasswordField
                      id="new_pwd"
                      label="새 비밀번호"
                      value={newPwd}
                      onChange={setNewPwd}
                      inputRef={newPwdRef}
                      autoComplete="new-password"
                    />
                    <PasswordField
                      id="new_pwd_confirm"
                      label="새 비밀번호 확인"
                      value={newPwdConfirm}
                      onChange={setNewPwdConfirm}
                      inputRef={newPwdConfirmRef}
                      autoComplete="new-password"
                    />

                    <div className="mb-0 text-center">
                      <button className="btn btn-primary shadow-none" type="submit">
                        변경
                      </button>{" "}
                      {needChange ? (
                        <a
                          href="/login"
                          className="btn btn-light shadow-none"
                          onClick={handleLogout}
                        >
                          로그아웃
                        </a>
                      ) : (
                        <a
                          href="#"
                          className="btn btn-light shadow-none"
                          onClick={(event) => {
                            event.preventDefault();
                            window.history.back();
                          }}
                        >
                          취소
                        </a>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="footer footer-alt">2024 © H2 Interactive</footer>
    </>
  );
};
