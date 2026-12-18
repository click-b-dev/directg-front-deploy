import { apiClient } from "@shared/api/client";
import { unwrapEnvelope, type AppResponse } from "@shared/api/envelope";
import type {
  PlatformCodeItem,
  PublisherSearch,
  PublisherPage,
  RegisterPublisherRequest,
  RegisterPublisherResponse,
  DeliveryMethodItem,
} from "../model/types";

// legacy code/platform_list.php — 플랫폼 목록.
export const fetchPlatformList = () =>
  unwrapEnvelope(apiClient.get<AppResponse<PlatformCodeItem[]>>("/admin/platforms"));

// legacy code/publisher_list.php — 공급처 목록. search_value → keyword(공급처명 부분일치), 30건은 서버 기본값.
export const fetchPublisherList = (query: PublisherSearch) => {
  const searchParams: Record<string, string> = { page: String(query.page) };
  if (query.search_value !== "") searchParams.keyword = query.search_value;
  return unwrapEnvelope(
    apiClient.get<AppResponse<PublisherPage>>("/admin/publishers", { searchParams }),
  );
};

// legacy publisher_ps.php mode=register — 공급처 등록(최고관리자).
export const registerPublisher = (payload: RegisterPublisherRequest) =>
  unwrapEnvelope(
    apiClient.post<AppResponse<RegisterPublisherResponse>>("/admin/publishers", payload),
  );

// legacy code/delivery_method.php — 배송방법 목록.
export const fetchDeliveryMethodList = () =>
  unwrapEnvelope(apiClient.get<AppResponse<DeliveryMethodItem[]>>("/admin/delivery-methods"));
