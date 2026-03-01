"use server";

import { query } from "./db";
import { revalidatePath } from "next/cache";

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface Village {
  id: number;
  name: string;
  created_at: string;
}

export interface Devotee {
  id: number;
  village_id: number;
  name: string;
  mobile_number: string;
  basic_details: string | null;
  created_at: string;
  village_name?: string;
}

export interface Booking {
  id: number;
  village_id: number;
  devotee_id: number;
  booking_date: string;
  status: string;
  created_at: string;
  devotee_name?: string;
  mobile_number?: string;
  village_name?: string;
}

// ============================================
// APP SETTINGS ACTIONS
// ============================================

export async function getSMSEnabled(): Promise<boolean> {
  try {
    const rows = await query<{ setting_value: string }>(
      "SELECT setting_value FROM app_settings WHERE setting_key = 'sms_enabled'"
    );
    return rows[0]?.setting_value === "true";
  } catch {
    return false;
  }
}

export async function toggleSMSEnabled(
  enabled: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    await query(
      "UPDATE app_settings SET setting_value = $1, updated_at = NOW() WHERE setting_key = 'sms_enabled'",
      [enabled ? "true" : "false"]
    );
    revalidatePath("/admin/settings");
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: msg };
  }
}

// ============================================
// VILLAGE ACTIONS
// ============================================

export async function getVillages(): Promise<Village[]> {
  return query<Village>("SELECT * FROM villages ORDER BY name ASC");
}

export async function getVillageById(id: number): Promise<Village | null> {
  const rows = await query<Village>("SELECT * FROM villages WHERE id = $1", [id]);
  return rows[0] || null;
}

export async function createVillage(name: string): Promise<{ success: boolean; error?: string }> {
  try {
    await query("INSERT INTO villages (name) VALUES ($1)", [name.trim()]);
    revalidatePath("/admin/villages");
    revalidatePath("/");
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    if (msg.includes("unique") || msg.includes("duplicate")) {
      return { success: false, error: "हे गाव आधीच अस्तित्वात आहे (Village already exists)" };
    }
    return { success: false, error: msg };
  }
}

export async function updateVillage(
  id: number,
  name: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await query("UPDATE villages SET name = $1 WHERE id = $2", [name.trim(), id]);
    revalidatePath("/admin/villages");
    revalidatePath("/");
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: msg };
  }
}

export async function deleteVillage(id: number): Promise<{ success: boolean; error?: string }> {
  try {
    await query("DELETE FROM villages WHERE id = $1", [id]);
    revalidatePath("/admin/villages");
    revalidatePath("/");
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: msg };
  }
}

// ============================================
// DEVOTEE ACTIONS
// ============================================

export async function getDevotees(): Promise<Devotee[]> {
  return query<Devotee>(
    `SELECT d.*, v.name as village_name
     FROM devotees d
     LEFT JOIN villages v ON d.village_id = v.id
     ORDER BY d.created_at DESC`
  );
}

export async function getDevoteesByVillage(villageId: number): Promise<Devotee[]> {
  return query<Devotee>(
    `SELECT d.*, v.name as village_name
     FROM devotees d
     LEFT JOIN villages v ON d.village_id = v.id
     WHERE d.village_id = $1
     ORDER BY d.name ASC`,
    [villageId]
  );
}

export async function findDevoteeByMobile(mobile: string): Promise<Devotee | null> {
  const rows = await query<Devotee>(
    "SELECT * FROM devotees WHERE mobile_number = $1",
    [mobile.trim()]
  );
  return rows[0] || null;
}

