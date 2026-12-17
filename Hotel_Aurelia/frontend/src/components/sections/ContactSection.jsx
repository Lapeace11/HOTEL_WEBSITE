import { useState } from 'react';
import { apiRequest } from '../../services/api';

export default function ContactSection() {
  const [status, setStatus] = useState('');
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submitContact = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    setStatus('');
    setError(false);
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const result = await apiRequest('/contact', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setStatus(result.message);
      form.reset();
    } catch (requestError) {
      setError(true);
      setStatus(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="contact-details">
        <p className="eyebrow">Contact us</p>
        <h2>Begin your <em>journey</em></h2>
        <p>Our team is delighted to help plan your stay or answer any questions.</p>
        <ul>
          <li><span>01</span><div><small>Phone</small><strong>[Hotel phone number]</strong></div></li>
          <li><span>02</span><div><small>Email</small><strong>[Hotel email address]</strong></div></li>
          <li><span>03</span><div><small>Location</small><strong>[Hotel address]</strong></div></li>
        </ul>
        <div className="socials">
          <a href="#contact" aria-label="Instagram">ig</a>
          <a href="#contact" aria-label="Facebook">f</a>
          <a href="#contact" aria-label="Pinterest">p</a>
        </div>
      </div>
      <form className="contact-form" onSubmit={submitContact}>
        <label>Name<input type="text" name="name" placeholder="Your name" minLength="2" maxLength="100" autoComplete="name" required /></label>
        <label>Email<input type="email" name="email" placeholder="you@example.com" maxLength="254" autoComplete="email" required /></label>
        <label>Subject<input type="text" name="subject" placeholder="How can we help?" minLength="2" maxLength="160" required /></label>
        <label>Message<textarea name="message" rows="5" placeholder="Write your message" minLength="10" maxLength="4000" required /></label>
        <button className="button button-gold" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send Message'}</button>
        {status && <p className={`form-status ${error ? 'form-error' : ''}`} role={error ? 'alert' : 'status'}>{status}</p>}
      </form>
    </section>
  );
}
