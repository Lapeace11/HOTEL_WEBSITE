import { useEffect, useState } from 'react';
import AdminDashboard from './components/AdminDashboard';
import AuthModal from './components/AuthModal';
import BookingForm from './components/BookingForm';
import BookingsModal from './components/BookingsModal';
import Navbar from './components/Navbar';
import RoomDetailsModal from './components/RoomDetailsModal';
import SiteFooter from './components/SiteFooter';
import AboutSection from './components/sections/AboutSection';
import ContactSection from './components/sections/ContactSection';
import FacilitiesSection from './components/sections/FacilitiesSection';
import GallerySection from './components/sections/GallerySection';
import RoomsSection from './components/sections/RoomsSection';
import TestimonialsSection from './components/sections/TestimonialsSection';
import WhyChooseUsSection from './components/sections/WhyChooseUsSection';
import { formatRoom, sampleRooms } from './data/hotelContent';
import { apiRequest } from './services/api';

export default function App() {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [authMode, setAuthMode] = useState(null);
  const [auth, setAuth] = useState({ token: sessionStorage.getItem('aureliaToken'), user: null });
  const [rooms, setRooms] = useState(sampleRooms);
  const [roomMessage, setRoomMessage] = useState('');
  const [searchValues, setSearchValues] = useState(null);
  const [bookingMessage, setBookingMessage] = useState('');
  const [pendingRoom, setPendingRoom] = useState(null);
  const [bookingsOpen, setBookingsOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [sessionMessage, setSessionMessage] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/rooms')
      .then(({ rooms: apiRooms }) => {
        if (!active) return;
        setRooms(apiRooms.map(formatRoom));
        setRoomMessage(apiRooms.length ? '' : 'Room inventory is empty. Add rooms using an administrator account.');
      })
      .catch((error) => {
        if (!active) return;
        setRooms(sampleRooms);
        setRoomMessage(`Showing sample listings because live room data is unavailable: ${error.message}`);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!auth.token) {
      setAuth((current) => ({ token: current.token, user: null }));
      return () => { active = false; };
    }

    apiRequest('/auth/me', { token: auth.token })
      .then(({ user }) => {
        if (active) setAuth((current) => ({ ...current, user }));
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          sessionStorage.removeItem('aureliaToken');
          setAuth({ token: null, user: null });
          setSessionMessage('Your session expired. Please sign in again.');
          return;
        }
        setSessionMessage(`Your session could not be verified: ${error.message}`);
      });
    return () => { active = false; };
  }, [auth.token]);

  useEffect(() => {
    const modalOpen = Boolean(selectedRoom || authMode || bookingsOpen || adminOpen);
    document.body.classList.toggle('modal-open', modalOpen);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedRoom(null);
        setAuthMode(null);
        setBookingsOpen(false);
        setAdminOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedRoom, authMode, bookingsOpen, adminOpen]);

  const searchAvailability = async (values) => {
    const query = new URLSearchParams({
      checkIn: values.checkIn,
      checkOut: values.checkOut,
      guests: values.guests,
    });
    const { rooms: availableRooms } = await apiRequest(`/rooms/availability?${query}`);
    setSearchValues(values);
    setRooms(availableRooms.map(formatRoom));
    setRoomMessage('');
    setBookingMessage('');
    return availableRooms;
  };

  const createBooking = async (room, token = auth.token) => {
    if (!searchValues?.checkIn || !searchValues?.checkOut) {
      setBookingMessage('Choose your dates using the availability form before booking.');
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (Number(searchValues.rooms) !== 1) {
      setBookingMessage('The reservation system currently supports one room per booking.');
      return;
    }
    if (!room.id) {
      setBookingMessage('This sample listing cannot be booked. Connect the hotel API and add room inventory first.');
      return;
    }
    if (!token) {
      setPendingRoom(room);
      setAuthMode('login');
      return;
    }

    setBookingMessage('Creating your reservation…');
    try {
      const { booking } = await apiRequest('/bookings', {
        method: 'POST',
        token,
        body: JSON.stringify({
          room: room.id,
          checkIn: searchValues.checkIn,
          checkOut: searchValues.checkOut,
          guests: Number(searchValues.guests),
        }),
      });
      setBookingMessage(`Reservation confirmed. Total: $${booking.totalPrice.toLocaleString()}.`);
      setBookingsOpen(true);
    } catch (error) {
      setBookingMessage(error.message);
    }
  };

  const acceptAuthentication = ({ user, token }) => {
    sessionStorage.setItem('aureliaToken', token);
    setAuth({ user, token });
    setSessionMessage('');
    setAuthMode(null);
    if (pendingRoom) {
      const room = pendingRoom;
      setPendingRoom(null);
      void createBooking(room, token);
    }
  };

  const logout = () => {
    sessionStorage.removeItem('aureliaToken');
    setAuth({ user: null, token: null });
    setSessionMessage('');
    setBookingsOpen(false);
    setAdminOpen(false);
  };

  return (
    <>
      {sessionMessage && <p className="session-message" role="status">{sessionMessage}</p>}
      <Navbar
        user={auth.user}
        onOpenAuth={setAuthMode}
        onOpenBookings={() => setBookingsOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onLogout={logout}
      />
      <main>
        <section className="hero" id="home">
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="eyebrow">Welcome to Aurelia</p>
            <h1>Experience Luxury.<br /><em>Discover Comfort.</em></h1>
            <p className="hero-description">A landmark stay shaped by timeless elegance, intuitive service, and quiet moments in the heart of the city.</p>
            <div className="hero-actions">
              <a className="button button-gold" href="#rooms">Explore Rooms</a>
              <a className="button button-outline" href="#booking">Book Your Stay</a>
            </div>
          </div>
          <div className="hero-scroll">Scroll <span /></div>
        </section>

        <BookingForm onSearch={searchAvailability} />
        {bookingMessage && <p className="booking-result" role="status">{bookingMessage}</p>}
        <AboutSection />
        <RoomsSection rooms={rooms} message={roomMessage} onSelectRoom={setSelectedRoom} onBookRoom={createBooking} />
        <FacilitiesSection />
        <WhyChooseUsSection />
        <GallerySection />
        <TestimonialsSection />
        <ContactSection />
      </main>
      <SiteFooter />

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onSwitchMode={setAuthMode}
          onAuthenticated={acceptAuthentication}
        />
      )}
      {bookingsOpen && auth.token && <BookingsModal token={auth.token} onClose={() => setBookingsOpen(false)} />}
      {adminOpen && auth.token && auth.user?.role === 'admin' && <AdminDashboard token={auth.token} onClose={() => setAdminOpen(false)} />}
      <RoomDetailsModal room={selectedRoom} onClose={() => setSelectedRoom(null)} />
    </>
  );
}
