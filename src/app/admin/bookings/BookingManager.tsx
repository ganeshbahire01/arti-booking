"use client";

import { useState, useTransition, useEffect, useMemo } from "react";
import { Booking, Village, Devotee, cancelBooking, createBooking } from "@/lib/actions";
import { useRouter } from "next/navigation";

interface BookingManagerProps {
  initialBookings: Booking[];
  villages: Village[];
  allDevotees: Devotee[];
}

const MONTHS_MARATHI = [
  "जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून",
  "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर",
];
const DAYS_MARATHI = ["रवि", "सोम", "मंगळ", "बुध", "गुरु", "शुक्र", "शनि"];

type ViewTab = "list" | "calendar" | "create";

export default function BookingManager({
  initialBookings,
  villages,
  allDevotees,
}: BookingManagerProps) {
  const [bookings, setBookings] = useState(initialBookings);
  const [activeTab, setActiveTab] = useState<ViewTab>("list");

  // Filters (list view)
  const [filterVillage, setFilterVillage] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Calendar state
  const [calMonth, setCalMonth] = useState(new Date().getMonth() + 1);
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calVillage, setCalVillage] = useState<number | null>(null);

  // Create booking form
  const [formVillageId, setFormVillageId] = useState<number>(0);
  const [formDevoteeId, setFormDevoteeId] = useState<number>(0);
  const [formDate, setFormDate] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Filter devotees by selected village
  const villageDevotees = useMemo(
    () =>
      formVillageId
        ? allDevotees.filter((d) => d.village_id === formVillageId)
        : [],
    [formVillageId, allDevotees]
  );

  // Reset devotee selection when village changes
  useEffect(() => {
    setFormDevoteeId(0);
  }, [formVillageId]);

  const refreshBookings = async () => {
    const { getAllBookings } = await import("@/lib/actions");
    const updated = await getAllBookings();
    setBookings(updated);
  };

  // ---- LIST VIEW LOGIC ----
  const filteredBookings = bookings.filter((b) => {
    const matchesVillage = !filterVillage || b.village_id === filterVillage;
    const matchesStatus = filterStatus === "all" || b.status === filterStatus;
    const matchesSearch =
      !searchTerm ||
      (b.devotee_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.mobile_number || "").includes(searchTerm);
    return matchesVillage && matchesStatus && matchesSearch;
  });

  const upcomingCount = filteredBookings.filter(
    (b) => b.status === "confirmed" && new Date(b.booking_date) >= today
  ).length;
  const pastCount = filteredBookings.filter(
    (b) => b.status === "confirmed" && new Date(b.booking_date) < today
  ).length;
  const cancelledCount = filteredBookings.filter(
    (b) => b.status === "cancelled"
  ).length;

  const handleCancel = (bookingId: number, devoteeName: string) => {
    if (!confirm(`"${devoteeName}" यांचे बुकिंग रद्द करायचे आहे का?`)) return;
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await cancelBooking(bookingId);
      if (result.success) {
        setSuccess("बुकिंग रद्द केले!");
        router.refresh();
        await refreshBookings();
      } else {
        setError(result.error || "रद्द करण्यात अयशस्वी");
      }
    });
  };

  // ---- CREATE BOOKING LOGIC ----
  const handleCreateBooking = () => {
    if (!formVillageId || !formDevoteeId || !formDate) return;
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await createBooking({
        village_id: formVillageId,
        devotee_id: formDevoteeId,
        booking_date: formDate,
      });
      if (result.success) {
        setSuccess("बुकिंग यशस्वी! (Booking created successfully)");
        setFormDate("");
        setFormDevoteeId(0);
        router.refresh();
        await refreshBookings();
      } else {
        setError(result.error || "बुकिंग अयशस्वी");
      }
    });
  };

  // ---- CALENDAR VIEW LOGIC ----
  const calBookings = bookings.filter((b) => {
    if (b.status !== "confirmed") return false;
    if (calVillage && b.village_id !== calVillage) return false;
    const d = new Date(b.booking_date);
    return d.getMonth() + 1 === calMonth && d.getFullYear() === calYear;
  });

  const calBookingMap = new Map<number, Booking[]>();
  calBookings.forEach((b) => {
    const day = new Date(b.booking_date).getDate();
    const arr = calBookingMap.get(day) || [];
    arr.push(b);
    calBookingMap.set(day, arr);
  });

  const firstDayOfMonth = new Date(calYear, calMonth - 1, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth, 0).getDate();

  const calendarCells = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarCells.push(<div key={`e-${i}`} />);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(calYear, calMonth - 1, day);
    dateObj.setHours(0, 0, 0, 0);
    const isToday = dateObj.getTime() === today.getTime();
    const dayBookings = calBookingMap.get(day) || [];
    const hasBookings = dayBookings.length > 0;

    calendarCells.push(
      <div
        key={day}
        className={`min-h-[4.5rem] md:min-h-[5.5rem] rounded-lg border p-1.5 text-xs transition-all ${
          hasBookings
            ? "bg-red-50 border-red-200"
            : dateObj < today
              ? "bg-gray-50 border-gray-200 text-gray-400"
              : "bg-green-50 border-green-200"
        } ${isToday ? "ring-2 ring-bhagwa-500 ring-offset-1" : ""}`}
      >
        <div className={`font-bold text-sm mb-0.5 ${hasBookings ? "text-red-700" : isToday ? "text-bhagwa-600" : ""}`}>
          {day}
        </div>
        {dayBookings.map((b) => (
          <div
            key={b.id}
            className="bg-white/80 rounded px-1 py-0.5 mb-0.5 text-[10px] md:text-xs truncate border border-red-100"
            title={`${b.devotee_name} — ${b.village_name} — ${b.mobile_number}`}
          >
            <span className="font-semibold text-maratha-charcoal">{b.devotee_name}</span>
            {!calVillage && (
              <span className="text-gray-500 ml-1">({b.village_name})</span>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card bg-green-50 border-green-200 text-center">
          <p className="text-2xl font-bold text-green-700">{upcomingCount}</p>
          <p className="text-xs text-green-600 font-medium">आगामी (Upcoming)</p>
        </div>
        <div className="card bg-gray-50 border-gray-200 text-center">
          <p className="text-2xl font-bold text-gray-700">{pastCount}</p>
          <p className="text-xs text-gray-600 font-medium">पूर्ण (Past)</p>
        </div>
        <div className="card bg-red-50 border-red-200 text-center">
          <p className="text-2xl font-bold text-red-700">{cancelledCount}</p>
          <p className="text-xs text-red-600 font-medium">रद्द (Cancelled)</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-6 bg-white rounded-xl p-1.5 shadow-sm border border-bhagwa-100">
        {(
          [
            { key: "list" as ViewTab, label: "📋 यादी (List)" },
            { key: "calendar" as ViewTab, label: "📅 कॅलेंडर (Calendar)" },
            { key: "create" as ViewTab, label: "➕ नवीन बुकिंग (New)" },
          ]
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key);
              setError(null);
              setSuccess(null);
            }}
            className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-medium transition-all text-center ${
              activeTab === tab.key
                ? "bg-bhagwa-500 text-white shadow-md"
                : "text-gray-600 hover:bg-bhagwa-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-red-700 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-green-700 text-sm">
          {success}
        </div>
      )}

      {/* ======================== CREATE BOOKING TAB ======================== */}
      {activeTab === "create" && (
        <div className="card border-bhagwa-300">
          <h2 className="font-heading font-bold text-xl text-maratha-charcoal mb-6">
            नवीन आरती बुकिंग तयार करा
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Step 1: Select Village */}
            <div>
              <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
                <span className="inline-flex items-center justify-center w-6 h-6 bg-bhagwa-500 text-white rounded-full text-xs font-bold mr-2">1</span>
                गाव निवडा (Select Village) <span className="text-red-500">*</span>
              </label>
              <select
                value={formVillageId || ""}
                onChange={(e) => setFormVillageId(Number(e.target.value))}
                className="input-field"
              >
                <option value="">-- गाव निवडा --</option>
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Select Devotee */}
            <div>
              <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
                <span className="inline-flex items-center justify-center w-6 h-6 bg-bhagwa-500 text-white rounded-full text-xs font-bold mr-2">2</span>
                भक्त निवडा (Select Devotee) <span className="text-red-500">*</span>
              </label>
              {!formVillageId ? (
                <div className="input-field bg-gray-50 text-gray-400 cursor-not-allowed">
                  आधी गाव निवडा
                </div>
              ) : villageDevotees.length === 0 ? (
                <div className="input-field bg-yellow-50 text-yellow-700 border-yellow-300">
                  या गावात कोणतेही भक्त नोंदणीकृत नाहीत. कृपया आधी भक्तगण पॅनेलमधून भक्त जोडा.
                </div>
              ) : (
                <select
                  value={formDevoteeId || ""}
                  onChange={(e) => setFormDevoteeId(Number(e.target.value))}
                  className="input-field"
                >
                  <option value="">-- भक्त निवडा --</option>
                  {villageDevotees.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.mobile_number})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Step 3: Select Date */}
            <div>
              <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
                <span className="inline-flex items-center justify-center w-6 h-6 bg-bhagwa-500 text-white rounded-full text-xs font-bold mr-2">3</span>
                तारीख निवडा (Select Date) <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="input-field"
              />
            </div>

            {/* Preview */}
            <div>
              <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
                पूर्वावलोकन (Preview)
              </label>
              <div className="bg-bhagwa-50 border border-bhagwa-200 rounded-lg p-3 min-h-[3rem] text-sm">
                {formVillageId && formDevoteeId && formDate ? (
                  <div className="space-y-1">
                    <p>
                      <strong>गाव:</strong>{" "}
                      {villages.find((v) => v.id === formVillageId)?.name}
                    </p>
                    <p>
                      <strong>भक्त:</strong>{" "}
                      {villageDevotees.find((d) => d.id === formDevoteeId)?.name}
                      <span className="text-gray-500 ml-1">
                        ({villageDevotees.find((d) => d.id === formDevoteeId)?.mobile_number})
                      </span>
                    </p>
                    <p>
                      <strong>तारीख:</strong>{" "}
                      {new Date(formDate).toLocaleDateString("mr-IN", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-400">सर्व फील्ड भरल्यानंतर पूर्वावलोकन दिसेल</p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handleCreateBooking}
              disabled={isPending || !formVillageId || !formDevoteeId || !formDate}
              className="btn-bhagwa text-lg px-8 disabled:opacity-50"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  बुक करत आहे...
                </span>
              ) : (
                "आरती बुक करा 🚩"
              )}
            </button>
          </div>
        </div>
      )}

      {/* ======================== CALENDAR VIEW TAB ======================== */}
      {activeTab === "calendar" && (
        <div className="card">
          {/* Calendar Header */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <select
              value={calVillage || ""}
              onChange={(e) => setCalVillage(e.target.value ? Number(e.target.value) : null)}
              className="input-field sm:w-auto"
            >
              <option value="">सर्व गावे (All Villages)</option>
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>

            <div className="flex-1" />

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (calMonth === 1) { setCalMonth(12); setCalYear(calYear - 1); }
                  else setCalMonth(calMonth - 1);
                }}
                className="p-2 hover:bg-bhagwa-50 rounded-lg border border-bhagwa-200 transition-colors"
              >
                <svg className="w-5 h-5 text-bhagwa-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="font-heading font-bold text-lg text-maratha-charcoal min-w-[180px] text-center">
                {MONTHS_MARATHI[calMonth - 1]} {calYear}
              </span>
              <button
                onClick={() => {
                  if (calMonth === 12) { setCalMonth(1); setCalYear(calYear + 1); }
                  else setCalMonth(calMonth + 1);
                }}
                className="p-2 hover:bg-bhagwa-50 rounded-lg border border-bhagwa-200 transition-colors"
              >
                <svg className="w-5 h-5 text-bhagwa-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mb-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-50 border border-green-200" />
              <span>उपलब्ध (Available)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-50 border border-red-200" />
              <span>बुक (Booked)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gray-50 border border-gray-200" />
              <span>भूतकालीन (Past)</span>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {DAYS_MARATHI.map((d) => (
              <div
                key={d}
                className="text-center font-heading font-bold text-bhagwa-700 text-xs py-2"
              >
                {d}
              </div>
            ))}
            {calendarCells}
          </div>

          {/* Booking count for this month */}
          <div className="mt-4 text-sm text-gray-500 text-center">
            या महिन्यात एकूण <strong className="text-bhagwa-600">{calBookings.length}</strong> बुकिंग
            {calVillage ? ` — ${villages.find((v) => v.id === calVillage)?.name}` : " — सर्व गावे"}
          </div>
        </div>
      )}

      {/* ======================== LIST VIEW TAB ======================== */}
      {activeTab === "list" && (
        <>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field flex-1"
              placeholder="भक्ताचे नाव किंवा मोबाईल शोधा..."
            />
            <select
              value={filterVillage || ""}
              onChange={(e) =>
                setFilterVillage(e.target.value ? Number(e.target.value) : null)
              }
              className="input-field w-auto"
            >
              <option value="">सर्व गावे</option>
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field w-auto"
            >
              <option value="all">सर्व स्थिती</option>
              <option value="confirmed">बुक</option>
              <option value="cancelled">रद्द</option>
            </select>
          </div>

          {/* Bookings Table */}
          <div className="card">
            <h2 className="font-heading font-bold text-lg text-maratha-charcoal mb-4">
              बुकिंग यादी ({filteredBookings.length})
            </h2>

            {filteredBookings.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                कोणतेही बुकिंग सापडले नाही
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-bhagwa-100">
                      <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                        भक्त
                      </th>
                      <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700 hidden md:table-cell">
                        गाव
                      </th>
                      <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                        तारीख
                      </th>
                      <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                        स्थिती
                      </th>
                      <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                        क्रिया
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((booking) => {
                      const bookingDate = new Date(booking.booking_date);
                      const isUpcoming = bookingDate >= today;
                      const isConfirmed = booking.status === "confirmed";

                      return (
                        <tr
                          key={booking.id}
                          className={`border-b border-gray-100 hover:bg-bhagwa-50/30 ${
                            !isConfirmed ? "opacity-60" : ""
                          }`}
                        >
                          <td className="py-2.5 px-2">
                            <div>
                              <p className="font-medium">
                                {booking.devotee_name || "—"}
                              </p>
                              <p className="text-xs text-gray-500 font-mono">
                                {booking.mobile_number}
                              </p>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-gray-600 hidden md:table-cell">
                            {booking.village_name || "—"}
                          </td>
                          <td className="py-2.5 px-2">
                            <div>
                              <p className="font-medium">
                                {bookingDate.toLocaleDateString("mr-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </p>
                              <p className="text-xs text-gray-500">
                                {bookingDate.toLocaleDateString("mr-IN", {
                                  weekday: "long",
                                })}
                              </p>
                            </div>
                          </td>
                          <td className="py-2.5 px-2">
                            <span
                              className={
                                isConfirmed
                                  ? isUpcoming
                                    ? "badge-confirmed"
                                    : "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600"
                                  : "badge-cancelled"
                              }
                            >
                              {isConfirmed
                                ? isUpcoming
                                  ? "आगामी"
                                  : "पूर्ण"
                                : "रद्द"}
                            </span>
                          </td>
                          <td className="py-2.5 px-2">
                            {isConfirmed && isUpcoming && (
                              <button
                                onClick={() =>
                                  handleCancel(
                                    booking.id,
                                    booking.devotee_name || "Unknown"
                                  )
                                }
                                disabled={isPending}
                                className="text-red-500 hover:text-red-700 text-xs font-medium hover:bg-red-50 px-2 py-1 rounded transition-colors disabled:opacity-50"
                              >
                                रद्द करा
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
