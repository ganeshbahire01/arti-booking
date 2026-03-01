import { getVillages, getDevotees, getAllBookings, Village, Devotee, Booking } from "@/lib/actions";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  let villages: Village[] = [];
  let devotees: Devotee[] = [];
  let bookings: Booking[] = [];
  let dbError = false;

  try {
    [villages, devotees, bookings] = await Promise.all([
      getVillages(),
      getDevotees(),
      getAllBookings(),
    ]);
  } catch {
    dbError = true;
  }

  const confirmedBookings = bookings.filter((b) => b.status === "confirmed");
  const upcomingBookings = confirmedBookings.filter(
    (b) => new Date(b.booking_date) >= new Date(new Date().toDateString())
  );

  const stats = [
    {
      label: "एकूण गावे",
      sublabel: "Total Villages",
      value: villages.length,
      icon: "🏘️",
      href: "/admin/villages",
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      label: "नोंदणीकृत भक्त",
      sublabel: "Registered Devotees",
      value: devotees.length,
      icon: "🙏",
      href: "/admin/devotees",
      color: "bg-green-50 text-green-700 border-green-200",
    },
    {
      label: "एकूण बुकिंग",
      sublabel: "Total Bookings",
      value: confirmedBookings.length,
      icon: "📅",
      href: "/admin/bookings",
      color: "bg-bhagwa-50 text-bhagwa-700 border-bhagwa-200",
    },
    {
      label: "आगामी आरत्या",
      sublabel: "Upcoming Bookings",
      value: upcomingBookings.length,
      icon: "🔔",
      href: "/admin/bookings",
      color: "bg-purple-50 text-purple-700 border-purple-200",
    },
  ];

  if (dbError) {
    return (
      <div className="card max-w-lg mx-auto text-center">
        <div className="text-4xl mb-4">⚠️</div>
        <h3 className="font-heading font-bold text-lg mb-2">
          डेटाबेस कनेक्शन आवश्यक
        </h3>
        <p className="text-gray-600 mb-4">
          कृपया <code className="bg-bhagwa-50 px-2 py-0.5 rounded">.env.local</code> मध्ये DATABASE_URL सेट करा.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-heading font-bold text-maratha-charcoal mb-6">
        📊 डॅशबोर्ड
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="block group">
            <div className={`card border ${stat.color} group-hover:-translate-y-1`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{stat.icon}</span>
                <span className="text-3xl font-bold">{stat.value}</span>
              </div>
              <p className="font-heading font-semibold text-sm">{stat.label}</p>
              <p className="text-xs opacity-70">{stat.sublabel}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-bold text-xl text-maratha-charcoal">
            📅 अलीकडील बुकिंग
          </h2>
          <Link
            href="/admin/bookings"
            className="text-sm text-bhagwa-500 hover:text-bhagwa-600 font-medium"
          >
            सर्व पहा →
          </Link>
        </div>

        {bookings.length === 0 ? (
          <p className="text-gray-500 text-center py-8">अद्याप कोणतेही बुकिंग नाही</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-bhagwa-100">
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                    भक्त
                  </th>
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                    गाव
                  </th>
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                    तारीख
                  </th>
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                    स्थिती
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 10).map((booking) => (
                  <tr key={booking.id} className="border-b border-gray-100 hover:bg-bhagwa-50/30">
                    <td className="py-2.5 px-2">
                      <div>
                        <p className="font-medium">{booking.devotee_name || "—"}</p>
                        <p className="text-xs text-gray-500">{booking.mobile_number}</p>
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-gray-700">
                      {booking.village_name || "—"}
                    </td>
                    <td className="py-2.5 px-2">
                      {new Date(booking.booking_date).toLocaleDateString("mr-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-2.5 px-2">
                      <span
                        className={
                          booking.status === "confirmed"
                            ? "badge-confirmed"
                            : "badge-cancelled"
                        }
                      >
                        {booking.status === "confirmed" ? "बुक" : "रद्द"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
