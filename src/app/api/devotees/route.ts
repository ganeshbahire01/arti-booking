import { NextRequest, NextResponse } from "next/server";
import { getDevoteesByVillage, getDevotees } from "@/lib/actions";

export async function GET(request: NextRequest) {
  const villageId = request.nextUrl.searchParams.get("village_id");

  try {
    const devotees = villageId
      ? await getDevoteesByVillage(Number(villageId))
      : await getDevotees();
    return NextResponse.json({ devotees });
  } catch (error) {
    console.error("Error fetching devotees:", error);
    return NextResponse.json(
      { error: "Failed to fetch devotees" },
      { status: 500 }
    );
  }
}
