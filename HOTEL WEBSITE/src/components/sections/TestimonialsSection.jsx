import { testimonials } from '../../data/hotelContent';

export default function TestimonialsSection() {
  return (
    <section className="section testimonials">
      <div className="gallery-heading"><p className="eyebrow dark">Guest stories</p><h2>What our guests <em>say</em></h2></div>
      <div className="testimonial-grid">
        {testimonials.map(([name, review]) => (
          <article className="testimonial-card" key={name}>
            <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote>“{review}”</blockquote>
            <div className="guest">
              <span>{name[0]}</span>
              <div><strong>{name}</strong><small>Verified guest</small></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
