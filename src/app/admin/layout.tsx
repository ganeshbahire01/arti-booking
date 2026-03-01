"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminLinks = [
  { href: "/admin", label: "डॅशबोर्ड", icon: "📊" },
  { href: "/admin/villages", label: "गावे", icon: "🏘️" },
  { href: "/admin/devotees", label: "भक्तगण", icon: "🙏" },
  { href: "/admin/bookings", label: "बुकिंग", icon: "📅" },
  { href: "/admin/settings", label: "सेटिंग्स", icon: "⚙️" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Login page — render without admin chrome
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Admin Header Bar */}
      <div className="bg-maratha-charcoal text-white py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg text-bhagwa-400">
              ⚙️ प्रशासक पॅनेल (Admin)
            </h2>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                ← मुखपृष्ठ
              </Link>
              <a
                href="/api/auth/logout"
                className="text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                लॉगआउट
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Admin Navigation Tabs */}
        <nav className="flex flex-wrap gap-2 mb-8 bg-white rounded-xl p-2 shadow-sm border border-bhagwa-100">
          {adminLinks.map((link) => {
            const isActive =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-bhagwa-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-bhagwa-50 hover:text-bhagwa-600"
                }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Content */}
        {children}
      </div>
    </div>
  );
}
