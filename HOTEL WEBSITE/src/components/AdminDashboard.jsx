import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

function getRoomPayload(values) {
  const splitList = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);
  return {
    name: values.get('name'),
    description: values.get('description'),
    roomType: values.get('roomType'),
    price: Number(values.get('price')),
    capacity: Number(values.get('capacity')),
    images: splitList(values.get('images') || ''),
    facilities: splitList(values.get('facilities') || ''),
  };
}

export default function AdminDashboard({ token, onClose }) {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('Loading hotel management data…');
  const [saving, setSaving] = useState(false);
  const [editingRoom, setEditingRoom] = useState('');

  const refresh = async () => {
    const [roomResult, bookingResult, inquiryResult, userResult] = await Promise.all([
      apiRequest('/rooms', { token }),
      apiRequest('/bookings', { token }),
      apiRequest('/contact', { token }),
      apiRequest('/users', { token }),
    ]);
    setRooms(roomResult.rooms);
    setBookings(bookingResult.bookings);
    setInquiries(inquiryResult.inquiries);
    setUsers(userResult.users);
    setMessage('');
  };

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest('/rooms', { token }), apiRequest('/bookings', { token }), apiRequest('/contact', { token }), apiRequest('/users', { token })])
      .then(([roomResult, bookingResult, inquiryResult, userResult]) => {
        if (!active) return;
        setRooms(roomResult.rooms);
        setBookings(bookingResult.bookings);
        setInquiries(inquiryResult.inquiries);
        setUsers(userResult.users);
        setMessage('');
      })
      .catch((error) => {
        if (active) setMessage(error.message);
      });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [token, onClose]);

  const addRoom = async (event) => {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity();
      return;
    }
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = getRoomPayload(values);

    setSaving(true);
    setMessage('');
    try {
      const { room } = await apiRequest('/rooms', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });
      setRooms((current) => [room, ...current]);
      form.reset();
      setMessage('Room added.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const updateRoom = async (event, roomId) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const { room } = await apiRequest(`/rooms/${roomId}`, {
        method: 'PUT',
        token,
        body: JSON.stringify(getRoomPayload(new FormData(form))),
      });
      setRooms((current) => current.map((item) => item._id === room._id ? room : item));
      setEditingRoom('');
      setMessage('Room updated.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteRoom = async (roomId) => {
    setMessage('');
    try {
      await apiRequest(`/rooms/${roomId}`, { method: 'DELETE', token });
      setRooms((current) => current.filter((room) => room._id !== roomId));
      setMessage('Room deleted.');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const changeBookingStatus = async (bookingId, status) => {
    setMessage('');
    try {
      const { booking } = await apiRequest(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      setBookings((current) => current.map((item) => item._id === booking._id ? booking : item));
    } catch (error) {
      setMessage(error.message);
      try {
        await refresh();
        setMessage(error.message);
      } catch (refreshError) {
        setMessage(`${error.message} Could not reload the reservation list: ${refreshError.message}`);
      }
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dashboard-modal admin-dashboard" role="dialog" aria-modal="true" aria-label="Hotel management">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <p className="eyebrow dark">Hotel operations</p>
        <h2>Management</h2>
        {message && <p className="dashboard-message" role="status">{message}</p>}

        <section className="admin-section">
          <h3>Room inventory</h3>
          <form className="admin-room-form" onSubmit={addRoom}>
            <label>Room name<input name="name" required maxLength="120" /></label>
            <label>Room type<input name="roomType" required maxLength="80" /></label>
            <label>Nightly price<input name="price" type="number" min="0.01" step="0.01" required /></label>
            <label>Guest capacity<input name="capacity" type="number" min="1" max="30" step="1" required /></label>
            <label className="admin-description">Description<textarea name="description" rows="2" required maxLength="2000" /></label>
            <label>Image URLs<input name="images" placeholder="Comma-separated HTTPS URLs" /></label>
            <label>Facilities<input name="facilities" placeholder="Comma-separated facilities" /></label>
            <button className="button button-green" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add Room'}</button>
          </form>
          <div className="admin-record-list">
            {rooms.map((room) => (
              <article className="admin-room-record" key={room._id}>
                <div className="admin-record">
                  <span>{room.name} · ${room.price}/night · up to {room.capacity} guests</span>
                  <div className="admin-actions">
                    <button className="room-link" onClick={() => setEditingRoom(editingRoom === room._id ? '' : room._id)}>{editingRoom === room._id ? 'Close' : 'Edit'}</button>
                    <button className="room-link" onClick={() => deleteRoom(room._id)}>Delete</button>
                  </div>
                </div>
                {editingRoom === room._id && (
                  <form className="admin-room-form admin-edit-form" onSubmit={(event) => updateRoom(event, room._id)}>
                    <label>Room name<input name="name" defaultValue={room.name} required maxLength="120" /></label>
                    <label>Room type<input name="roomType" defaultValue={room.roomType} required maxLength="80" /></label>
                    <label>Nightly price<input name="price" type="number" defaultValue={room.price} min="0.01" step="0.01" required /></label>
                    <label>Guest capacity<input name="capacity" type="number" defaultValue={room.capacity} min="1" max="30" step="1" required /></label>
                    <label className="admin-description">Description<textarea name="description" defaultValue={room.description} rows="2" required maxLength="2000" /></label>
                    <label>Image URLs<input name="images" defaultValue={(room.images || []).join(', ')} placeholder="Comma-separated HTTPS URLs" /></label>
                    <label>Facilities<input name="facilities" defaultValue={(room.facilities || []).join(', ')} placeholder="Comma-separated facilities" /></label>
                    <button className="button button-green" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
                  </form>
                )}
              </article>
            ))}
            {!rooms.length && <p className="dashboard-message">No rooms have been added.</p>}
          </div>
        </section>

        <section className="admin-section">
          <h3>Reservations</h3>
          <div className="admin-record-list">
            {bookings.map((booking) => (
              <div className="admin-record admin-booking-record" key={booking._id}>
                <span>{booking.user?.name || 'Guest'} · {booking.room?.name || 'Room'} · {new Date(booking.checkIn).toLocaleDateString()}</span>
                <select aria-label={`Status for ${booking.user?.name || 'guest'} booking`} value={booking.status} onChange={(event) => changeBookingStatus(booking._id, event.target.value)}>
                  {['pending', 'confirmed', 'cancelled', 'completed'].map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
            ))}
            {!bookings.length && <p className="dashboard-message">No reservations have been made.</p>}
          </div>
        </section>

        <section className="admin-section">
          <h3>Contact messages</h3>
          <div className="admin-record-list">
            {inquiries.map((inquiry) => (
              <article className="admin-inquiry" key={inquiry._id}>
                <strong>{inquiry.subject}</strong>
                <p>{inquiry.name} · <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></p>
                <p>{inquiry.message}</p>
                <small>{new Date(inquiry.createdAt).toLocaleString()}</small>
              </article>
            ))}
            {!inquiries.length && <p className="dashboard-message">No contact messages have been received.</p>}
          </div>
        </section>

        <section className="admin-section">
          <h3>Customers</h3>
          <div className="admin-record-list">
            {users.map((user) => (
              <div className="admin-record" key={user._id}>
                <span>{user.name} · <a href={`mailto:${user.email}`}>{user.email}</a></span>
                <small className="booking-status">{user.role}</small>
              </div>
            ))}
            {!users.length && <p className="dashboard-message">No accounts have been registered.</p>}
          </div>
        </section>
      </section>
    </div>
  );
}
