import { getService, type Service } from "./catalog.ts";

export const SERVICE_PARAM = "service";
export const PLAN_ANCHOR = "visit";

export type ServiceParamInput = string | readonly string[] | null | undefined;

export type ServiceParamResult =
  | { status: "none" }
  | { status: "valid"; service: Service }
  | { status: "invalid" };

export function parseServiceParam(value: ServiceParamInput): ServiceParamResult {
  const raw: unknown = Array.isArray(value) ? value[0] : value;

  if (raw === undefined || raw === null || raw === "") {
    return { status: "none" };
  }
  if (typeof raw !== "string") {
    return { status: "invalid" };
  }

  const service = getService(raw);
  return service ? { status: "valid", service } : { status: "invalid" };
}

export function buildPlanHref(serviceId: string): string {
  return `/?${SERVICE_PARAM}=${encodeURIComponent(serviceId)}#${PLAN_ANCHOR}`;
}

export function withServiceParam(
  searchParams: { toString(): string },
  serviceId: string | null,
): string {
  const params = new URLSearchParams(searchParams.toString());

  if (serviceId === null) {
    params.delete(SERVICE_PARAM);
  } else {
    params.set(SERVICE_PARAM, serviceId);
  }

  return params.toString();
}
