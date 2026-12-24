import { Link } from 'react-router-dom';
import { storeOpen } from '@/lib/store-open';
import { createPageUrl } from '@/utils';

// Describes the waitlist site only. It must be rewritten before the store opens.
const SECTIONS = [
  ['What we collect', 'If you join the waitlist: your email address and the two answers you choose. If you use the contact form: your name, email address and message. Our hosting provider also receives technical details, such as your IP address, when your browser loads the site.'],
  ['Why', 'To tell you about the Tipsy Tank launch, to decide what to make, and to answer your messages.'],
  ['Who receives it', 'The site and its data are hosted by Base44. Fonts are loaded from Google, which receives your IP address when that happens. We do not sell your information.'],
  ['Tracking', 'We have turned off the site analytics built into our hosting toolkit, and we do not use advertising trackers. Because we do not track you across other sites, the site does not respond differently to Do Not Track signals.'],
  ['Changes', 'If this policy changes, we will update this page and the date above.'],
];

export default function Privacy() {
  return (
    <div className="pt-36 pb-20 max-w-2xl mx-auto px-6">
      <h1 className="text-4xl font-bold mb-2">Privacy policy</h1>
      {storeOpen ? (
        <p className="text-gray-600">The store privacy policy is not yet published.</p>
      ) : (
        <>
          <p className="text-gray-500 mb-10">Last updated December 24, 2026</p>
          {SECTIONS.map(([title, text]) => (
            <section key={title} className="mb-8">
              <h2 className="text-xl font-bold mb-2">{title}</h2>
              <p className="text-gray-700">{text}</p>
            </section>
          ))}
          <section>
            <h2 className="text-xl font-bold mb-2">See, correct or delete your information</h2>
            <p className="text-gray-700">
              Send a request with the{' '}
              <Link to={createPageUrl('Contact')} className="underline text-cyan-700">contact form</Link>,
              using the same email address.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
