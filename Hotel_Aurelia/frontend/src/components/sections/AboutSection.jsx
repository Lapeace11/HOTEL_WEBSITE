export default function AboutSection() {
  return (
    <section className="section about" id="about">
      <div className="about-image-wrap reveal">
        <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85" alt="Elegant Aurelia hotel exterior" />
        <div className="experience-badge"><strong>25</strong><span>Years of<br />excellence</span></div>
      </div>
      <div className="about-copy">
        <p className="eyebrow dark">About the hotel</p>
        <h2>Where every detail feels <em>exceptional</em></h2>
        <p>Discover a sanctuary where contemporary sophistication meets warm, personal hospitality. From handcrafted interiors to memorable dining, every element is designed around your comfort.</p>
        <p>Whether visiting for business or escape, Aurelia offers thoughtfully curated experiences and a level of care that makes every stay distinctly yours.</p>
        <a className="text-link" href="#services">Learn more <span>→</span></a>
      </div>
    </section>
  );
}
