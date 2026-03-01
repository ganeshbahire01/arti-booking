import Link from "next/link";
import { Village } from "@/lib/actions";

interface VillageCardProps {
  village: Village;
}

export default function VillageCard({ village }: VillageCardProps) {
  return (
    <Link href={`/village/${village.id}`} className="group block">
      <div className="card group-hover:border-bhagwa-300 group-hover:-translate-y-1 transition-all duration-300">
        <div className="flex items-center gap-4">
          {/* Icon */}
          <div className="w-14 h-14 bg-gradient-to-br from-bhagwa-400 to-bhagwa-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
            <span className="text-2xl">🏛️</span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-heading font-bold text-lg text-maratha-charcoal group-hover:text-bhagwa-600 transition-colors truncate">
              {village.name}
            </h3>
            <p className="text-sm text-gray-500">
              आरती तारीख पहा आणि बुक करा
            </p>
          </div>

          {/* Arrow */}
          <div className="text-bhagwa-400 group-hover:text-bhagwa-600 group-hover:translate-x-1 transition-all">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}
