import {trafficSource,type TrafficSource} from "@/src/features/analytics/attribution";
export type EnquiryContext = {
  channel: "quote" | "assistant";
  source?:TrafficSource;
  guide?: string;
  guideMarket?: "UK" | "US";
  tool?: "spreadsheet-assessment" | "website-scope-planner";
  country?: string;
  currency?: "GBP" | "USD";
  budget?: string;
  timeline?: string;
};
export type ContactRequest = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  subService: string;
  message: string;
  context?: EnquiryContext;
};

type ApiErrorResponse = {
  success?: false;
  error?: {
    code?: string;
    message?: string;
  } | string;
};

type ContactSuccessResponse = {
  success: true;
  data: {
    message: string;
  };
};

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

function getErrorMessage(payload: ApiErrorResponse): string {
  if (typeof payload.error === "string") return payload.error;
  return payload.error?.message ?? "Something went wrong. Please try again or email us directly.";
}

export async function submitContactRequest(payload: ContactRequest): Promise<ContactSuccessResponse> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch("/api/v1/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({...payload,context:payload.context?{...payload.context,...(trafficSource()?{source:trafficSource()}:{})}:undefined}),
      signal: controller.signal,
    });

    const result = await response.json().catch(() => ({})) as ContactSuccessResponse | ApiErrorResponse;

    if (!response.ok || result.success !== true) {
      throw new ApiClientError(getErrorMessage(result as ApiErrorResponse), response.status);
    }

    return result;
  } catch (error) {
    if (error instanceof ApiClientError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiClientError("The request timed out. Please try again.");
    }
    throw new ApiClientError("Network error. Please check your connection and try again.");
  } finally {
    window.clearTimeout(timeout);
  }
}
