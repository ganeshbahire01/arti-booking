import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { sendSMS, formatReminderMessage } from "@/lib/sms";

// This endpoint is designed to be triggered by a daily CRON job
// For Vercel Cron: add to vercel.json
// {
//   "crons": [{ "path": "/api/cron/sms-reminders", "schedule": "0 7 * * *" }]
// }

interface BookingRow {
  booking_date: string;
  devotee_name: string;
  mobile_number: string;
  village_name: string;
}

export async function GET(request: NextRequest) {
  // Verify cron secret for security
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && cronSecret !== "your_cron_secret_here") {
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Query bookings for today, tomorrow, and day-after-tomorrow
    const reminderDays = [0, 1, 2];
    const results: { day: number; sent: number; failed: number }[] = [];

    for (const daysAhead of reminderDays) {
      const targetDate = new Date(today);
      targetDate.setDate(targetDate.getDate() + daysAhead);
      const dateStr = targetDate.toISOString().split("T")[0];

      const bookings = await query<BookingRow>(
        `SELECT b.booking_date, d.name as devotee_name, d.mobile_number, v.name as village_name
         FROM aarti_bookings b
         JOIN devotees d ON b.devotee_id = d.id
         JOIN villages v ON b.village_id = v.id
         WHERE b.booking_date = $1::date AND b.status = 'confirmed'`,
        [dateStr]
      );

      let sent = 0;
      let failed = 0;

      for (const booking of bookings) {
        const message = formatReminderMessage(
          booking.devotee_name,
          booking.village_name,
          booking.booking_date,
          daysAhead
        );

        const result = await sendSMS(booking.mobile_number, message);
        if (result.success) {
          sent++;
        } else {
          failed++;
          console.error(
            `SMS failed for ${booking.mobile_number}: ${result.message}`
          );
        }
      }

      results.push({ day: daysAhead, sent, failed });
    }

    return NextResponse.json({
      success: true,
      message: "SMS reminders processed",
      results,
      processedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Cron SMS error:", error);
    return NextResponse.json(
      { error: "Failed to process SMS reminders" },
      { status: 500 }
    );
  }
}
