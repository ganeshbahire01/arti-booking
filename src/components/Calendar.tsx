"use client";

import { useState, useTransition } from "react";
import { Booking } from "@/lib/actions";
import BookingModal from "./BookingModal";

interface CalendarProps {
  villageId: number;
  villageName: string;
  initialBookings: Booking[];
  initialMonth: number;
  initialYear: number;
}

const DAYS_MARATHI = ["रवि", "सोम", "मंगळ", "बुध", "गुरु", "शुक्र", "शनि"];
const MONTHS_MARATHI = [
  "जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून",
  "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर",
];

export default function Calendar({
  villageId,
  villageName,
  initialBookings,
  initialMonth,
  initialYear,
}: CalendarProps) {
  const [month, setMonth] = useState(initialMonth);
  const [year, setYear] = useState(initialYear);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get first day of month and total days
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  // Create booking map for quick lookup
  const bookingMap = new Map<number, Booking>();
  bookings.forEach((b) => {
    const day = new Date(b.booking_date).getDate();
    bookingMap.set(day, b);
  });

  const fetchBookings = async (m: number, y: number) => {
    startTransition(async () => {
      try {
        const res = await fetch(
          `/api/bookings?village_id=${villageId}&month=${m}&year=${y}`
        );
        const data = await res.json();
        setBookings(data.bookings || []);
      } catch {
        console.error("Failed to fetch bookings");
      }
    });
  };

  const handlePrevMonth = () => {
    const newMonth = month === 1 ? 12 : month - 1;
    const newYear = month === 1 ? year - 1 : year;
    setMonth(newMonth);
    setYear(newYear);
    fetchBookings(newMonth, newYear);
  };

  const handleNextMonth = () => {
    const newMonth = month === 12 ? 1 : month + 1;
    const newYear = month === 12 ? year + 1 : year;
    setMonth(newMonth);
    setYear(newYear);
    fetchBookings(newMonth, newYear);
  };

  const handleDayClick = (day: number) => {
    const dateObj = new Date(year, month - 1, day);
    dateObj.setHours(0, 0, 0, 0);

    // Don't allow booking past dates or already booked dates
    if (dateObj < today) return;
    if (bookingMap.has(day)) return;

    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setSelectedDate(dateStr);
    setShowModal(true);
  };

  const onBookingComplete = () => {
    setShowModal(false);
    setSelectedDate(null);
    fetchBookings(month, year);
  };

  // Build calendar grid
  const calendarDays = [];

  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(<div key={`empty-${i}`} className="p-1" />);
  }

  // Day cells
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month - 1, day);
    dateObj.setHours(0, 0, 0, 0);
    const isPast = dateObj < today;
    const isToday = dateObj.getTime() === today.getTime();
    const booking = bookingMap.get(day);
    const isBooked = !!booking;

    let dayClass = "calendar-day ";
    if (isPast) {
      dayClass += "calendar-day-past";
    } else if (isBooked) {
      dayClass += "calendar-day-booked";
    } else {
      dayClass += "calendar-day-available";
    }
    if (isToday) {
      dayClass += " calendar-day-today";
    }

    calendarDays.push(
      <div
        key={day}
        className={dayClass}
        onClick={() => !isPast && !isBooked && handleDayClick(day)}
        title={
          isBooked
            ? `बुक: ${booking.devotee_name || "Unknown"}`
            : isPast
              ? "भूतकालीन तारीख"
              : "उपलब्ध - बुक करण्यासाठी क्लिक करा"
        }
      >
        <span className="font-semibold">{day}</span>
        {isBooked && (
          <span className="text-[10px] md:text-xs truncate max-w-full px-0.5 text-red-600 font-medium">
            {booking.devotee_name?.split(" ")[0] || "बुक"}
          </span>
        )}
        {!isPast && !isBooked && (
          <span className="text-[10px] text-green-500 hidden md:block">
            उपलब्ध
          </span>
        )}
      </div>
    );
  }

  return (
    <div>
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-6 bg-gradient-to-r from-bhagwa-500 to-bhagwa-600 rounded-xl p-4 text-white shadow-md">
        <button
          onClick={handlePrevMonth}
          disabled={isPending}
          className="p-2 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="text-center">
          <h3 className="text-xl md:text-2xl font-heading font-bold">
            {MONTHS_MARATHI[month - 1]} {year}
          </h3>
          <p className="text-bhagwa-100 text-sm">{villageName}</p>
        </div>

        <button
          onClick={handleNextMonth}
          disabled={isPending}
          className="p-2 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {isPending && (
        <div className="text-center py-4 text-bhagwa-500 font-medium animate-pulse">
          लोड करत आहे...
        </div>
      )}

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
      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {/* Day headers */}
        {DAYS_MARATHI.map((day) => (
          <div
            key={day}
            className="text-center font-heading font-bold text-bhagwa-700 text-xs md:text-sm py-2"
          >
            {day}
          </div>
        ))}

        {/* Calendar days */}
        {calendarDays}
      </div>

      {/* Booking Modal */}
      {showModal && selectedDate && (
        <BookingModal
          villageId={villageId}
          villageName={villageName}
          bookingDate={selectedDate}
          onClose={() => {
            setShowModal(false);
            setSelectedDate(null);
          }}
          onSuccess={onBookingComplete}
        />
      )}
    </div>
  );
}
