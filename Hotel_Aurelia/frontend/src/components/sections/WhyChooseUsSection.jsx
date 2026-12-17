import { reasonsToStay } from '../../data/hotelContent';

export default function WhyChooseUsSection() {
  return (
    <section className="section why-us">
      <div className="why-copy">
        <p className="eyebrow dark">The Aurelia difference</p>
        <h2>Why choose <em>our hotel</em></h2>
        <div className="why-list">
          {reasonsToStay.map(([title, description]) => (
            <div className="why-item" key={title}>
              <span>✓</span>
              <div><h3>{title}</h3><p>{description}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className="why-image">
        <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85" alt="Luxury hotel lounge" />
      </div>
    </section>
  );
}
