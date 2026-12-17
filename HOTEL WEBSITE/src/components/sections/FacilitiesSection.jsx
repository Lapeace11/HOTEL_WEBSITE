import Icon from '../Icon';
import { facilities } from '../../data/hotelContent';

export default function FacilitiesSection() {
  return (
    <section className="section facilities" id="services">
      <div className="section-heading light-heading">
        <div><p className="eyebrow">Hotel facilities</p><h2>Everything for an <em>exceptional stay</em></h2></div>
        <p>From restorative wellness to inspired dining, discover experiences curated around you.</p>
      </div>
      <div className="facilities-grid">
        {facilities.map(([name, description, icon]) => (
          <article className="facility-card" key={name}>
            <div className="facility-icon"><Icon name={icon} size={28} /></div>
            <h3>{name}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
