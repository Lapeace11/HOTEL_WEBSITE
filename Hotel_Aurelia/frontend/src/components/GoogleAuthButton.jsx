import { useEffect, useRef, useState } from 'react';

const GOOGLE_IDENTITY_SCRIPT = 'https://accounts.google.com/gsi/client';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleAuthButton({ onCredential, onError, text = 'signin_with' }) {
  const buttonContainer = useRef(null);
  const credentialHandler = useRef(onCredential);
  const errorHandler = useRef(onError);
  const [status, setStatus] = useState('');

  credentialHandler.current = onCredential;
  errorHandler.current = onError;

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setStatus('Google sign-in will be available after the OAuth client is configured.');
      return undefined;
    }

    let active = true;
    const renderGoogleButton = () => {
      if (!active || !window.google?.accounts?.id || !buttonContainer.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback(response) {
          if (!response.credential) {
            errorHandler.current('Google did not return a sign-in credential. Please try again.');
            return;
          }
          credentialHandler.current(response.credential);
        },
      });
      buttonContainer.current.replaceChildren();
      window.google.accounts.id.renderButton(buttonContainer.current, {
        theme: 'outline',
        size: 'large',
        shape: 'rect',
        text,
        width: Math.min(buttonContainer.current.clientWidth, 360),
      });
      setStatus('');
    };

    let script = document.querySelector(`script[src="${GOOGLE_IDENTITY_SCRIPT}"]`);
    if (window.google?.accounts?.id) {
      renderGoogleButton();
    } else if (script) {
      script.addEventListener('load', renderGoogleButton, { once: true });
      script.addEventListener('error', handleScriptError, { once: true });
    } else {
      script = document.createElement('script');
      script.src = GOOGLE_IDENTITY_SCRIPT;
      script.async = true;
      script.defer = true;
      script.addEventListener('load', renderGoogleButton, { once: true });
      script.addEventListener('error', handleScriptError, { once: true });
      document.head.appendChild(script);
    }

    function handleScriptError() {
      if (active) setStatus('Google sign-in could not load. Check your connection and try again.');
    }

    return () => {
      active = false;
      script?.removeEventListener('load', renderGoogleButton);
      script?.removeEventListener('error', handleScriptError);
    };
  }, [text]);

  return (
    <div className="google-auth">
      <div ref={buttonContainer} className="google-auth-button" />
      {status && <p className="google-auth-note" role="status">{status}</p>}
    </div>
  );
}
