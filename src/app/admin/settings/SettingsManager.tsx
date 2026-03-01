"use client";

import { useState, useTransition } from "react";
import { toggleSMSEnabled } from "@/lib/actions";

export default function SettingsManager({
  initialSMSEnabled,
}: {
  initialSMSEnabled: boolean;
}) {
  const [smsEnabled, setSmsEnabled] = useState(initialSMSEnabled);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const handleToggle = () => {
    const newValue = !smsEnabled;
    startTransition(async () => {
      const result = await toggleSMSEnabled(newValue);
      if (result.success) {
        setSmsEnabled(newValue);
        setMessage(newValue ? "SMS सेवा चालू केली" : "SMS सेवा बंद केली");
      } else {
        setMessage(`Error: ${result.error}`);
      }
      setTimeout(() => setMessage(null), 3000);
    });
  };

  return (
    <div className="space-y-6">
      {/* SMS Toggle Card */}
      <div className="card">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-lg font-heading font-bold text-maratha-charcoal mb-1">
              SMS सेवा (SMS Service)
            </h2>
            <p className="text-sm text-gray-600 mb-2">
              Fast2SMS द्वारे बुकिंग कन्फर्मेशन आणि रिमाइंडर SMS पाठवा.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
              <span>⚠️</span>
              <span>प्रत्येक SMS ला ₹6 खर्च येतो. टेस्टिंग पूर्ण झाल्यावरच चालू करा.</span>
            </div>
          </div>

          <button
            onClick={handleToggle}
            disabled={isPending}
            className={`relative inline-flex h-8 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-bhagwa-500 focus:ring-offset-2 ${
              smsEnabled ? "bg-green-500" : "bg-gray-300"
            } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
            role="switch"
            aria-checked={smsEnabled}
            aria-label="Toggle SMS"
          >
            <span
              className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                smsEnabled ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Status indicator */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                smsEnabled ? "bg-green-500 animate-pulse" : "bg-gray-400"
              }`}
            />
            <span className="text-sm font-medium text-gray-700">
              स्थिती:{" "}
              <span className={smsEnabled ? "text-green-600" : "text-gray-500"}>
                {smsEnabled ? "चालू (ON)" : "बंद (OFF)"}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Toast message */}
      {message && (
        <div className="fixed bottom-4 right-4 bg-maratha-charcoal text-white px-4 py-3 rounded-lg shadow-lg text-sm animate-fade-in z-50">
          {message}
        </div>
      )}
    </div>
  );
}
