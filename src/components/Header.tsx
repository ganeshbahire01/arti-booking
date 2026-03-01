"use client";

import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-bhagwa-500 via-bhagwa-600 to-bhagwa-700 shadow-lg">
      <div className="maratha-border" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <span className="text-bhagwa-500 font-heading font-bold text-lg">
                🚩
              </span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-white font-heading font-bold text-lg leading-tight">
                आरती बुकिंग
              </h1>
              <p className="text-bhagwa-100 text-xs">
                Aarti Booking System
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-white/90 hover:text-white font-medium transition-colors"
            >
              मुखपृष्ठ
            </Link>
            <Link
              href="/#villages"
              className="text-white/90 hover:text-white font-medium transition-colors"
            >
              गावे
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-white/20 mt-2 pt-4">
            <nav className="flex flex-col gap-3">
              <Link
                href="/"
                className="text-white/90 hover:text-white font-medium transition-colors px-2 py-1"
                onClick={() => setMenuOpen(false)}
              >
                🏠 मुखपृष्ठ (Home)
              </Link>
              <Link
                href="/#villages"
                className="text-white/90 hover:text-white font-medium transition-colors px-2 py-1"
                onClick={() => setMenuOpen(false)}
              >
                🏘️ गावे (Villages)
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
