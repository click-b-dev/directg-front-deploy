// legacy date('Y-m-d H:i:s', unixts) 재현(KST 브라우저 전제 — 운영 환경 한국).
// epoch 초 → "YYYY-MM-DD HH:MM:SS". epoch 0 → "1970-01-01 09:00:00"(KST), legacy와 동일.
export const formatDateTime = (unixSeconds: number): string => {
  const date = new Date(unixSeconds * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

// legacy MySQL datetime 원문 출력("YYYY-MM-DD HH:MM:SS") 재현.
// 서버 ISO LocalDateTime("2026-12-16T15:40:07.627455") → "2026-12-16 15:40:07". 타임존 변환 없음.
export const toMysqlDateTime = (iso: string): string => iso.replace("T", " ").slice(0, 19);
