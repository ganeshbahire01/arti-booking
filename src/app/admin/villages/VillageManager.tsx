"use client";

import { useState, useTransition } from "react";
import { Village, createVillage, updateVillage, deleteVillage } from "@/lib/actions";
import { useRouter } from "next/navigation";

interface VillageManagerProps {
  initialVillages: Village[];
}

export default function VillageManager({ initialVillages }: VillageManagerProps) {
  const [villages, setVillages] = useState(initialVillages);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    clearMessages();

    startTransition(async () => {
      const result = await createVillage(newName);
      if (result.success) {
        setNewName("");
        setSuccess("गाव यशस्वीरित्या जोडले!");
        router.refresh();
        // Re-fetch
        const { getVillages } = await import("@/lib/actions");
        const updated = await getVillages();
        setVillages(updated);
      } else {
        setError(result.error || "गाव जोडण्यात अयशस्वी");
      }
    });
  };

  const handleUpdate = (id: number) => {
    if (!editName.trim()) return;
    clearMessages();

    startTransition(async () => {
      const result = await updateVillage(id, editName);
      if (result.success) {
        setEditingId(null);
        setEditName("");
        setSuccess("गाव अद्ययावत केले!");
        router.refresh();
        const { getVillages } = await import("@/lib/actions");
        const updated = await getVillages();
        setVillages(updated);
      } else {
        setError(result.error || "अद्ययावत करण्यात अयशस्वी");
      }
    });
  };

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`"${name}" हे गाव हटवायचे आहे का? सर्व संबंधित डेटा हटवला जाईल.`)) {
      return;
    }
    clearMessages();

    startTransition(async () => {
      const result = await deleteVillage(id);
      if (result.success) {
        setSuccess("गाव हटवले!");
        router.refresh();
        const { getVillages } = await import("@/lib/actions");
        const updated = await getVillages();
        setVillages(updated);
      } else {
        setError(result.error || "हटवण्यात अयशस्वी");
      }
    });
  };

  return (
    <div>
      {/* Add Village Form */}
      <div className="card mb-6">
        <h2 className="font-heading font-bold text-lg text-maratha-charcoal mb-4">
          नवीन गाव जोडा
        </h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="input-field flex-1"
            placeholder="गावाचे नाव (उदा. शिवनेरी)"
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <button
            onClick={handleAdd}
            disabled={isPending || !newName.trim()}
            className="btn-bhagwa whitespace-nowrap disabled:opacity-50"
          >
            {isPending ? "जोडत आहे..." : "जोडा +"}
          </button>
        </div>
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

      {/* Villages List */}
      <div className="card">
        <h2 className="font-heading font-bold text-lg text-maratha-charcoal mb-4">
          गावांची यादी ({villages.length})
        </h2>

        {villages.length === 0 ? (
          <p className="text-gray-500 text-center py-8">अद्याप कोणतेही गाव जोडलेले नाही</p>
        ) : (
          <div className="space-y-3">
            {villages.map((village) => (
              <div
                key={village.id}
                className="flex items-center justify-between p-4 bg-bhagwa-50/30 rounded-lg border border-bhagwa-100 hover:border-bhagwa-200 transition-colors"
              >
                {editingId === village.id ? (
                  <div className="flex items-center gap-3 flex-1">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="input-field flex-1"
                      autoFocus
                      onKeyDown={(e) => e.key === "Enter" && handleUpdate(village.id)}
                    />
                    <button
                      onClick={() => handleUpdate(village.id)}
                      disabled={isPending}
                      className="btn-bhagwa text-sm py-2 px-4"
                    >
                      सेव्ह करा
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(null);
                        setEditName("");
                      }}
                      className="text-gray-500 hover:text-gray-700 text-sm"
                    >
                      रद्द
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="text-xl">🏛️</span>
                      <div>
                        <p className="font-heading font-bold text-maratha-charcoal">
                          {village.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          ID: {village.id} | Added:{" "}
                          {new Date(village.created_at).toLocaleDateString("mr-IN")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingId(village.id);
                          setEditName(village.name);
                          clearMessages();
                        }}
                        className="text-bhagwa-500 hover:text-bhagwa-700 p-2 rounded-lg hover:bg-bhagwa-50 transition-colors"
                        title="संपादित करा"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(village.id, village.name)}
                        disabled={isPending}
                        className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                        title="हटवा"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
