import { http, HttpResponse } from "msw";
import { env } from "@shared/config/env";

const api = (path: string) => `${env.apiBaseUrl}${path}`;

// 계약 스키마 사본 (shared는 entities를 import할 수 없다 — FSD import 방향)
// docs/migration/admin/site/api-mode.md
type SaveBody = { dbMode: string; dbJpMode: string; apiModes: Record<string, string> };

// legacy conf/config_mode.php dg_api_codes() / dg_api_fixed_codes()
const SWITCHABLE = [
  ["KCP", "결제", "KCP", "test = KCP 테스트 가맹점(T0000)·테스트 인증서"],
  ["TOSS", "결제", "토스페이먼츠", "test = 테스트 클라이언트 키·시크릿 키"],
  ["TOSSPAY", "결제", "토스페이", "test = 테스트 API 키"],
  ["PAYCO", "결제", "PAYCO", "test = 테스트 가맹점·테스트 서버"],
  ["NAVERPAY", "결제", "네이버페이", "test = 개발 서버·테스트 가맹점"],
  ["GENBA", "키 발급 시스템", "Genba", "test = sandbox(운영과 상품·키가 다름)"],
  ["VAULTN", "키 발급 시스템", "VaultN", "test = sandbox(VAULTN_TEST_CERT_PASSWORD 필요)"],
  ["POINTNEXUS", "키 발급 시스템", "PointNexus", "test = 테스트 자격증명"],
] as const;

const FIXED = [
  ["IAMPORT", "결제", "아임포트(인보이스)", "live", "전환 기능 없음(항상 운영)"],
  ["ASSET", "키 발급 시스템", "Asset", "live", "전환 기능 없음(테스트 서버가 없어 항상 운영)"],
  [
    "ZTORM",
    "키 발급 시스템",
    "Ztorm",
    "계정 방식",
    "모드 전환 없음. Ztorm 테스트 계정 회원으로 주문하면 Ztorm 쪽에서 테스트 주문이 된다",
  ],
] as const;

// mock 환경: dev 호스트, 저장 가능, KR 테스트 세트 있음, JP 테스트 세트 없음.
const READY = { krTestReady: true, krLiveReady: true, jpTestReady: false };

// _engine/config_mode.php 상태(저장값 원문). PAYCO는 잘못된 값 안내 확인용.
const file: Record<string, string> = {
  DG_DB_MODE: "test",
  DG_DB_JP_MODE: "follow",
  DG_MODE_KCP: "test",
  DG_MODE_TOSS: "test",
  DG_MODE_TOSSPAY: "live",
  DG_MODE_PAYCO: "tset",
  DG_MODE_NAVERPAY: "live",
  DG_MODE_GENBA: "test",
  DG_MODE_VAULTN: "test",
  DG_MODE_POINTNEXUS: "test",
};

const logs: string[] = [
  "[2026-12-10 14:02:11] admin@h2int.com 10.0.0.12 host=h2test.directg.net | before: DG_DB_MODE=live DG_DB_JP_MODE=follow KCP=live TOSS=live TOSSPAY=live PAYCO=live NAVERPAY=live GENBA=live VAULTN=live POINTNEXUS=live | after: DG_DB_MODE=test DG_DB_JP_MODE=follow KCP=test TOSS=test TOSSPAY=live PAYCO=live NAVERPAY=live GENBA=test VAULTN=test POINTNEXUS=test",
];

const apiMode = (code: string) => (file[`DG_MODE_${code}`] === "test" ? "test" : "live");

