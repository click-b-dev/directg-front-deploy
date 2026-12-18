import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  toApiModeErrorMessage,
  useApiMode,
  useSaveApiMode,
  validateApiModeSave,
  type ApiModeState,
} from "@entities/api-mode";

// legacy site/api_mode.php (docs/migration/admin/site/api-mode.md). 99 진입 가드는 라우트에서 처리.

type Message = { className: string; lines: string[] };

const SAVED_MESSAGES: Record<string, Message> = {
  "1": {
    className: "alert-success",
    lines: ['저장했습니다. 아래 "현재 적용 중" 값이 바뀐 값인지 확인하세요.'],
  },
  "2": {
    className: "alert-warning",
    lines: [
      '저장했습니다. 다만 변경 기록(log/adm/api_mode.log)은 남기지 못했습니다(권한). 아래 "현재 적용 중" 값을 확인하세요.',
    ],
  },
};

// legacy $kind_badge
const KindBadge = ({ kind, bad = false }: { kind: string; bad?: boolean }) => {
  if (bad || (kind !== "live" && kind !== "test")) {
    return <span className="badge bg-danger">{kind !== "" ? kind : "?"}</span>;
  }
  return kind === "live" ? (
    <span className="badge bg-secondary">live</span>
  ) : (
    <span className="badge bg-warning text-dark">test</span>
  );
};

