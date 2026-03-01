"use client";

import { useState, useTransition } from "react";
import { Devotee, Village, createDevotee } from "@/lib/actions";
import { useRouter } from "next/navigation";

interface DevoteeManagerProps {
  initialDevotees: Devotee[];
  villages: Village[];
}

export default function DevoteeManager({
  initialDevotees,
  villages,
}: DevoteeManagerProps) {
  const [devotees, setDevotees] = useState(initialDevotees);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVillage, setFilterVillage] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Form fields
  const [formName, setFormName] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formVillageId, setFormVillageId] = useState<number>(villages[0]?.id || 0);
  const [formDetails, setFormDetails] = useState("");

  const filteredDevotees = devotees.filter((d) => {
    const matchesSearch =
      !searchTerm ||
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.mobile_number.includes(searchTerm);
    const matchesVillage = !filterVillage || d.village_id === filterVillage;
    return matchesSearch && matchesVillage;
  });

  const handleAdd = () => {
    if (!formName.trim() || !formMobile.trim() || !formVillageId) return;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await createDevotee({
        village_id: formVillageId,
        name: formName.trim(),
        mobile_number: formMobile.trim(),
        basic_details: formDetails.trim() || undefined,
      });

      if (result.success) {
        setSuccess("भक्त यशस्वीरित्या जोडला!");
        setFormName("");
        setFormMobile("");
        setFormDetails("");
        setShowForm(false);
        router.refresh();
        const { getDevotees } = await import("@/lib/actions");
        const updated = await getDevotees();
        setDevotees(updated);
      } else {
        setError(result.error || "भक्त जोडण्यात अयशस्वी");
      }
    });
  };

  return (
    <div>
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 flex gap-3">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field flex-1"
            placeholder="नाव किंवा मोबाईल शोधा..."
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
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-bhagwa whitespace-nowrap"
        >
          {showForm ? "बंद करा ✕" : "नवीन भक्त +"}
        </button>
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

      {/* Add Devotee Form */}
      {showForm && (
        <div className="card mb-6 border-bhagwa-300">
          <h2 className="font-heading font-bold text-lg text-maratha-charcoal mb-4">
            नवीन भक्त नोंदणी
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                नाव <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="input-field"
                placeholder="भक्ताचे पूर्ण नाव"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                मोबाईल नंबर <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formMobile}
                onChange={(e) => setFormMobile(e.target.value)}
                className="input-field"
                placeholder="10 अंकी मोबाईल नंबर"
                maxLength={10}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                गाव <span className="text-red-500">*</span>
              </label>
              <select
                value={formVillageId}
                onChange={(e) => setFormVillageId(Number(e.target.value))}
                className="input-field"
              >
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                तपशील
              </label>
              <input
                type="text"
                value={formDetails}
                onChange={(e) => setFormDetails(e.target.value)}
                className="input-field"
                placeholder="पत्ता किंवा इतर माहिती (ऐच्छिक)"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleAdd}
              disabled={isPending || !formName.trim() || !formMobile.trim()}
              className="btn-bhagwa disabled:opacity-50"
            >
              {isPending ? "जोडत आहे..." : "भक्त जोडा"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="btn-outline"
            >
              रद्द करा
            </button>
          </div>
        </div>
      )}

      {/* Devotees List */}
      <div className="card">
        <h2 className="font-heading font-bold text-lg text-maratha-charcoal mb-4">
          भक्तगणांची यादी ({filteredDevotees.length})
        </h2>

        {filteredDevotees.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            {searchTerm || filterVillage
              ? "कोणतेही परिणाम सापडले नाहीत"
              : "अद्याप कोणतेही भक्त नोंदणीकृत नाहीत"}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-bhagwa-100">
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                    नाव
                  </th>
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700">
                    मोबाईल
                  </th>
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700 hidden md:table-cell">
                    गाव
                  </th>
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700 hidden lg:table-cell">
                    तपशील
                  </th>
                  <th className="text-left py-3 px-2 font-heading font-semibold text-bhagwa-700 hidden lg:table-cell">
                    नोंदणी
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredDevotees.map((devotee) => (
                  <tr
                    key={devotee.id}
                    className="border-b border-gray-100 hover:bg-bhagwa-50/30"
                  >
                    <td className="py-2.5 px-2 font-medium">
                      {devotee.name}
                    </td>
                    <td className="py-2.5 px-2 text-gray-600 font-mono text-xs">
                      {devotee.mobile_number}
                    </td>
                    <td className="py-2.5 px-2 text-gray-600 hidden md:table-cell">
                      {devotee.village_name || "—"}
                    </td>
                    <td className="py-2.5 px-2 text-gray-500 text-xs hidden lg:table-cell max-w-[200px] truncate">
                      {devotee.basic_details || "—"}
                    </td>
                    <td className="py-2.5 px-2 text-gray-500 text-xs hidden lg:table-cell">
                      {new Date(devotee.created_at).toLocaleDateString("mr-IN")}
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
