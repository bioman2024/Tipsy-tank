import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function Footer() {
  const footerLinks = {
    shop: [
      { name: 'All Products', page: 'Shop' },
      { name: 'Starter Kit', page: 'Product?slug=starter-kit' },
      { name: 'Ultimate Bundle', page: 'Product?slug=ultimate-bundle' }
    ],
    learn: [
      { name: 'How It Works', page: 'HowItWorks' },
      { name: 'About Us', page: 'About' },
      { name: 'FAQ', page: 'FAQ' }
    ],
    support: [
      { name: 'Contact', page: 'Contact' },
      { name: 'Shipping Info', page: 'FAQ' },
      { name: 'Returns', page: 'FAQ' }
    ]
  };

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-7 h-7">
                  <ellipse cx="12" cy="12" rx="8" ry="5" fill="white" />
                  <path d="M4 12 L1 9 L1 15 Z" fill="white" />
                  <circle cx="16" cy="11" r="1.5" fill="#0A0A0A" />
                </svg>
              </div>
              <div>
                <span className="font-bold text-xl" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                  Tipsy Tank
                </span>
                <p className="text-xs text-gray-400">BOTTLE AQUARIUMS</p>
              </div>
            </div>
            <p className="text-gray-400 mb-6 max-w-sm">
              Turn your empty bottles into living art. Eco-friendly DIY aquarium kits for the creative spirit.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-cyan-400">Shop</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={createPageUrl(link.page)} 
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-cyan-400">Learn</h4>
            <ul className="space-y-3">
              {footerLinks.learn.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={createPageUrl(link.page)} 
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-cyan-400">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={createPageUrl(link.page)} 
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © 2024 Tipsy Tank. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-500">
            <span>Terms of Service (not yet published)</span>
            <span>Privacy Policy (not yet published)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}