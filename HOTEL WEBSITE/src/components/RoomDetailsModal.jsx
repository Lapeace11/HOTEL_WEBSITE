export default function RoomDetailsModal({ room, onClose }) {
  if (!room) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="room-modal" role="dialog" aria-modal="true" aria-label={`${room.name} details`}>
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <img src={room.image} alt={room.name} />
        <div>
          <p className="eyebrow dark">Room details</p>
          <h2>{room.name}</h2>
          <p>{room.description}</p>
          <p><strong>{room.beds}</strong> · Up to {room.guests} guests</p>
          <div className="room-price"><strong>${room.price}</strong><small>/ night</small></div>
          <a className="button button-green" href="#booking" onClick={onClose}>Check Availability</a>
        </div>
      </div>
    </div>
  );
}
