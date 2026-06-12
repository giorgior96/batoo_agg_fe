import type { ApiEnvelope, ApiErrorEnvelope } from "@/lib/types/api";

export class ApiRequestError extends Error {
  code: string;
  status: number;
  details: Record<string, unknown>;

  constructor(message: string, options: { code: string; status: number; details?: Record<string, unknown> }) {
    super(message);
    this.name = "ApiRequestError";
    this.code = options.code;
    this.status = options.status;
    this.details = options.details ?? {};
  }
}

export type ApiFetchOptions = Omit<RequestInit, "body"> & {
  next?: NextFetchRequestConfig;
};

export function apiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";
}

export function apiAssetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  if (!path.startsWith("/")) return path;

  return `${apiBaseUrl().replace(/\/$/, "")}${path}`;
}

export function apiUrl(path: string, params?: URLSearchParams): string {
  const base = apiBaseUrl().replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const query = params?.toString();
  return query ? `${base}${cleanPath}?${query}` : `${base}${cleanPath}`;
}

export async function apiFetch<T, M = Record<string, unknown>>(path: string, options: ApiFetchOptions = {}): Promise<ApiEnvelope<T, M>> {
  const response = await fetch(apiUrl(path), {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T, M> | ApiErrorEnvelope | null;

  if (!response.ok) {
    if (payload && "error" in payload) {
      throw new ApiRequestError(payload.error.message, {
        code: payload.error.code,
        status: response.status,
        details: payload.error.details,
      });
    }
    throw new ApiRequestError("API request failed", { code: "api_error", status: response.status });
  }

  if (!payload || !("data" in payload)) {
    throw new ApiRequestError("Invalid API response", { code: "invalid_response", status: response.status });
  }

  return payload;
}
