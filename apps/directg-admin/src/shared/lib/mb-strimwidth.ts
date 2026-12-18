// PHP mb_strwidth / mb_strimwidth(str, 0, width, trimMarker) 재현 (PHP 8.2 이하 폭 표).
//   U+0000–U+0019: 0, U+0020–U+1FFF: 1, U+2000–U+FF60: 2, U+FF61–U+FF9F: 1, U+FFA0 이상: 2
// PHP 8.3부터는 East Asian Width 기준으로 바뀌었다 — 운영 PHP 버전 확인 필요(docs/migration/admin/site/admin-activity-log.md).
const charWidth = (codePoint: number): number => {
  if (codePoint < 0x20) return 0;
  if (codePoint < 0x2000) return 1;
  if (codePoint <= 0xff60) return 2;
  if (codePoint <= 0xff9f) return 1;
  return 2;
};

export const mbStrwidth = (value: string): number =>
  Array.from(value).reduce((sum, char) => sum + charWidth(char.codePointAt(0) ?? 0), 0);

export const mbStrimwidth = (value: string, width: number, trimMarker = ""): string => {
  if (mbStrwidth(value) <= width) return value;

  const limit = width - mbStrwidth(trimMarker);
  let used = 0;
  let result = "";
  for (const char of Array.from(value)) {
    const next = used + charWidth(char.codePointAt(0) ?? 0);
    if (next > limit) break;
    used = next;
    result += char;
  }
  return result + trimMarker;
};
