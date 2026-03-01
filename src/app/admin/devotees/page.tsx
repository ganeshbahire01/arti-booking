import { getDevotees, getVillages, Devotee, Village } from "@/lib/actions";
import DevoteeManager from "./DevoteeManager";

export const dynamic = "force-dynamic";

export default async function DevoteesAdminPage() {
  let devotees: Devotee[] = [];
  let villages: Village[] = [];
  let dbError = false;

  try {
    [devotees, villages] = await Promise.all([getDevotees(), getVillages()]);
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
        🙏 भक्तगण व्यवस्थापन
      </h1>
      <DevoteeManager initialDevotees={devotees} villages={villages} />
    </div>
  );
}
