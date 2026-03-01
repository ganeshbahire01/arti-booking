import { getAllBookings, getVillages, getDevotees, Booking, Village, Devotee } from "@/lib/actions";
import BookingManager from "./BookingManager";

export const dynamic = "force-dynamic";

export default async function BookingsAdminPage() {
  let bookings: Booking[] = [];
  let villages: Village[] = [];
  let devotees: Devotee[] = [];
  let dbError = false;

  try {
    [bookings, villages, devotees] = await Promise.all([
      getAllBookings(),
      getVillages(),
      getDevotees(),
    ]);
  } catch {
    dbError = true;
  }

  if (dbError) {
    return (
      <div className="card text-center">
        <p className="text-gray-500">डेटाबेस कनेक्शन अयशस्वी</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-heading font-bold text-maratha-charcoal mb-6">
        📅 बुकिंग व्यवस्थापन
      </h1>
      <BookingManager initialBookings={bookings} villages={villages} allDevotees={devotees} />
    </div>
  );
}