const buildState = () => {
  const dbMode = file.DG_DB_MODE === "test" ? "test" : "live";
  const dbJpMode = ["follow", "live", "test"].includes(file.DG_DB_JP_MODE ?? "")
    ? (file.DG_DB_JP_MODE as string)
    : "follow";
  const jpTarget = dbJpMode === "follow" ? dbMode : dbJpMode;
  const jpKind = jpTarget === "test" && READY.jpTestReady ? "test" : "live";
  const apis = [
    ...SWITCHABLE.map(([code, group, label, note]) => ({
      code,
      group,
      label,
      mode: apiMode(code),
      switchable: true,
      note,
    })),
    ...FIXED.map(([code, group, label, mode, note]) => ({
      code,
      group,
      label,
      mode,
      switchable: false,
      note,
    })),
  ];
  return {
    isDevHost: true,
    fileExists: true,
    canWrite: true,
    db: {
      krKind: dbMode,
      krNames:
        dbMode === "test" ? ["dgkrshop_test", "directgames_test"] : ["dgkrshop", "directgames"],
      jpKind,
      jpName: jpKind === "test" ? "dgjpshop_test" : "dgjpshop",
      // legacy conf/dbconn_select.php — JP 테스트 세트가 없으면 운영으로 붙고 사유를 남긴다.
      jpFallback:
        jpTarget === "test" && !READY.jpTestReady
          ? "JP 테스트 DB 접속값(DB_JP_TEST_* 네 줄)이 없어 운영 JP DB 로 접속"
          : "",
      ...READY,
    },
    setting: { dbMode, dbJpMode },
    // 결제 → 키 발급 시스템
    apis: ["결제", "키 발급 시스템"].flatMap((group) =>
      apis.filter((item) => item.group === group),
    ),
    apiInvalid: SWITCHABLE.map(([code]) => code).filter((code) => {
      const value = file[`DG_MODE_${code}`];
      return value !== undefined && value !== "live" && value !== "test";
    }),
    recentLogs: [...logs].reverse().slice(0, 10),
  };
};

const fail = (status: number, code: string) =>
  HttpResponse.json({ success: false, code, message: code, content: null }, { status });

const pad = (value: number) => String(value).padStart(2, "0");
const nowText = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const modeLine = (values: Record<string, string | undefined>) =>
  `DG_DB_MODE=${values.DG_DB_MODE ?? "-"} DG_DB_JP_MODE=${values.DG_DB_JP_MODE ?? "-"} ${SWITCHABLE.map(
    ([code]) => `${code}=${values[`DG_MODE_${code}`] ?? "-"}`,
  ).join(" ")}`;

export const apiModeHandlers = [
  http.get(api("/admin/api-mode"), () =>
    HttpResponse.json({ success: true, code: "OK", message: "", content: buildState() }),
  ),

  http.put(api("/admin/api-mode"), async ({ request }) => {
    const body = (await request.json()) as SaveBody;
    if (body.dbMode !== "live" && body.dbMode !== "test") return fail(400, "KR_DB_MODE_INVALID");
    if (!["follow", "live", "test"].includes(body.dbJpMode)) return fail(400, "JP_DB_MODE_INVALID");
    for (const [code] of SWITCHABLE) {
      const value = body.apiModes?.[code];
      if (value !== "live" && value !== "test") return fail(400, "API_MODE_INVALID");
    }
    if (body.dbMode === "test" && !READY.krTestReady) return fail(409, "KR_TEST_NOT_READY");
    if (body.dbMode === "live" && !READY.krLiveReady) return fail(409, "KR_LIVE_NOT_READY");
    const jpTarget = body.dbJpMode === "follow" ? body.dbMode : body.dbJpMode;
    if (jpTarget === "test" && !READY.jpTestReady) return fail(409, "JP_TEST_NOT_READY");

    const before = modeLine(file);
    file.DG_DB_MODE = body.dbMode;
    file.DG_DB_JP_MODE = body.dbJpMode;
    for (const [code] of SWITCHABLE) file[`DG_MODE_${code}`] = body.apiModes[code] as string;
    logs.push(
      `[${nowText()}] admin@h2int.com 127.0.0.1 host=localhost | before: ${before} | after: ${modeLine(file)}`,
    );
    return HttpResponse.json({ success: true, code: "OK", message: "", content: { logged: true } });
  }),
];
