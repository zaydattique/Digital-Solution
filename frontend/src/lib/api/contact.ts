export type ContactRequest = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  subService: string;
  message: string;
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

export async function submitContactRequest(payload: ContactRequest, formSubmitRecipient = ""): Promise<ContactSuccessResponse> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15_000);

  try {
    if (formSubmitRecipient) {
      // Only an operator-configured address or activated token can be used.
      const response = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(formSubmitRecipient), {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...payload, _subject: "HavocX project enquiry", _template: "table" }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null) as { success?: boolean | string; message?: string } | null;
      if (!response.ok || !result || (result.success !== true && result.success !== "true") || /activat|confirm your email|captcha/i.test(result.message ?? "")) {
        throw new ApiClientError("The enquiry service could not accept your request. Please try again or contact us directly.", response.status);
      }
      return { success: true, data: { message: "Request received" } };
    }
    const response = await fetch("/api/v1/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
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
