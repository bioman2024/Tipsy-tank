import { Link } from 'react-router-dom';
import Logo from '@/components/ui/Logo';
import { createPageUrl } from '@/utils';

export function PrelaunchHeader() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/95 border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" aria-label="Tipsy Tank home"><Logo /></Link>
        <Link to={createPageUrl('Contact')} className="font-medium text-gray-700 hover:text-cyan-700">Contact</Link>
      </div>
    </header>
  );
}

export function PrelaunchFooter() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-wrap justify-between gap-4 text-sm">
        <p>Tipsy Tank. In development in California.</p>
        <nav className="flex gap-6">
          <Link to={createPageUrl('Contact')} className="hover:text-white">Contact</Link>
          <Link to={createPageUrl('Privacy')} className="hover:text-white">Privacy policy</Link>
        </nav>
      </div>
    </footer>
  );
}
