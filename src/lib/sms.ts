// ============================================
// SMS UTILITY
// Supports: 2Factor.in (OTP route) & Fast2SMS (Quick SMS)
// Set SMS_PROVIDER in .env.local ("2factor" or "fast2sms")
// ============================================

interface SMSResult {
  success: boolean;
  message: string;
}

export async function sendSMS(
  mobileNumber: string,
  messageText: string
): Promise<SMSResult> {
  // Check admin SMS toggle before sending
  const { getSMSEnabled } = await import("./actions");
  const smsEnabled = await getSMSEnabled();
  if (!smsEnabled) {
    console.log(`[SMS DISABLED] To: ${mobileNumber} | Message: ${messageText}`);
    return { success: true, message: "SMS disabled by admin" };
  }

  const apiKey = process.env.SMS_API_KEY;
  const provider = process.env.SMS_PROVIDER || "2factor";

  if (!apiKey || apiKey === "your_sms_api_key_here") {
    console.log(`[SMS PLACEHOLDER] To: ${mobileNumber}`);
    console.log(`[SMS PLACEHOLDER] Message: ${messageText}`);
    return {
      success: true,
      message: "SMS logged (API key not configured)",
    };
  }

  if (provider === "fast2sms") {
    return sendViaFast2SMS(apiKey, mobileNumber, messageText);
  }

  return sendVia2Factor(apiKey, mobileNumber, messageText);
}

// ---- 2Factor.in OTP Route (no DLT needed, 200 free SMS) ----
async function sendVia2Factor(
  apiKey: string,
  mobileNumber: string,
  messageText: string
): Promise<SMSResult> {
  try {
    // Use the OTP endpoint which works without DLT
    // We encode a 6-digit code from the message context
    const otp = generateBookingCode(messageText);
    const url = `https://2factor.in/API/V1/${apiKey}/SMS/+91${mobileNumber}/${otp}/AartiBooking`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.Status === "Success") {
      console.log(`[SMS-2Factor] Sent OTP ${otp} to ${mobileNumber}`);
      return { success: true, message: "SMS sent via 2Factor" };
    } else {
      return {
        success: false,
        message: `2Factor error: ${data.Details || data.Status}`,
      };
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("2Factor SMS error:", msg);
    return { success: false, message: msg };
  }
}

// ---- Fast2SMS Quick SMS Route (custom messages, no DLT) ----
async function sendViaFast2SMS(
  apiKey: string,
  mobileNumber: string,
  messageText: string
): Promise<SMSResult> {
  try {
    const params = new URLSearchParams({
      route: "q",
      message: messageText,
      language: "english",
      flash: "0",
      numbers: mobileNumber,
    });

    const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = await response.json();

    if (data.return === true) {
      console.log(`[SMS-Fast2SMS] Sent to ${mobileNumber}`);
      return { success: true, message: "SMS sent via Fast2SMS" };
    } else {
      return {
        success: false,
        message: `Fast2SMS error: ${data.message || JSON.stringify(data)}`,
      };
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("Fast2SMS error:", msg);
    return { success: false, message: msg };
  }
}

// Generate a 6-digit code from booking context
// Used for 2Factor OTP route to make the OTP meaningful
function generateBookingCode(messageText: string): string {
  // Try to extract date from message to use as code
  const dateMatch = messageText.match(/(\d{1,2})\s+\w+\s+(\d{4})/);
  if (dateMatch) {
    const day = dateMatch[1].padStart(2, "0");
    const year = dateMatch[2].slice(-2);
    return `${day}${year}00`.slice(0, 6);
  }
  // Fallback: random 6-digit
  return String(100000 + Math.floor(Math.random() * 900000));
}

// Format booking confirmation SMS
export function formatBookingConfirmation(
  devoteeName: string,
  villageName: string,
  bookingDate: string
): string {
  const dateObj = new Date(bookingDate);
  const formattedDate = dateObj.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return `Jay Shivaji! Namaskaar ${devoteeName}, Tumchi aarti ${villageName} sathi book zali aahe! Tarikh: ${formattedDate}. Reminder 2 divas aadhi yeil. - Aarti Booking`;
}

// Format reminder message
export function formatReminderMessage(
  devoteeName: string,
  villageName: string,
  bookingDate: string,
  daysUntil: number
): string {
  const dateObj = new Date(bookingDate);
  const formattedDate = dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (daysUntil === 0) {
    return `Jay Shivaji! ${devoteeName}, Aaj tumchi aarti ${villageName} sathi book aahe! Tarikh: ${formattedDate}. Krupaya velevr ya. - Aarti Booking`;
  } else if (daysUntil === 1) {
    return `Jay Shivaji! ${devoteeName}, Udya tumchi aarti ${villageName} sathi book aahe! Tarikh: ${formattedDate}. Krupaya tayari kara. - Aarti Booking`;
  } else {
    return `Jay Shivaji! ${devoteeName}, ${daysUntil} divasanni tumchi aarti ${villageName} sathi book aahe! Tarikh: ${formattedDate}. - Aarti Booking`;
  }
}
