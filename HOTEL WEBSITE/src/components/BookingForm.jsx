import { useState } from 'react';

export default function BookingForm({ onSearch }) {
  const [values, setValues] = useState({ checkIn: '', checkOut: '', guests: '2', rooms: '1' });
  const [message, setMessage] = useState('');
  const [searching, setSearching] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const update = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!values.checkIn || !values.checkOut) {
      setMessage('Please select both check-in and check-out dates.');
      return;
    }
    if (new Date(values.checkOut) <= new Date(values.checkIn)) {
      setMessage('Check-out must be after check-in.');
      return;
    }
    if (values.rooms !== '1') {
      setMessage('The reservation system currently supports one room per booking. Please search for one room.');
      return;
    }

    setSearching(true);
    try {
      const availableRooms = await onSearch(values);
      setMessage(availableRooms.length
        ? `${availableRooms.length} room option${availableRooms.length === 1 ? '' : 's'} available for your dates.`
        : 'No rooms are available for those dates and guest count.');
      document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSearching(false);
    }
  };

  return (
    <form className="booking-form" id="booking" onSubmit={submit} noValidate>
      <label><span>Check-in</span><input type="date" name="checkIn" min={today} value={values.checkIn} onChange={update} /></label>
      <label><span>Check-out</span><input type="date" name="checkOut" min={values.checkIn || today} value={values.checkOut} onChange={update} /></label>
      <label><span>Guests</span><select name="guests" value={values.guests} onChange={update}>{[1, 2, 3, 4, 5, 6].map((number) => <option key={number} value={number}>{number} Guest{number > 1 ? 's' : ''}</option>)}</select></label>
      <label><span>Rooms</span><select name="rooms" value={values.rooms} onChange={update}>{[1, 2, 3, 4].map((number) => <option key={number} value={number}>{number} Room{number > 1 ? 's' : ''}</option>)}</select></label>
      <button className="button button-green" type="submit" disabled={searching}>{searching ? 'Searching…' : 'Search Availability'}</button>
      {message && <p className="booking-message" role="status">{message}</p>}
    </form>
  );
}
