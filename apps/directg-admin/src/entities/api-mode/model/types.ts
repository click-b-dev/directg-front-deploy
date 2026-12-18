// GET/PUT /api/admin/api-mode — docs/migration/admin/site/api-mode.md 계약.

export type ApiModeDbInfo = {
  krKind: string; // 'live' | 'test' | '?'
  krNames: string[];
  jpKind: string; // 'live' | 'test' | ''
  jpName: string;
  jpFallback: string;
  krTestReady: boolean;
  krLiveReady: boolean;
  jpTestReady: boolean;
};

export type ApiModeApi = {
  code: string;
  group: string;
  label: string;
  mode: string;
  switchable: boolean;
  note: string;
};

export type ApiModeState = {
  isDevHost: boolean;
  fileExists: boolean;
  canWrite: boolean;
  db: ApiModeDbInfo;
  setting: {
    dbMode: string;
    dbJpMode: string;
  };
  apis: ApiModeApi[];
  apiInvalid: string[];
  recentLogs: string[];
};

export type ApiModeSaveRequest = {
  dbMode: string;
  dbJpMode: string;
  apiModes: Record<string, string>;
};

export type ApiModeSaveResponse = {
  logged: boolean;
};
