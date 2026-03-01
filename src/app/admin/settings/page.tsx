import { getSMSEnabled } from "@/lib/actions";
import SettingsManager from "./SettingsManager";

export const dynamic = "force-dynamic";

export default async function SettingsAdminPage() {
  let smsEnabled = false;
  let dbError = false;

  try {
    smsEnabled = await getSMSEnabled();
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
        ⚙️ सेटिंग्स
      </h1>
      <SettingsManager initialSMSEnabled={smsEnabled} />
    </div>
  );
}
