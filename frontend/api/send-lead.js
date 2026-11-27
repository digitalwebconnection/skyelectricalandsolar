import { Resend } from "resend";

/**
 * Helper to escape HTML characters and prevent injection in email clients.
 */
function escapeHtml(str) {
  if (str === undefined || str === null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Vercel Serverless Function: /api/send-lead
 */
export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({
      success: false,
      error: "Method not allowed. Only POST is accepted.",
    });
  }

  try {
    // Parse request body (handles both parsed JSON object or raw string)
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({
          success: false,
          error: "Invalid JSON payload.",
        });
      }
    }
    body = body || {};

    const {
      name,
      phone,
      email,
      service,
      propertyType,
      bill,
      postcode,
      message,
      notes,
      honeypot,
      _gotcha,
      _hp,
    } = body;

    // 1. Spam Prevention: Silent Honeypot Check
    // If a bot fills any honeypot input, return 200 without sending email
    if (honeypot || _gotcha || _hp) {
      return res.status(200).json({
        success: true,
        message: "Enquiry received successfully.",
      });
    }

    // 2. Field Validation
    const cleanName = (name || "").trim();
    const cleanPhone = (phone || "").trim();
    const cleanEmail = (email || "").trim();
    const cleanService = (
      service ||
      propertyType ||
      "Solar & Electrical Consultation"
    ).trim();
    const cleanBill = (bill || "Available upon consultation").trim();
    const cleanPostcode = (postcode || "Not provided").trim();
    const cleanNotes = (notes || message || "No additional notes provided.").trim();

    if (!cleanName) {
      return res.status(400).json({
        success: false,
        error: "Customer name is required.",
      });
    }

    if (!cleanPhone && !cleanEmail) {
      return res.status(400).json({
        success: false,
        error: "Please provide at least a phone number or email address.",
      });
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid email address.",
      });
    }

    // 3. API Key & Configuration
    const apiKey = process.env.RESEND_API_KEY;
    const recipient = process.env.LEAD_TO_EMAIL || "info@skyelectricalandsolar.net.au";
    const sender = process.env.LEAD_FROM_EMAIL || "Sky Electrical & Solar <onboarding@resend.dev>";
    const siteName = process.env.SITE_NAME || "Sky Electrical & Solar";

    if (!apiKey) {
      console.error("Missing RESEND_API_KEY environment variable.");
      return res.status(500).json({
        success: false,
        error: "Email delivery service is currently not configured (missing RESEND_API_KEY).",
      });
    }

    const resend = new Resend(apiKey);

    // 4. Current Time formatted in Indian Standard Time (IST)
    const now = new Date();
    const dateTimeIST =
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "full",
        timeStyle: "medium",
      }).format(now) + " (IST)";

    // Sanitized values for email
    const safeName = escapeHtml(cleanName);
    const safePhone = escapeHtml(cleanPhone);
    const safeEmail = escapeHtml(cleanEmail);
    const safeService = escapeHtml(cleanService);
    const safeBill = escapeHtml(cleanBill);
    const safePostcode = escapeHtml(cleanPostcode);
    const safeNotes = escapeHtml(cleanNotes);
    const rawTel = cleanPhone.replace(/[^\d+]/g, "");

    // 5. Subject Line
    const subject = `New Lead: ${cleanName} – ${cleanService}`;

    // 6. Plain-Text Fallback
    const textContent = `
NEW LEAD NOTIFICATION 🔆
${siteName} Website Enquiry

Date & Time (IST): ${dateTimeIST}

CUSTOMER:
- Name: ${cleanName}
- Service: ${cleanService}

CONTACT & PROPERTY DETAILS:
- Phone: ${cleanPhone || "Not provided"}
- Email: ${cleanEmail || "Not provided"}
- Quarterly Power Bill: ${cleanBill}
- Suburb / Postcode: ${cleanPostcode}

NOTES / MESSAGE:
${cleanNotes}

DIRECT ACTIONS:
- Call Customer: tel:${rawTel || cleanPhone}
- Reply via Email: mailto:${cleanEmail}

Sent from ${siteName} contact form (https://skyelectricalandsolar.com)
`.trim();

    // 7. Table-based Mobile-Friendly Inline CSS HTML Email
    const htmlContent = `
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 24px 12px; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; color: #0f172a;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f6f8;">
    <tr>
      <td align="center" style="padding: 12px 0 24px 0;">
        <!-- 600px Centered White Card -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08); overflow: hidden; border: 1px solid #e2e8f0;">
          
          <!-- Header Band in Brand Color -->
          <tr>
            <td style="background-color: #0a1d4a; background: linear-gradient(135deg, #0a1d4a 0%, #061536 100%); padding: 20px 28px; text-align: left; border-bottom: 3px solid #ea580c;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td valign="middle">
                    <span style="font-size: 17px; font-weight: 800; color: #ffffff; letter-spacing: -0.2px; display: inline-block;">
                      ⚡ ${escapeHtml(siteName)}
                    </span>
                  </td>
                  <td valign="middle" align="right">
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #fed7aa; background-color: rgba(234, 88, 12, 0.25); border: 1px solid rgba(251, 146, 60, 0.4); padding: 4px 10px; border-radius: 9999px; display: inline-block;">
                      New Website Enquiry
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Greeting & Timestamp -->
          <tr>
            <td style="padding: 28px 28px 16px 28px; background-color: #ffffff;">
              <div style="font-size: 22px; font-weight: 800; color: #0a1d4a; line-height: 1.25; margin-bottom: 6px;">
                You have a new lead 🔆
              </div>
              <div style="font-size: 13px; color: #64748b; font-weight: 500;">
                Received on ${escapeHtml(dateTimeIST)}
              </div>
            </td>
          </tr>

          <!-- Customer Name & Service Pill Badge -->
          <tr>
            <td style="padding: 0 28px 24px 28px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td style="padding-bottom: 10px;">
                    <span style="font-size: 26px; font-weight: 900; color: #0a1d4a; line-height: 1.2; letter-spacing: -0.3px; display: block;">
                      ${safeName}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <span style="display: inline-block; padding: 5px 14px; border-radius: 9999px; background-color: #fff7ed; color: #c2410c; border: 1px solid #ffedd5; font-size: 12px; font-weight: 800; letter-spacing: 0.3px; text-transform: uppercase;">
                      ⚡ ${safeService}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 2-Column Details Grid: Phone, Email, Quarterly Power Bill, Suburb/Postcode -->
          <tr>
            <td style="padding: 0 28px 20px 28px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border-top: 1px solid #f1f5f9;">
                
                <!-- Row 1: Phone & Email -->
                <tr>
                  <td width="50%" valign="top" style="padding: 16px 12px 16px 0; border-bottom: 1px solid #f1f5f9;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; font-weight: 700; margin-bottom: 4px;">
                      PHONE NUMBER
                    </div>
                    <div style="font-size: 15px; color: #0f172a; font-weight: 700;">
                      ${
                        cleanPhone
                          ? `<a href="tel:${rawTel || cleanPhone}" style="color: #0284c7; text-decoration: none;">${safePhone}</a>`
                          : `<span style="color: #94a3b8;">Not provided</span>`
                      }
                    </div>
                  </td>
                  <td width="50%" valign="top" style="padding: 16px 0 16px 12px; border-bottom: 1px solid #f1f5f9;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; font-weight: 700; margin-bottom: 4px;">
                      EMAIL ADDRESS
                    </div>
                    <div style="font-size: 15px; color: #0f172a; font-weight: 700; word-break: break-all;">
                      ${
                        cleanEmail
                          ? `<a href="mailto:${safeEmail}" style="color: #0284c7; text-decoration: none;">${safeEmail}</a>`
                          : `<span style="color: #94a3b8;">Not provided</span>`
                      }
                    </div>
                  </td>
                </tr>

                <!-- Row 2: Quarterly Power Bill & Suburb / Postcode -->
                <tr>
                  <td width="50%" valign="top" style="padding: 16px 12px 16px 0; border-bottom: 1px solid #f1f5f9;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; font-weight: 700; margin-bottom: 4px;">
                      QUARTERLY POWER BILL
                    </div>
                    <div style="font-size: 15px; color: #0f172a; font-weight: 700;">
                      ${safeBill}
                    </div>
                  </td>
                  <td width="50%" valign="top" style="padding: 16px 0 16px 12px; border-bottom: 1px solid #f1f5f9;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; font-weight: 700; margin-bottom: 4px;">
                      SUBURB / POSTCODE
                    </div>
                    <div style="font-size: 15px; color: #0f172a; font-weight: 700;">
                      ${safePostcode}
                    </div>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- Notes / Message Block with Tinted Background & Left Accent Border -->
          <tr>
            <td style="padding: 0 28px 24px 28px;">
              <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; font-weight: 700; margin-bottom: 8px;">
                CUSTOMER NOTES / ADDITIONAL DETAILS
              </div>
              <div style="background-color: #f8fafc; border-left: 4px solid #ea580c; border-radius: 0 8px 8px 0; padding: 16px 18px; font-size: 14px; line-height: 1.6; color: #334155; border-top: 1px solid #f1f5f9; border-right: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9;">
                ${safeNotes}
              </div>
            </td>
          </tr>

          <!-- Full-Width Action Buttons: Call Now and Reply -->
          <tr>
            <td style="padding: 0 28px 28px 28px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                ${
                  cleanPhone
                    ? `
                <tr>
                  <td style="padding-bottom: 12px;">
                    <a href="tel:${rawTel || cleanPhone}" style="display: block; width: 100%; box-sizing: border-box; text-align: center; background-color: #ea580c; color: #ffffff; font-size: 15px; font-weight: 800; padding: 14px 20px; border-radius: 8px; text-decoration: none; letter-spacing: 0.2px;">
                      📞 Call Now (${safePhone})
                    </a>
                  </td>
                </tr>`
                    : ""
                }
                ${
                  cleanEmail
                    ? `
                <tr>
                  <td>
                    <a href="mailto:${safeEmail}" style="display: block; width: 100%; box-sizing: border-box; text-align: center; background-color: #0a1d4a; color: #ffffff; font-size: 15px; font-weight: 800; padding: 14px 20px; border-radius: 8px; text-decoration: none; letter-spacing: 0.2px;">
                      ✉️ Reply (${safeEmail})
                    </a>
                  </td>
                </tr>`
                    : ""
                }
              </table>
            </td>
          </tr>

          <!-- Footer in small grey text -->
          <tr>
            <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 28px; text-align: center;">
              <div style="font-size: 12px; color: #94a3b8; font-weight: 500; line-height: 1.5;">
                Sent from ${escapeHtml(siteName)} contact form
              </div>
              <div style="font-size: 11px; color: #cbd5e1; margin-top: 4px;">
                CEC Accredited Solar Installers &bull; Master Electricians Australia
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`.trim();

    // 8. Dispatch Email via Resend
    const sendOptions = {
      from: sender,
      to: recipient,
      subject: subject,
      html: htmlContent,
      text: textContent,
    };

    if (cleanEmail) {
      sendOptions.replyTo = cleanEmail;
    }

    const { data: resendData, error: resendError } =
      await resend.emails.send(sendOptions);

    if (resendError) {
      console.error("Resend delivery error:", resendError);
      return res.status(500).json({
        success: false,
        error: resendError.message || "Failed to deliver email through Resend.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead received and notification email dispatched.",
      id: resendData?.id,
    });
  } catch (err) {
    console.error("Unexpected error in /api/send-lead:", err);
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Internal server error.",
    });
  }
}
