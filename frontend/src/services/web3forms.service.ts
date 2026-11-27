/**
 * Sky Electrical & Solar - Web3Forms Integration Service
 * Centralized handler for all customer quotes, inquiries, and guide download forms.
 */

export const WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_KEY || "d87b1f93-4552-4a54-b460-3ecb870e69dc";
export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

export interface Web3FormsSubmitOptions {
  subject?: string;
  from_name?: string;
  replyto?: string;
}

export interface Web3FormsResult {
  success: boolean;
  message: string;
  data?: unknown;
}

/**
 * Submits form data or an object to Web3Forms API.
 */
export async function submitToWeb3Forms(
  payload: FormData | Record<string, string | number | boolean | null | undefined>,
  options?: Web3FormsSubmitOptions,
): Promise<Web3FormsResult> {
  const formData = payload instanceof FormData ? payload : new FormData();

  if (!(payload instanceof FormData)) {
    for (const [key, value] of Object.entries(payload)) {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    }
  }

  // Ensure access_key is set
  if (!formData.has("access_key")) {
    formData.append("access_key", WEB3FORMS_ACCESS_KEY);
  }

  // Set default sender name if not present
  if (!formData.has("from_name")) {
    formData.append("from_name", options?.from_name || "Sky Electrical & Solar Website");
  }

  // Set subject if provided
  if (options?.subject && !formData.has("subject")) {
    formData.append("subject", options.subject);
  }

  if (options?.replyto && !formData.has("replyto")) {
    formData.append("replyto", options.replyto);
  }

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      body: formData,
    });

    const data = await response.json().catch(() => ({}));

    if (data.success) {
      return {
        success: true,
        message: data.message || "Thank you! Your inquiry has been received.",
        data,
      };
    }

    return {
      success: false,
      message: data.message || "Submission failed. Please try again or call us directly.",
      data,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Network error. Please check your connection.";
    return {
      success: false,
      message,
    };
  }
}

export default {
  WEB3FORMS_ACCESS_KEY,
  WEB3FORMS_ENDPOINT,
  submitToWeb3Forms,
};
