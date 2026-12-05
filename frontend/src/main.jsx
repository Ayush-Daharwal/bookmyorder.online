import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import { getAuthConfigApi } from './services/api';
import './index.css';

const buildGoogleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

function RootWithOAuth() {
  const [googleClientId, setGoogleClientId] = useState(buildGoogleClientId);

  useEffect(() => {
    if (googleClientId) return;
    getAuthConfigApi()
      .then((res) => {
        const remoteId = (res.data?.googleClientId || '').trim();
        if (remoteId) setGoogleClientId(remoteId);
      })
      .catch(() => {});
  }, [googleClientId]);

  return (
    <GoogleOAuthProvider clientId={googleClientId || 'unconfigured'}>
      <App googleClientId={googleClientId} />
    </GoogleOAuthProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootWithOAuth />
  </React.StrictMode>
);
