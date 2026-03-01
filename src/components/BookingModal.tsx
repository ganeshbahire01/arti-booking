"use client";

import { useState, useTransition } from "react";
import { bookAartiSlot } from "@/lib/actions";

interface BookingModalProps {
  villageId: number;
  villageName: string;
  bookingDate: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BookingModal({
  villageId,
  villageName,
  bookingDate,
  onClose,
  onSuccess,
}: BookingModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const formattedDate = new Date(bookingDate).toLocaleDateString("mr-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleSubmit = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const result = await bookAartiSlot(formData);
      if (result.success) {
        setSuccess(true);
        setTimeout(onSuccess, 2000);
      } else {
        setError(result.error || "बुकिंग अयशस्वी. पुन्हा प्रयत्न करा.");
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-bhagwa-500 to-bhagwa-600 p-5 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-heading font-bold text-lg">
                आरती बुकिंग
              </h3>
              <p className="text-bhagwa-100 text-sm">{villageName}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white p-1 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-5">
          {success ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h4 className="text-xl font-heading font-bold text-green-700 mb-2">
                बुकिंग यशस्वी! 🚩
              </h4>
              <p className="text-gray-600">
                तुमची आरती {formattedDate} रोजी बुक झाली आहे.
              </p>
            </div>
          ) : (
            <>
              {/* Selected Date */}
              <div className="bg-bhagwa-50 border border-bhagwa-200 rounded-lg p-3 mb-5 text-center">
                <p className="text-sm text-bhagwa-600 font-medium">निवडलेली तारीख</p>
                <p className="text-lg font-heading font-bold text-bhagwa-700">
                  {formattedDate}
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form action={handleSubmit}>
                <input type="hidden" name="village_id" value={villageId} />
                <input type="hidden" name="booking_date" value={bookingDate} />

                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
                      नाव (Name) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      className="input-field"
                      placeholder="तुमचे पूर्ण नाव"
                    />
                  </div>

                  {/* Mobile */}
                  <div>
                    <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
                      मोबाईल नंबर (Mobile) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="mobile_number"
                      required
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      className="input-field"
                      placeholder="10 अंकी मोबाईल नंबर"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      जर तुम्ही आधी नोंदणी केली असेल, तर तोच नंबर वापरा
                    </p>
                  </div>

                  {/* Basic Details */}
                  <div>
                    <label className="block text-sm font-semibold text-maratha-charcoal mb-1.5">
                      तपशील (Details)
                    </label>
                    <textarea
                      name="basic_details"
                      rows={2}
                      className="input-field resize-none"
                      placeholder="पत्ता किंवा इतर माहिती (ऐच्छिक)"
                    />
                  </div>
                </div>

                {/* Submit */}
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 btn-outline text-center"
                    disabled={isPending}
                  >
                    रद्द करा
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-bhagwa text-center"
                    disabled={isPending}
                  >
                    {isPending ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        बुक करत आहे...
                      </span>
                    ) : (
                      "बुक करा 🚩"
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
