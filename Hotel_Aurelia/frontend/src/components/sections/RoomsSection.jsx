import { sampleRooms } from '../../data/hotelContent';

export default function RoomsSection({ rooms, message, onSelectRoom, onBookRoom }) {
  return (
    <section className="section rooms-section" id="rooms">
      <div className="section-heading">
        <div><p className="eyebrow dark">Stay with distinction</p><h2>Featured <em>Rooms & Suites</em></h2></div>
        <p>Refined interiors, thoughtful amenities, and a restful atmosphere in every room.</p>
      </div>
      {message && <p className="room-source-message" role="status">{message}</p>}
      <div className="rooms-grid">
        {rooms.map((room) => (
          <article className="room-card" key={room.id || room.name}>
            <div className="room-image">
              <img src={room.image || sampleRooms[0].image} alt={room.name} />
              <span>From</span>
            </div>
            <div className="room-content">
              <h3>{room.name}</h3>
              <p>{room.description}</p>
              <div className="room-meta"><span>♙ Up to {room.guests} guests</span><span>▣ {room.beds}</span></div>
              <div className="room-footer">
                <div className="room-price"><strong>${room.price}</strong><small>/ night</small></div>
                <div>
                  <button className="room-link" onClick={() => onSelectRoom(room)}>View Details</button>
                  <button className="button button-small" onClick={() => onBookRoom(room)}>Book Now</button>
                </div>
              </div>
            </div>
          </article>
        ))}
        {!rooms.length && <p className="room-source-message">No rooms match those dates and guest count.</p>}
      </div>
    </section>
  );
}
