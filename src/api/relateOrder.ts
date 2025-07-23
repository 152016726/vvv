import { defHttp } from "@/utils/http";
import { baseUrlApi } from "./utils";

/** 关联出库单明细 */
export const getRelateOrderDetail = <T>(data?: object) => {
  return defHttp.post<T>({
    url: baseUrlApi("/relateOrder/detail"),
    data
  });
};