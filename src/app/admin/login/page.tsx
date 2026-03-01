"use client";

import { Suspense, useState, useTransition } from "react";
import { adminLogin } from "@/lib/auth";
import { useSearchParams } from "next/navigation";

function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/admin";

  const handleSubmit = (formData: FormData) => {
    setError(null);
    formData.set("redirect", redirectTo);
    startTransition(async () => {
      const result = await adminLogin(formData);
      if (!result.success) {
        setError(result.error || "Login failed");
      }
    });
  };

  return (
    <div className="card border-bhagwa-200">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form action={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
              युजरनेम (Username)
            </label>
            <input
              type="text"
              name="username"
              required
              autoFocus
              className="input-field"
              placeholder="admin"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
              पासवर्ड (Password)
            </label>
            <input
              type="password"
              name="password"
              required
              className="input-field"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-bhagwa w-full mt-6 text-center text-lg"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              लॉगिन करत आहे...
            </span>
          ) : (
            "लॉगिन करा"
          )}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🚩</div>
          <h1 className="text-3xl font-heading font-bold text-maratha-charcoal">
            प्रशासक लॉगिन
          </h1>
          <p className="text-gray-500 mt-1">Admin Panel Login</p>
        </div>

        <Suspense
          fallback={
            <div className="card text-center text-gray-400 animate-pulse">
              लोड करत आहे...
            </div>
          }
        >
          <LoginForm />
        </Suspense>

        <p className="text-center text-xs text-gray-400 mt-4">
          आरती बुकिंग सेवा — प्रशासक पॅनेल
        </p>
      </div>
    </div>
  );
}