const CurrentCard = ({ data }: { data: ApiModeState }) => {
  const { db } = data;
  return (
    <div className="card">
      <div className="card-header bg-secondary text-white">
        <h5 className="mb-0">현재 적용 중</h5>
      </div>
      <div className="card-body">
        <table className="table table-sm table-bordered mb-0" style={{ maxWidth: 760 }}>
          <tbody>
            <tr>
              <th className="bg-light" style={{ width: 160 }}>
                KR DB
              </th>
              <td>
                <KindBadge kind={db.krKind} /> {db.krNames.filter((name) => name !== "").join(", ")}
              </td>
            </tr>
            <tr>
              <th className="bg-light">JP DB</th>
              <td>
                {db.jpKind === "" && db.jpFallback === "" ? (
                  "-"
                ) : (
                  <>
                    <KindBadge kind={db.jpKind} bad={db.jpFallback !== ""} /> {db.jpName}
                    {db.jpFallback !== "" && (
                      <div className="text-danger mt-1">{db.jpFallback}</div>
                    )}
                  </>
                )}
              </td>
            </tr>
            <tr>
              <th className="bg-light">설정 파일</th>
              <td>
                _engine/config_mode.php — {data.fileExists ? "있음" : "없음(전부 운영)"},{" "}
                {data.canWrite ? (
                  <span className="text-success">이 화면에서 저장 가능</span>
                ) : (
                  <span className="text-danger">쓰기 권한 없음(읽기 전용)</span>
                )}
              </td>
            </tr>
            <tr>
              <th className="bg-light">테스트 접속값</th>
              <td>
                KR{" "}
                {db.krTestReady ? (
                  <span className="text-success">있음</span>
                ) : (
                  <span className="text-danger">없음 — test 로 바꿀 수 없음</span>
                )}{" "}
                {/* legacy "&nbsp;/&nbsp;" — 앞뒤 줄바꿈 공백 포함 */}
                {"\u00a0/\u00a0"} JP{" "}
                {db.jpTestReady ? (
                  <span className="text-success">있음</span>
                ) : (
                  <span className="text-muted">없음 — JP 는 live 만 가능</span>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

type RadioProps = {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  disabled: boolean;
  onSelect: (value: string) => void;
  className?: string;
};

const Radio = ({ name, value, label, checked, disabled, onSelect, className }: RadioProps) => (
  <div className="form-check form-check-inline">
    <input
      className={className ? `form-check-input ${className}` : "form-check-input"}
      type="radio"
      name={name}
      id={`${name}_${value}`}
      value={value}
      checked={checked}
      disabled={disabled}
      onChange={() => onSelect(value)}
    />
    <label className="form-check-label" htmlFor={`${name}_${value}`}>
      {label}
    </label>
  </div>
);

type ModeFormProps = {
  data: ApiModeState;
  isPending: boolean;
  onSave: (values: { dbMode: string; dbJpMode: string; apiModes: Record<string, string> }) => void;
};

const ModeForm = ({ data, isPending, onSave }: ModeFormProps) => {
  const { canWrite, db } = data;
  const switchableApis = data.apis.filter((api) => api.switchable);
  const [dbMode, setDbMode] = useState(data.setting.dbMode);
  const [dbJpMode, setDbJpMode] = useState(data.setting.dbJpMode);
  const [apiModes, setApiModes] = useState<Record<string, string>>(() =>
    Object.fromEntries(switchableApis.map((api) => [api.code, api.mode])),
  );

  const krTestDisabled = !(canWrite && db.krTestReady);
  const jpTestDisabled = !(canWrite && db.jpTestReady);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    if (!dbMode || !dbJpMode) {
      window.alert("KR DB 와 JP DB 모드를 모두 고르세요.");
      return;
    }
    const apiTest = switchableApis
      .filter((api) => apiModes[api.code] === "test")
      .map((api) => api.code);
    let text = `모드를 저장합니다.\n\nKR DB: ${data.setting.dbMode} → ${dbMode}\nJP DB: ${data.setting.dbJpMode} → ${dbJpMode}\nAPI test: ${apiTest.length ? apiTest.join(", ") : "없음(전부 live)"}\n\n`;
    if (!data.isDevHost) {
      text += "※ 운영 사이트입니다. 여기서 바꾼 DB·API 모드는 고객 화면에 바로 적용됩니다.\n\n";
    } else if (dbMode === "live") {
      text += "※ dev 화면이 운영 DB 를 읽고 씁니다. 조회만 하고 끝나면 test 로 되돌리세요.\n\n";
    }
    if (!window.confirm(`${text}계속할까요?`)) return;

    // legacy: disabled 라디오는 폼 전송에서 빠진다(체크돼 있어도 값 없음).
    onSave({
      dbMode: dbMode === "test" && krTestDisabled ? "" : dbMode,
      dbJpMode: dbJpMode === "test" && jpTestDisabled ? "" : dbJpMode,
      apiModes,
    });
  };

  return (
    <div className="card">
      <div className="card-header bg-secondary text-white">
        <h5 className="mb-0">모드 변경</h5>
      </div>
      <div className="card-body">
        <form method="post" id="frm_mode" onSubmit={handleSubmit}>
          <h5>DB 모드</h5>
          <table className="table table-sm table-bordered" style={{ maxWidth: 760 }}>
            <tbody>
              <tr>
                <th className="bg-light" style={{ width: 160 }}>
                  KR DB
                </th>
                <td>
                  <Radio
                    name="db_mode"
                    value="live"
                    label="live (운영 DB)"
                    checked={dbMode === "live"}
                    disabled={!canWrite}
                    onSelect={setDbMode}
                  />
                  <Radio
                    name="db_mode"
                    value="test"
                    label="test (테스트 DB)"
                    checked={dbMode === "test"}
                    disabled={krTestDisabled}
                    onSelect={setDbMode}
                  />
                </td>
              </tr>
              <tr>
                <th className="bg-light">JP DB</th>
                <td>
                  <Radio
                    name="db_jp_mode"
                    value="follow"
                    label="follow (KR 과 같은 쪽)"
                    checked={dbJpMode === "follow"}
                    disabled={!canWrite}
                    onSelect={setDbJpMode}
                  />
                  <Radio
                    name="db_jp_mode"
                    value="live"
                    label="live (JP 운영 DB)"
                    checked={dbJpMode === "live"}
                    disabled={!canWrite}
                    onSelect={setDbJpMode}
                  />
                  <Radio
                    name="db_jp_mode"
                    value="test"
                    label="test (JP 테스트 DB)"
                    checked={dbJpMode === "test"}
                    disabled={jpTestDisabled}
                    onSelect={setDbJpMode}
                  />
                </td>
              </tr>
            </tbody>
          </table>
          <h5 className="mt-3">API 모드</h5>
          <table className="table table-sm table-bordered" style={{ maxWidth: 980 }}>
            <thead className="bg-light">
              <tr>
                <th style={{ width: 130 }}>구분</th>
                <th style={{ width: 170 }}>연동사</th>
                <th style={{ width: 200 }}>모드</th>
                <th>설명</th>
              </tr>
            </thead>
            <tbody>
              {data.apis.map((api) => (
                <tr key={api.code}>
                  <td>{api.group}</td>
                  <td>{api.label}</td>
                  <td>
                    {api.switchable ? (
                      (["live", "test"] as const).map((value) => (
                        <Radio
                          key={value}
                          name={`mode_${api.code}`}
                          value={value}
                          label={value}
                          className="api-mode"
                          checked={apiModes[api.code] === value}
                          disabled={!canWrite}
                          onSelect={(next) =>
                            setApiModes((prev) => ({ ...prev, [api.code]: next }))
                          }
                        />
                      ))
                    ) : (
                      <span className="text-muted">{api.mode} (고정)</span>
                    )}
                  </td>
                  <td className="text-muted">{api.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.apiInvalid.length > 0 && (
            <div className="text-danger mb-2">
              모드 파일에 잘못된 값이 있습니다({data.apiInvalid.join(", ")}) — live 로 동작
              중입니다. 저장하면 바로잡힙니다.
            </div>
          )}
          {canWrite ? (
            <button type="submit" className="btn btn-primary">
              저장
            </button>
          ) : (
            <div className="text-danger">
              이 체크아웃은 _engine 에 쓸 수 없어 화면에서 바꿀 수 없습니다. 바꾸려면 서버에서
              _engine/config_mode.php 를 직접 고칩니다.
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export const ApiModeScreen = ({ saved }: { saved?: string }) => {
  const navigate = useNavigate();
  const query = useApiMode();
  const saveMutation = useSaveApiMode();
  const [error, setError] = useState<string[] | null>(null);
  // 저장 실패 시 legacy처럼 라디오를 파일 값으로 되돌리기 위한 리셋 키.
  const [formResetCount, setFormResetCount] = useState(0);

  if (!query.isSuccess) return null;
  const data = query.data;

  const message: Message | null = error
    ? { className: "alert-danger", lines: error }
    : (saved && SAVED_MESSAGES[saved]) || null;

  // legacy: 실패하면 POST 응답(쿼리 없는 URL)을 파일 값으로 다시 그린다.
  const showError = (lines: string[]) => {
    setError(lines);
    setFormResetCount((count) => count + 1);
    void navigate({ to: "/site/api_mode", search: {}, replace: true });
    window.scrollTo(0, 0);
  };

  const handleSave = (values: {
    dbMode: string;
    dbJpMode: string;
    apiModes: Record<string, string>;
  }) => {
    const errors = validateApiModeSave(data, values);
    if (errors.length > 0) {
      showError(errors);
      return;
    }
    saveMutation.mutate(values, {
      // legacy header('Location: api_mode.php?saved=1|2')
      onSuccess: ({ logged }) => {
        setError(null);
        setFormResetCount((count) => count + 1);
        void navigate({ to: "/site/api_mode", search: { saved: logged ? "1" : "2" } });
        window.scrollTo(0, 0);
      },
      onError: (saveError) => showError([toApiModeErrorMessage(saveError)]),
    });
  };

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
                <li className="breadcrumb-item active">API / DB 모드</li>
              </ol>
            </div>
            <h4 className="page-title">API / DB 모드</h4>
          </div>
        </div>
      </div>

      {message && (
        <div className={`alert ${message.className}`}>
          {message.lines.map((line, index) => (
            <span key={index}>
              {index > 0 && <br />}
              {line}
            </span>
          ))}
        </div>
      )}

      {!data.isDevHost && (
        <div className="alert alert-danger">
          <div className="fw-bold mb-1">운영 사이트입니다</div>
          <div>
            · 지금 보고 있는 것은 <span className="fw-bold">운영</span> 체크아웃의 설정입니다.
            여기서 바꾼 DB·API 모드는 <span className="fw-bold">고객 화면에 바로 적용됩니다</span>
            (DB 를 test 로 바꾸면 고객 화면이 테스트 DB 를 읽고 쓰고, API 를 test 로 바꾸면 고객
            결제가 테스트 결제가 됩니다).
          </div>
          <div>· 개발 확인은 dev 사이트(h2test)의 관리자에서 하세요.</div>
        </div>
      )}

      <div className="alert alert-warning">
        <div className="fw-bold mb-1">안내</div>
        <div>
          · 모드는 <span className="fw-bold">이 사이트(체크아웃) 하나</span>에만 적용됩니다. dev 와
          운영은 설정 파일이 따로입니다.
        </div>
        <div>
          · KR 두 DB(메인·구 DB)는 항상 함께 바뀝니다. 저장하면 다음 요청부터 PC·모바일·관리자
          전체에 적용됩니다.
        </div>
        <div>
          · dev 를 <span className="fw-bold">live</span> 로 두면 dev 화면이{" "}
          <span className="fw-bold">운영 DB 를 읽고 씁니다.</span> 운영 데이터를 확인할 때만 잠시
          바꾸고, 로그인·저장 없이 조회만 한 뒤 test 로 되돌리세요.
        </div>
        <div>
          ·{" "}
          <span className="fw-bold">
            API 모드가 live 인 연동사는 DB 모드와 관계없이 운영 외부 서비스로 실제 호출됩니다.
          </span>{" "}
          아래 표에서 test 로 바꾼 연동사만 테스트 환경으로 나갑니다. Asset·아임포트, 메일, 소셜
          로그인은 항상 운영입니다. Ztorm 은 모드가 아니라 계정 방식입니다(Ztorm 테스트 계정
          회원으로 주문하면 테스트 주문).
        </div>
        <div>
          · DB 모드와 API 모드는 <span className="fw-bold">서로 독립</span>입니다. 운영 DB 에 테스트
          결제를 붙이거나, 테스트 DB 에 운영 API 를 붙일 수 있습니다. 조합에 따른 자동 차단은 없으니
          저장 전에 조합을 확인하세요.
        </div>
        <div>
          ·{" "}
          <span className="fw-bold">
            결제가 test 여도 키 발급 시스템이 live 면 실제 키가 발급됩니다.
          </span>{" "}
          테스트 결제는 돈이 오가지 않으므로, 실제 키를 쓰지 않으려면 해당 키 발급 시스템도 test 로
          두고(Genba·VaultN·PointNexus), 전환이 없는 Asset 상품은 주문하지 않으며, Ztorm 상품은
          Ztorm 테스트 계정 회원으로 주문합니다.
        </div>
      </div>

      <CurrentCard data={data} />

      <ModeForm
        key={`${query.dataUpdatedAt}-${formResetCount}`}
        data={data}
        isPending={saveMutation.isPending}
        onSave={handleSave}
      />

      <div className="card">
        <div className="card-header bg-secondary text-white">
          <h5 className="mb-0">최근 변경 10건</h5>
        </div>
        <div className="card-body">
          {data.recentLogs.length === 0 ? (
            <div className="text-muted">변경 기록이 없습니다.</div>
          ) : (
            <pre className="mb-0" style={{ fontSize: 12, whiteSpace: "pre-wrap" }}>
              {data.recentLogs.map((line) => `${line}\n`).join("")}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