export async function createDevotee(data: {
  village_id: number;
  name: string;
  mobile_number: string;
  basic_details?: string;
}): Promise<{ success: boolean; devotee_id?: number; error?: string }> {
  try {
    const rows = await query<{ id: number }>(
      `INSERT INTO devotees (village_id, name, mobile_number, basic_details)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [data.village_id, data.name.trim(), data.mobile_number.trim(), data.basic_details || null]
    );
    revalidatePath("/admin/devotees");
    return { success: true, devotee_id: rows[0].id };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    if (msg.includes("unique") || msg.includes("duplicate")) {
      return {
        success: false,
        error: "हा मोबाईल नंबर आधीच नोंदणीकृत आहे (Mobile number already registered)",
      };
    }
    return { success: false, error: msg };
  }
}

// ============================================
// BOOKING ACTIONS
// ============================================

export async function getBookingsForVillage(
  villageId: number,
  month: number,
  year: number
): Promise<Booking[]> {
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate =
    month === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(month + 1).padStart(2, "0")}-01`;

  return query<Booking>(
    `SELECT b.*, d.name as devotee_name, d.mobile_number
     FROM aarti_bookings b
     LEFT JOIN devotees d ON b.devotee_id = d.id
     WHERE b.village_id = $1
       AND b.booking_date >= $2::date
       AND b.booking_date < $3::date
       AND b.status = 'confirmed'
     ORDER BY b.booking_date ASC`,
    [villageId, startDate, endDate]
  );
}

export async function getAllBookings(): Promise<Booking[]> {
  return query<Booking>(
    `SELECT b.*, d.name as devotee_name, d.mobile_number, v.name as village_name
     FROM aarti_bookings b
     LEFT JOIN devotees d ON b.devotee_id = d.id
     LEFT JOIN villages v ON b.village_id = v.id
     ORDER BY b.booking_date DESC`
  );
}

export async function createBooking(data: {
  village_id: number;
  devotee_id: number;
  booking_date: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bookingDate = new Date(data.booking_date);
    if (bookingDate < today) {
      return { success: false, error: "भूतकालीन तारखेवर बुकिंग करता येत नाही (Cannot book past dates)" };
    }

    // Check if the date is already booked for this village
    const existing = await query(
      `SELECT id FROM aarti_bookings
       WHERE village_id = $1 AND booking_date = $2 AND status = 'confirmed'`,
      [data.village_id, data.booking_date]
    );

    if (existing.length > 0) {
      return {
        success: false,
        error: "ही तारीख आधीच बुक केलेली आहे (This date is already booked)",
      };
    }

    await query(
      `INSERT INTO aarti_bookings (village_id, devotee_id, booking_date, status)
       VALUES ($1, $2, $3, 'confirmed')`,
      [data.village_id, data.devotee_id, data.booking_date]
    );

    // Send booking confirmation SMS
    try {
      const devoteeRows = await query<{ name: string; mobile_number: string }>(
        "SELECT name, mobile_number FROM devotees WHERE id = $1",
        [data.devotee_id]
      );
      const villageRows = await query<{ name: string }>(
        "SELECT name FROM villages WHERE id = $1",
        [data.village_id]
      );

      if (devoteeRows[0] && villageRows[0]) {
        const { sendSMS, formatBookingConfirmation } = await import("./sms");
        const msg = formatBookingConfirmation(
          devoteeRows[0].name,
          villageRows[0].name,
          data.booking_date
        );
        await sendSMS(devoteeRows[0].mobile_number, msg);
      }
    } catch (smsError) {
      // Don't fail the booking if SMS fails
      console.error("Booking confirmation SMS failed:", smsError);
    }

    revalidatePath(`/village/${data.village_id}`);
    revalidatePath("/admin/bookings");
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    if (msg.includes("unique") || msg.includes("duplicate")) {
      return {
        success: false,
        error: "ही तारीख आधीच बुक केलेली आहे (This date is already booked)",
      };
    }
    return { success: false, error: msg };
  }
}

export async function cancelBooking(
  bookingId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    await query(
      "UPDATE aarti_bookings SET status = 'cancelled' WHERE id = $1",
      [bookingId]
    );
    revalidatePath("/admin/bookings");
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: msg };
  }
}

// ============================================
// COMBINED BOOKING FLOW (for public users)
// ============================================

export async function bookAartiSlot(formData: FormData): Promise<{
  success: boolean;
  error?: string;
}> {
  const villageId = Number(formData.get("village_id"));
  const bookingDate = formData.get("booking_date") as string;
  const name = formData.get("name") as string;
  const mobile = formData.get("mobile_number") as string;
  const details = formData.get("basic_details") as string;

  if (!villageId || !bookingDate || !name || !mobile) {
    return { success: false, error: "सर्व आवश्यक फील्ड भरा (All required fields must be filled)" };
  }

  // Validate mobile number (Indian format)
  const mobileClean = mobile.trim().replace(/\s/g, "");
  if (!/^[6-9]\d{9}$/.test(mobileClean)) {
    return {
      success: false,
      error: "कृपया वैध 10-अंकी मोबाईल नंबर प्रविष्ट करा (Please enter a valid 10-digit mobile number)",
    };
  }

  try {
    // Find or create devotee
    let devotee = await findDevoteeByMobile(mobileClean);

    if (!devotee) {
      const result = await createDevotee({
        village_id: villageId,
        name: name.trim(),
        mobile_number: mobileClean,
        basic_details: details?.trim() || undefined,
      });

      if (!result.success) {
        return { success: false, error: result.error };
      }

      devotee = await findDevoteeByMobile(mobileClean);
    }

    if (!devotee) {
      return { success: false, error: "भक्त तयार करण्यात अयशस्वी (Failed to create devotee)" };
    }

    // Create booking
    return await createBooking({
      village_id: villageId,
      devotee_id: devotee.id,
      booking_date: bookingDate,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: msg };
  }
}
