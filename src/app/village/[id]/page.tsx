import { getVillageById, getBookingsForVillage } from "@/lib/actions";
import Calendar from "@/components/Calendar";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface VillagePageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: VillagePageProps) {
  const village = await getVillageById(Number(params.id));
  return {
    title: village
      ? `${village.name} - आरती कॅलेंडर | Aarti Booking`
      : "गाव सापडले नाही",
  };
}

export default async function VillagePage({ params }: VillagePageProps) {
  const villageId = Number(params.id);

  if (isNaN(villageId)) {
    notFound();
  }

  const village = await getVillageById(villageId);

  if (!village) {
    notFound();
  }

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const bookings = await getBookingsForVillage(villageId, currentMonth, currentYear);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-bhagwa-500 transition-colors">
          मुखपृष्ठ
        </Link>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-maratha-charcoal font-medium">{village.name}</span>
      </nav>

      {/* Village Header */}
      <div className="card mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-bhagwa-400 to-bhagwa-600 rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-3xl">🏛️</span>
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-heading font-bold text-maratha-charcoal">
              {village.name}
            </h1>
            <p className="text-gray-500 text-sm">
              आरती कॅलेंडर - उपलब्ध तारखेवर क्लिक करून बुकिंग करा
            </p>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="card">
        <Calendar
          villageId={villageId}
          villageName={village.name}
          initialBookings={bookings}
          initialMonth={currentMonth}
          initialYear={currentYear}
        />
      </div>

      {/* Instructions */}
      <div className="mt-6 bg-bhagwa-50 border border-bhagwa-200 rounded-xl p-5">
        <h3 className="font-heading font-bold text-bhagwa-700 mb-2">
          📋 बुकिंग सूचना
        </h3>
        <ul className="text-sm text-bhagwa-800 space-y-1.5">
          <li>• <strong>हिरवी/नारंगी</strong> तारीख = उपलब्ध (बुक करण्यासाठी क्लिक करा)</li>
          <li>• <strong>लाल</strong> तारीख = आधीच बुक केलेली (बदलता येत नाही)</li>
          <li>• <strong>राखाडी</strong> तारीख = भूतकालीन (बुक करता येत नाही)</li>
          <li>• प्रत्येक तारखेला फक्त एक आरती बुकिंग उपलब्ध आहे</li>
          <li>• बुकिंगच्या 2 दिवस आधी SMS स्मरणपत्र पाठवले जाईल</li>
        </ul>
      </div>
    </div>
  );
}
