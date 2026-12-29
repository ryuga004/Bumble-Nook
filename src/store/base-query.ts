import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError, FetchBaseQueryMeta } from "@reduxjs/toolkit/query/react";
import type { ApiError, ApiSuccess } from "@/lib/api-types";

export type ApiQueryError = {
  status: number | string;
  code: string;
  message: string;
  details?: unknown;
};

function normalizeError(error: FetchBaseQueryError): ApiQueryError {
  const status = error.status === "PARSING_ERROR" ? error.originalStatus : error.status;
  const body = error.data as Partial<ApiError> | undefined;
  return {
    status,
    code: body?.error?.code ?? "REQUEST_FAILED",
    message: body?.error?.message ?? "Request failed",
    details: body?.error?.details,
  };
}

export function createBaseQuery(
  baseUrl: string,
): BaseQueryFn<string | FetchArgs, unknown, ApiQueryError, object, FetchBaseQueryMeta> {
  const rawBaseQuery = fetchBaseQuery({ baseUrl, credentials: "same-origin" });
  return async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);
    if (result.error) return { error: normalizeError(result.error), meta: result.meta };
    return { data: (result.data as ApiSuccess<unknown>).data, meta: result.meta };
  };
}
