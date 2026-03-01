import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">🚩</div>
        <h1 className="text-4xl font-heading font-bold text-maratha-charcoal mb-3">
          ४०४
        </h1>
        <h2 className="text-xl font-heading text-bhagwa-600 mb-4">
          पृष्ठ सापडले नाही
        </h2>
        <p className="text-gray-600 mb-6">
          तुम्ही शोधत असलेले पृष्ठ अस्तित्वात नाही किंवा हलवले गेले आहे.
        </p>
        <Link href="/" className="btn-bhagwa inline-block">
          मुखपृष्ठावर जा
        </Link>
      </div>
    </div>
  );
}
