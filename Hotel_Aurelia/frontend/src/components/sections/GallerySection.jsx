import { gallery } from '../../data/hotelContent';

export default function GallerySection() {
  return (
    <section className="section gallery-section" id="gallery">
      <div className="gallery-heading"><p className="eyebrow dark">A glimpse inside</p><h2>Life at <em>Aurelia</em></h2></div>
      <div className="gallery-grid">
        {gallery.map(([source, alt], index) => (
          <figure key={alt} className={`gallery-item gallery-${index + 1}`}>
            <img src={source} alt={alt} />
            <figcaption>{alt}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
