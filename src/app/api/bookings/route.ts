import { NextRequest, NextResponse } from "next/server";
import { getBookingsForVillage } from "@/lib/actions";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const villageId = Number(searchParams.get("village_id"));
  const month = Number(searchParams.get("month"));
  const year = Number(searchParams.get("year"));

  if (!villageId || !month || !year) {
    return NextResponse.json(
      { error: "village_id, month, and year are required" },
      { status: 400 }
    );
  }

  try {
    const bookings = await getBookingsForVillage(villageId, month, year);
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
