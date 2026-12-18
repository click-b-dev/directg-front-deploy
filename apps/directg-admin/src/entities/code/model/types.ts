// legacy code/* — 코드 관리(플랫폼/공급처/배송방법).
// 실서버 swagger(2026-12-16 연동 요청서 화면 7~9): GET /api/admin/platforms, /publishers, /delivery-methods, POST /publishers

// GET /api/admin/platforms — PlatformListItem. 페이징 없음, flag 내림차순(NULL 뒤), idx 오름차순.
export type PlatformCodeItem = {
  platformCode: number;
  platformName: string;
  /** legacy flag 원문(값이 없으면 응답에서 빠질 수 있다). */
  viewYn?: string;
};

// 화면 쿼리(legacy publisher_list.php GET 파라미터 이름 그대로).
export type PublisherSearch = {
  page: number;
  search_type: string; // publisher_name
  search_value: string;
};

// GET /api/admin/publishers — PublisherListItem (is_view='Y', 공급처명 오름차순, 기본 30건)
export type PublisherItem = {
  publisherCode: number;
  publisherName: string;
  viewYn?: string;
  siteUrl?: string;
  logoUrl?: string;
  goodsItemCount: number;
};

export type PublisherPage = {
  totalPage: number;
  currentPage: number;
  totalCount: number;
  currentCount: number;
  content: PublisherItem[];
  hasNext: boolean;
  hasPrevious: boolean;
};

// POST /api/admin/publishers — 최고관리자 전용, 공급처 코드 자동 채번. 로고는 이미지 URL.
export type RegisterPublisherRequest = {
  publisherName: string;
  siteUrl: string;
  logoUrl: string;
};
export type RegisterPublisherResponse = { publisherCode: number };

// GET /api/admin/delivery-methods — DeliveryMethodListItem. 페이징 없음, 코드 오름차순, cutOffTime HH:mm:ss.
export type DeliveryMethodItem = {
  deliveryMethodId: number;
  methodName: string;
  deliveryType: string;
  baseFee: number;
  freeThreshold: number;
  trackableYn: string;
  expectedDays: number;
  cutOffTime: string;
  areaSurchargeYn: string;
  returnFee: number;
  useYn: string;
};
