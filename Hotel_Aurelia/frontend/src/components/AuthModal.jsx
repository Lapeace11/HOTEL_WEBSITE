import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import GoogleAuthButton from './GoogleAuthButton';

export default function AuthModal({ mode, onClose, onSwitchMode, onAuthenticated }) {
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleCredential, setGoogleCredential] = useState('');
  const isLogin = mode === 'login';

  useEffect(() => {
    setStatus('');
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, onClose]);

  const submitPasswordAuth = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    setStatus('');
    try {
      const requestBody = Object.fromEntries(new FormData(form).entries());
      const endpoint = googleCredential
        ? '/auth/google/link'
        : `/auth/${isLogin ? 'login' : 'register'}`;
      const body = googleCredential
        ? { credential: googleCredential, email: requestBody.email, password: requestBody.password }
        : requestBody;
      const result = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setGoogleCredential('');
      onAuthenticated(result);
      form.reset();
    } catch (error) {
      setStatus(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submitGoogleCredential = async (credential) => {
    setSubmitting(true);
    setStatus('');
    try {
      const result = await apiRequest('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential }),
      });
      onAuthenticated(result);
    } catch (error) {
      if (error.status === 409) {
        setGoogleCredential(credential);
        setStatus('An account already uses this email. Enter its password below to securely link Google.');
      } else {
        setStatus(error.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="auth-modal" role="dialog" aria-modal="true" aria-label={isLogin ? 'Login' : 'Create account'}>
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <p className="eyebrow dark">{isLogin ? 'Welcome back' : 'Join Aurelia'}</p>
        <h2>{isLogin ? 'Member Login' : 'Create an Account'}</h2>
        <GoogleAuthButton
          key={mode}
          text={isLogin ? 'signin_with' : 'signup_with'}
          onCredential={submitGoogleCredential}
          onError={setStatus}
        />
        <div className="auth-divider"><span>or continue with email</span></div>
        <form className="auth-form" onSubmit={submitPasswordAuth}>
          {!isLogin && <label>Full name<input type="text" name="name" minLength="2" maxLength="100" autoComplete="name" required /></label>}
          <label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
          <label>Password<input type="password" name="password" minLength="8" autoComplete={googleCredential || isLogin ? 'current-password' : 'new-password'} required /></label>
          <button className="button button-green" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : googleCredential ? 'Link Google account' : isLogin ? 'Login' : 'Register'}</button>
        </form>
        {status && <p className="auth-status" role="alert">{status}</p>}
        <button className="auth-switch" type="button" onClick={() => onSwitchMode(isLogin ? 'register' : 'login')}>
          {isLogin ? 'New to Aurelia? Create an account' : 'Already a member? Login'}
        </button>
      </div>
    </div>
  );
}
