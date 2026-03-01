import { getVillages, Village } from "@/lib/actions";
import VillageManager from "./VillageManager";

export const dynamic = "force-dynamic";

export default async function VillagesAdminPage() {
  let villages: Village[] = [];
  let dbError = false;

  try {
    villages = await getVillages();
  } catch {
    dbError = true;
  }

  if (dbError) {
    return (
      <div className="card text-center">
        <p className="text-gray-500">डेटाबेस कनेक्शन अयशस्वी</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-heading font-bold text-maratha-charcoal mb-6">
        🏘️ गावे व्यवस्थापन
      </h1>
      <VillageManager initialVillages={villages} />
    </div>
  );
}
