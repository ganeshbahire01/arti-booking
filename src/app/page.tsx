import { getVillages, Village } from "@/lib/actions";
import VillageCard from "@/components/VillageCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let villages: Village[] = [];
  let dbError = false;

  try {
    villages = await getVillages();
  } catch {
    dbError = true;
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-maratha-charcoal via-maratha-brown to-maratha-dark text-white overflow-hidden">
        {/* Decorative background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 border-2 border-bhagwa-500 rounded-full" />
          <div className="absolute top-32 right-20 w-24 h-24 border-2 border-bhagwa-500 rounded-full" />
          <div className="absolute bottom-10 left-1/3 w-40 h-40 border-2 border-bhagwa-500 rounded-full" />
          <div className="absolute bottom-20 right-10 w-16 h-16 border-2 border-bhagwa-500 rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative">
          <div className="text-center max-w-4xl mx-auto">
            {/* Saffron flag icon */}
            <div className="mb-6">
              <span className="text-6xl md:text-7xl">🚩</span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold mb-4 leading-tight">
              <span className="text-bhagwa-400">जय शिवाजी!</span>
              <br />
              <span className="text-bhagwa-300">जय भवानी!</span>
            </h1>

            <div className="w-24 h-1 bg-bhagwa-500 mx-auto my-6 rounded-full" />

            <h2 className="text-xl md:text-2xl font-heading text-bhagwa-200 mb-4">
              आरती बुकिंग सेवा
            </h2>

            <p className="text-base md:text-lg text-gray-300 leading-relaxed max-w-2xl mx-auto mb-8">
              छत्रपती शिवाजी महाराजांच्या प्रेरणेने, आपल्या गावातील मंदिरांसाठी
              आरती तारीख बुक करा. तुमच्या गावाची निवड करा, उपलब्ध तारखा पहा
              आणि सहज बुकिंग करा.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="#villages" className="btn-bhagwa text-center text-lg px-8 py-3">
                गाव निवडा (Select Village)
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 50L48 45C96 40 192 30 288 35C384 40 480 60 576 65C672 70 768 60 864 50C960 40 1056 30 1152 35C1248 40 1344 60 1392 70L1440 80V100H0V50Z" fill="#FFF8F0"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="text-center mb-12">
          <h2 className="section-heading">कसे काम करते?</h2>
          <p className="text-gray-600 mt-4 text-lg">How it works</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: "🏘️",
              title: "गाव निवडा",
              subtitle: "Select Village",
              desc: "तुमच्या गावाची यादीतून निवड करा",
            },
            {
              icon: "📅",
              title: "तारीख पहा",
              subtitle: "View Calendar",
              desc: "उपलब्ध आणि बुक केलेल्या तारखा कॅलेंडरमध्ये पहा",
            },
            {
              icon: "✅",
              title: "बुकिंग करा",
              subtitle: "Book Slot",
              desc: "उपलब्ध तारखेवर क्लिक करून आरतीसाठी बुकिंग करा",
            },
          ].map((step, i) => (
            <div key={i} className="card text-center group">
              <div className="w-16 h-16 bg-bhagwa-50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-bhagwa-100 transition-colors">
                <span className="text-3xl">{step.icon}</span>
              </div>
              <div className="w-8 h-8 bg-bhagwa-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 text-sm font-bold">
                {i + 1}
              </div>
              <h3 className="font-heading font-bold text-xl text-maratha-charcoal mb-1">
                {step.title}
              </h3>
              <p className="text-bhagwa-600 text-sm font-medium mb-2">{step.subtitle}</p>
              <p className="text-gray-600 text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Villages Section */}
      <section id="villages" className="bg-bhagwa-50/50 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-heading">गावे निवडा</h2>
            <p className="text-gray-600 mt-4 text-lg">
              तुमचे गाव निवडा आणि आरती कॅलेंडर पहा
            </p>
          </div>

          {dbError ? (
            <div className="card max-w-lg mx-auto text-center">
              <div className="text-4xl mb-4">⚠️</div>
              <h3 className="font-heading font-bold text-lg text-maratha-charcoal mb-2">
                डेटाबेस कनेक्शन आवश्यक
              </h3>
              <p className="text-gray-600 mb-4 text-sm">
                कृपया <code className="bg-bhagwa-50 px-2 py-0.5 rounded text-bhagwa-700">.env.local</code> फाईलमध्ये
                तुमचा Neon DB URL सेट करा आणि <code className="bg-bhagwa-50 px-2 py-0.5 rounded text-bhagwa-700">schema.sql</code> रन करा.
              </p>
              <div className="bg-gray-50 rounded-lg p-3 text-left text-xs text-gray-600 font-mono">
                <p>1. Neon DB तयार करा (neon.tech)</p>
                <p>2. .env.local मध्ये DATABASE_URL सेट करा</p>
                <p>3. schema.sql Neon SQL Editor मध्ये रन करा</p>
              </div>
            </div>
          ) : villages.length === 0 ? (
            <div className="card max-w-lg mx-auto text-center">
              <div className="text-4xl mb-4">🏘️</div>
              <h3 className="font-heading font-bold text-lg text-maratha-charcoal mb-2">
                अद्याप कोणतेही गाव जोडलेले नाही
              </h3>
              <p className="text-gray-600 mb-4">
                Admin Panel मधून गावे जोडा किंवा schema.sql मध्ये दिलेला seed data वापरा.
              </p>
              <Link href="/admin/villages" className="btn-bhagwa inline-block">
                गाव जोडा
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {villages.map((village) => (
                <VillageCard key={village.id} village={village} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Info Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="bg-gradient-to-br from-maratha-charcoal to-maratha-brown rounded-2xl p-8 md:p-12 text-white text-center">
          <span className="text-5xl mb-4 block">🛕</span>
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-bhagwa-300">
            SMS स्मरणपत्र सेवा
          </h2>
          <p className="text-gray-300 max-w-2xl mx-auto leading-relaxed">
            बुकिंगच्या 2 दिवस आधी, 1 दिवस आधी आणि बुकिंगच्या दिवशी तुम्हाला
            SMS स्मरणपत्र पाठवले जाईल. तुमचा मोबाईल नंबर अचूक असल्याची खात्री करा.
          </p>
        </div>
      </section>
    </div>
  );
}
