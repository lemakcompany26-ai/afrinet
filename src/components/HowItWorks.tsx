import { Search, MousePointerClick, CheckCircle2 } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: Search,
    title: 'Find what you need',
    text: 'Browse professionals, services, products and businesses.',
  },
  {
    number: '02',
    icon: MousePointerClick,
    title: 'Connect or place a request',
    text: 'Choose a service, contact a seller or submit your booking or order.',
  },
  {
    number: '03',
    icon: CheckCircle2,
    title: 'Manage your activity',
    text: 'Follow your bookings and orders from your AFRINET account.',
  },
];

export default function HowItWorks() {
  return (
    <section className="af-how-section" id="how-it-works">
      <div className="af-section-heading centered">
        <div>
          <span className="af-eyebrow">SIMPLE TO GET STARTED</span>
          <h2>Three steps. <span>One platform.</span></h2>
        </div>
      </div>

      <div className="af-steps-grid">
        {steps.map(({ number, icon: Icon, title, text }) => (
          <article className="af-step-card" key={number}>
            <div className="af-step-top">
              <span>{number}</span>
              <Icon size={23} />
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
