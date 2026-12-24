import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, PlugZap, Wine } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PhotoPlaceholder from '@/components/PhotoPlaceholder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isOffline } from '@/lib/offline';
import { createPageUrl } from '@/utils';

const INTERESTS = [
  ['planted_bottle', 'A planted bottle, no animals'],
  ['shrimp_or_snails', 'Something suited to shrimp or snails'],
  ['connected_bottles', 'Several bottles connected together'],
  ['gift', 'A gift for someone else'],
];
const PRICES = [
  ['under_25', 'Under $25'],
  ['25_to_34', '$25 to $34'],
  ['35_to_44', '$35 to $44'],
  ['45_plus', '$45 or more'],
];
const POINTS = [
  { Icon: Wine, title: 'Your bottle', text: 'Reuse a clear glass bottle you already like.' },
  { Icon: Sprout, title: 'Living plants', text: 'The first design is for water plants, not fish.' },
  { Icon: PlugZap, title: 'Nothing to plug in', text: 'We are designing it without a heater, a pump or glass cutting.' },
];
const selectClass = 'mt-2 w-full h-12 rounded-xl border border-gray-300 bg-white px-3 text-base';

export default function Prelaunch() {
  const [form, setForm] = useState({ email: '', interest: '', price: '' });
  const [status, setStatus] = useState('idle');

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setStatus('sending');
    try {
      await base44.entities.Waitlist.create({ ...form, email: form.email.trim().toLowerCase() });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="pt-28">
      <section className="bg-gradient-to-br from-cyan-50 via-white to-purple-50">
        <div className="max-w-6xl mx-auto px-6 py-16 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="font-medium text-cyan-700 mb-4">In development. Nothing is for sale yet.</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Grow a water garden in an <span className="gradient-text">empty bottle.</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-lg">
              We are designing a small DIY kit that turns a glass bottle into a planted display.
              Tell us what you would want and we will email you when it is ready.
            </p>
            <Button asChild size="lg" className="rounded-full px-8 py-6 text-lg text-white bg-cyan-700 hover:bg-cyan-800">
              <a href="#join">Join the waitlist</a>
            </Button>
          </div>
          <div className="aspect-square max-w-md w-full mx-auto rounded-3xl overflow-hidden">
            <PhotoPlaceholder label="Prototype photo coming once it is built" />
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-3 gap-10">
        {POINTS.map(({ Icon, title, text }) => (
          <div key={title}>
            <Icon className="w-9 h-9 text-cyan-700 mb-4" aria-hidden="true" />
            <h2 className="text-xl font-bold mb-2">{title}</h2>
            <p className="text-gray-600">{text}</p>
          </div>
        ))}
      </section>

      <section id="join" className="bg-gray-50 py-20 scroll-mt-20">
        <div className="max-w-lg mx-auto px-6">
          {status === 'done' ? (
            <div role="status" className="text-center">
              <h2 className="text-3xl font-bold mb-4">You are on the list</h2>
              <p className="text-gray-600">Thank you. We will email you when there is something real to show.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-6">
              <h2 className="text-3xl font-bold">Join the waitlist</h2>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254}
                  value={form.email} onChange={change} className="mt-2 h-12 rounded-xl bg-white border-gray-300" />
              </div>
              <div>
                <Label htmlFor="interest">What would you want most?</Label>
                <select id="interest" name="interest" required value={form.interest} onChange={change} className={selectClass}>
                  <option value="">Choose one</option>
                  {INTERESTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <div>
                <Label htmlFor="price">What would you pay for the kit?</Label>
                <select id="price" name="price" required value={form.price} onChange={change} className={selectClass}>
                  <option value="">Choose one</option>
                  {PRICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <Button type="submit" size="lg" disabled={status === 'sending'}
                className="w-full rounded-full h-12 text-lg text-white bg-cyan-700 hover:bg-cyan-800">
                {status === 'sending' ? 'Joining...' : 'Join the waitlist'}
              </Button>
              {status === 'error' && (
                <p role="alert" className="text-red-700">
                  {isOffline
                    ? 'Offline preview: your details were not sent or saved.'
                    : 'That did not go through. Please try again.'}
                </p>
              )}
              <p className="text-sm text-gray-600">
                We will only email you about the Tipsy Tank launch. No payment, no obligation.{' '}
                <Link to={createPageUrl('Privacy')} className="underline">Privacy policy</Link>
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
