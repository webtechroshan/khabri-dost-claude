import React, { useState } from 'react';
import { loadNewsService } from '../../services/publicApi';
import { POLICY_PATHS } from '../../utils/routes';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Newsletter sign-up. Saves the address to Firestore `subscribers` (admins see it in Audience). */
export const NewsletterSignup: React.FC<{ source?: 'footer' | 'article_page' | 'popup' | 'sidebar' }> = ({ source = 'footer' }) => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value) || value.length > 254) {
      setState('error');
      setMessage('कृपया सही ईमेल पता लिखें।');
      return;
    }
    setState('busy');
    try {
      await (await loadNewsService()).addSubscriber(value, source);
      setState('done');
      setMessage('धन्यवाद! आपका ईमेल दर्ज हो गया है।');
      setEmail('');
    } catch {
      setState('error');
      setMessage('अभी सदस्यता दर्ज नहीं हो सकी। कृपया थोड़ी देर बाद फिर कोशिश करें।');
    }
  };

  return (
    <form className="kd-news" onSubmit={submit} noValidate aria-labelledby={`nl-${source}`}>
      <h2 id={`nl-${source}`} className="kd-foot__title">
        न्यूज़लेटर
      </h2>
      <label htmlFor={`nl-email-${source}`} className="kd-news__label">
        ज़रूरी ख़बरें ईमेल पर पाएँ
      </label>
      <div className="kd-news__row">
        <input
          id={`nl-email-${source}`}
          className="kd-input"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="आपका ईमेल पता"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={state === 'error'}
          aria-describedby={`nl-msg-${source} nl-note-${source}`}
        />
        <button type="submit" className="kd-btn kd-btn--primary" disabled={state === 'busy'}>
          {state === 'busy' ? 'भेज रहे हैं…' : 'सदस्य बनें'}
        </button>
      </div>
      <p id={`nl-msg-${source}`} className="kd-news__msg" role="status" aria-live="polite">
        {message}
      </p>
      <p id={`nl-note-${source}`} className="kd-news__note">
        हम आपका ईमेल केवल न्यूज़लेटर भेजने के लिए रखते हैं। देखें <a href={POLICY_PATHS.privacy}>गोपनीयता नीति</a>।
      </p>
    </form>
  );
};
