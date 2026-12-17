import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

function formatDate(value) {
  return new Date(`${value.slice(0, 10)}T12:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function BookingsModal({ token, onClose }) {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState('Loading your stays…');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/bookings/my-bookings', { token })
      .then(({ bookings: result }) => {
        if (!active) return;
        setBookings(result);
        setMessage(result.length ? '' : 'You do not have any bookings yet.');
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

  const cancelBooking = async (bookingId) => {
    setBusyId(bookingId);
    setMessage('');
    try {
      const { booking } = await apiRequest(`/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
        token,
      });
      setBookings((current) => current.map((item) => item._id === booking._id ? booking : item));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dashboard-modal" role="dialog" aria-modal="true" aria-label="My stays">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <p className="eyebrow dark">Your reservations</p>
        <h2>My Stays</h2>
        {message && <p className="dashboard-message" role="status">{message}</p>}
        <div className="booking-list">
          {bookings.map((booking) => (
            <article className="booking-row" key={booking._id}>
              <div>
                <h3>{booking.room?.name || 'Room unavailable'}</h3>
                <p>{formatDate(booking.checkIn)} – {formatDate(booking.checkOut)} · {booking.guests} guest{booking.guests === 1 ? '' : 's'}</p>
                <span className={`booking-status status-${booking.status}`}>{booking.status}</span>
              </div>
              <div className="booking-row-actions">
                <strong>${Number(booking.totalPrice).toLocaleString()}</strong>
                {['pending', 'confirmed'].includes(booking.status) && new Date(booking.checkIn) > new Date() && (
                  <button className="room-link" disabled={busyId === booking._id} onClick={() => cancelBooking(booking._id)}>
                    {busyId === booking._id ? 'Cancelling…' : 'Cancel booking'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
