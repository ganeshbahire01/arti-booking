export default function Footer() {
  return (
    <footer className="bg-maratha-charcoal text-white mt-auto">
      <div className="maratha-border" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="font-heading text-xl font-bold text-bhagwa-400 mb-3">
              🚩 आरती बुकिंग सेवा
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              छत्रपती शिवाजी महाराजांच्या प्रेरणेने, गावातील मंदिरांसाठी
              आरती तारीख बुकिंग प्रणाली.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-lg font-semibold text-bhagwa-300 mb-3">
              द्रुत दुवे
            </h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>
                <a href="/" className="hover:text-bhagwa-400 transition-colors">
                  मुखपृष्ठ (Home)
                </a>
              </li>
              <li>
                <a href="/#villages" className="hover:text-bhagwa-400 transition-colors">
                  गावे निवडा (Select Village)
                </a>
              </li>
            </ul>
          </div>

          {/* Quote */}
          <div>
            <h4 className="font-heading text-lg font-semibold text-bhagwa-300 mb-3">
              प्रेरणा
            </h4>
            <blockquote className="text-gray-400 text-sm italic border-l-2 border-bhagwa-500 pl-4">
              &ldquo;स्वराज्य हा माझा जन्मसिद्ध हक्क आहे आणि तो मी मिळवणारच.&rdquo;
              <br />
              <span className="text-bhagwa-400 not-italic font-medium mt-2 block">
                — छत्रपती शिवाजी महाराज
              </span>
            </blockquote>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-500 text-sm">
          <p>
            जय शिवाजी! जय भवानी! 🚩 &copy; {new Date().getFullYear()} आरती बुकिंग सेवा
          </p>
        </div>
      </div>
    </footer>
  );
}
