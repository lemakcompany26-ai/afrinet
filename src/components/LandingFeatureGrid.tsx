import {
  Search, ShieldCheck, MessageCircle, Bell,
  Store, PackageCheck, Users, Smartphone,
} from 'lucide-react';

const features = [
  {
    icon: Search,
    title: 'Discover with ease',
    text: 'Search for services, products and businesses in one place.',
  },
  {
    icon: ShieldCheck,
    title: 'Make informed choices',
    text: 'Review provider and seller information before making decisions.',
  },
  {
    icon: MessageCircle,
    title: 'Connect directly',
    text: 'Communicate with service professionals and sellers.',
  },
  {
    icon: Bell,
    title: 'Stay updated',
    text: 'Keep track of booking and order activity.',
  },
  {
    icon: Store,
    title: 'Build your business',
    text: 'Create a professional storefront and list your products.',
  },
  {
    icon: PackageCheck,
    title: 'Manage your activity',
    text: 'Keep your bookings, products and orders organised.',
  },
  {
    icon: Users,
    title: 'Reach more customers',
    text: 'Make your services or products easier to discover.',
  },
  {
    icon: Smartphone,
    title: 'Designed for mobile',
    text: 'Use AFRINET across supported phones, tablets and computers.',
  },
];

export default function LandingFeatureGrid() {
  return (
    <section className="af-features-section">
      <div className="af-section-heading centered">
        <div>
          <span className="af-eyebrow">ONE CONNECTED PLATFORM</span>
          <h2>Everything you need to <span>get moving.</span></h2>
          <p>Tools for customers, professionals, sellers and businesses.</p>
        </div>
      </div>

      <div className="af-features-grid">
        {features.map(({ icon: Icon, title, text }) => (
          <article className="af-feature-card" key={title}>
            <div className="af-feature-icon"><Icon size={21} /></div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
