import apiClient, { type ApiResponse } from "./api";
import { submitToWeb3Forms } from "./web3forms.service";

export interface InquiryPayload {
  name: string;
  email: string;
  phone: string;
  service?: string;
  address?: string;
  suburb?: string;
  postcode?: string;
  quarterlyPowerBill?: string;
  notes?: string;
  state?: "WA" | "NSW" | "QLD";
}

export async function submitInquiry(
  payload: InquiryPayload,
): Promise<ApiResponse<{ referenceId: string }>> {
  try {
    // 1. Submit to MongoDB REST API
    const response = await apiClient<{ id: string; referenceNumber: string }>(
      '/api/enquiries',
      {
        method: 'POST',
        body: JSON.stringify({
          fullName: payload.name,
          email: payload.email,
          phone: payload.phone,
          serviceCategory: payload.service || 'General Inquiry',
          address: payload.address || '',
          suburb: payload.suburb || '',
          postcode: payload.postcode || '',
          quarterlyPowerBill: payload.quarterlyPowerBill || '',
          message: payload.notes || 'Website lead submission',
          source: 'WEBSITE',
        }),
      }
    );

    if (response.success && response.data) {
      // Also notify via Web3Forms/email asynchronously without blocking
      submitToWeb3Forms(
        {
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          service: payload.service || "General Inquiry",
          address: payload.address || "Not specified",
          state: payload.state || "WA",
          notes: payload.notes || "",
        },
        {
          subject: `New Lead: ${payload.name} (${payload.service || "General"})`,
          from_name: "Sky Electrical & Solar Website",
          replyto: payload.email,
        }
      ).catch(() => {});

      return {
        success: true,
        data: { referenceId: response.data.referenceNumber || `SKY-${Date.now().toString().slice(-6)}` },
        message: 'Your inquiry has been received. A CEC accredited electrician will be in touch shortly.',
      };
    }
  } catch (err) {
    console.warn('MongoDB enquiry save warning, falling back to email relay:', err);
  }

  // Fallback to email relay if direct API was unreachable
  const result = await submitToWeb3Forms(
    {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      service: payload.service || "General Inquiry",
      address: payload.address || "Not specified",
      state: payload.state || "WA",
      notes: payload.notes || "",
    },
    {
      subject: `New Lead: ${payload.name} (${payload.service || "General"})`,
      from_name: "Sky Electrical & Solar Website",
      replyto: payload.email,
    }
  );

  if (result.success) {
    const referenceId = `SKY-${Date.now().toString().slice(-6)}`;
    return {
      success: true,
      data: { referenceId },
      message: result.message,
    };
  }

  return {
    success: false,
    error: result.message,
  };
}

export default {
  submitInquiry,
};
