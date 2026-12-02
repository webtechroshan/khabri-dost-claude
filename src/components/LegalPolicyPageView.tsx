import React, { useState } from 'react';
import type { ContactInquiry, PortalSettings } from '../types/news';
import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../data/portalDefaults';
import { POLICY_PATHS } from '../utils/routes';

export type LegalPolicyType =
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'dmca'
  | 'factCheck'
  | 'ethics'
  | 'corrections'
  | 'disclaimer'
  | 'grievance'
  | 'complaint'
  | 'contact'
  | 'about';

type PolicyTextKey = keyof NonNullable<typeof DEFAULT_HEADER_FOOTER_SETTINGS.legalPolicies>;

/** Policy pages: title and the settings field that holds the text the owner wrote. */
export const POLICIES: Array<{ id: keyof typeof POLICY_PATHS; title: string; key: PolicyTextKey }> = [
  { id: 'ethics', title: 'संपादकीय नीति', key: 'editorialEthics' },
  { id: 'corrections', title: 'सुधार नीति', key: 'correctionPolicy' },
  { id: 'factCheck', title: 'तथ्य-जांच नीति', key: 'factCheckPolicy' },
  { id: 'privacy', title: 'गोपनीयता नीति', key: 'privacyPolicy' },
  { id: 'terms', title: 'उपयोग की शर्तें', key: 'termsOfService' },
  { id: 'cookies', title: 'कुकी नीति', key: 'cookiePolicy' },
  { id: 'grievance', title: 'शिकायत निवारण', key: 'grievanceRedressal' },
  { id: 'disclaimer', title: 'अस्वीकरण', key: 'disclaimer' },
  { id: 'dmca', title: 'कॉपीराइट / DMCA', key: 'dmcaNotice' },
];

/**
 * The text the owner published for a policy, or '' when none was written. The drafts that shipped with the
 * app (and may have been saved into settings unchanged) were never reviewed, so they are not shown as policy.
 */
export function ownerPolicyText(settings: PortalSettings, key: PolicyTextKey): string {
  const saved = ((settings.headerFooter?.legalPolicies || {}) as Record<string, string>)[key] || '';
  const draft = ((DEFAULT_HEADER_FOOTER_SETTINGS.legalPolicies || {}) as Record<string, string>)[key] || '';
  return saved.trim() && saved.trim() !== draft.trim() ? saved.trim() : '';
}

interface Props {
  initialPolicyType?: LegalPolicyType;
  portalSettings: PortalSettings;
  /** Saves the message and resolves to its reference id; rejects if it was not saved. */
  onAddInquiry?: (inquiry: Omit<ContactInquiry, 'id' | 'submittedAt' | 'status'>) => Promise<string>;
}

const DEPARTMENTS: Array<{ id: ContactInquiry['department']; label: string }> = [
  { id: 'general', label: 'सामान्य पूछताछ' },
  { id: 'news_tip', label: 'ख़बर की जानकारी' },
  { id: 'editorial', label: 'संपादकीय / सुधार' },
  { id: 'advertising', label: 'विज्ञापन' },
  { id: 'press_release', label: 'प्रेस विज्ञप्ति' },
  { id: 'grievance', label: 'शिकायत' },
];

/** Contact and grievance form. Shows the saved reference id, or an error if the message was not saved. */
const ContactForm: React.FC<{ grievance?: boolean; onAddInquiry?: Props['onAddInquiry'] }> = ({ grievance, onAddInquiry }) => {
  const [f, setF] = useState({ name: '', email: '', phone: '', department: (grievance ? 'grievance' : 'general') as ContactInquiry['department'], subject: '', message: '', link: '' });
  const [state, setState] = useState<{ busy?: boolean; ref?: string; error?: string }>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim()) || !f.subject.trim() || !f.message.trim()) {
      setState({ error: 'कृपया नाम, सही ईमेल, विषय और संदेश भरें।' });
      return;
    }
    if (!onAddInquiry) return;
    setState({ busy: true });
    try {
      const ref = await onAddInquiry({
        name: f.name.trim(),
        email: f.email.trim(),
        phone: f.phone.trim() || undefined,
        department: f.department,
        subject: f.subject.trim(),
        message: f.message.trim(),
        sourceUrl: f.link.trim() || undefined,
      });
      setState({ ref });
    } catch {
      setState({ error: 'संदेश अभी भेजा नहीं जा सका। कृपया थोड़ी देर बाद फिर कोशिश करें।' });
    }
  };

  if (state.ref) {
    return (
      <div className="kd-notice-box" role="status">
        <p className="kd-empty__title">आपका संदेश मिल गया है।</p>
        <p>
          संदर्भ संख्या: <strong className="kd-mono">{state.ref}</strong>
        </p>
        <button type="button" className="kd-btn kd-btn--secondary" onClick={() => (setState({}), setF((p) => ({ ...p, subject: '', message: '', link: '' })))}>
          एक और संदेश भेजें
        </button>
      </div>
    );
  }

  const id = grievance ? 'gr' : 'ct';
  return (
    <form className="kd-form-grid" onSubmit={submit} noValidate>
      <div className="kd-field">
        <label htmlFor={`${id}-name`}>नाम *</label>
        <input id={`${id}-name`} className="kd-input" autoComplete="name" maxLength={120} value={f.name} onChange={set('name')} />
      </div>
      <div className="kd-field">
        <label htmlFor={`${id}-email`}>ईमेल *</label>
        <input id={`${id}-email`} className="kd-input" type="email" autoComplete="email" maxLength={254} value={f.email} onChange={set('email')} />
      </div>
      <div className="kd-field">
        <label htmlFor={`${id}-phone`}>फ़ोन (वैकल्पिक)</label>
        <input id={`${id}-phone`} className="kd-input" type="tel" autoComplete="tel" maxLength={20} value={f.phone} onChange={set('phone')} />
      </div>
      {!grievance && (
        <div className="kd-field">
          <label htmlFor={`${id}-dept`}>विषय का प्रकार</label>
          <select id={`${id}-dept`} className="kd-select" value={f.department} onChange={set('department')}>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="kd-field kd-field--wide">
        <label htmlFor={`${id}-subject`}>विषय *</label>
        <input id={`${id}-subject`} className="kd-input" maxLength={300} value={f.subject} onChange={set('subject')} />
      </div>
      {grievance && (
        <div className="kd-field kd-field--wide">
          <label htmlFor={`${id}-link`}>संबंधित ख़बर का लिंक (वैकल्पिक)</label>
          <input id={`${id}-link`} className="kd-input" type="url" maxLength={500} value={f.link} onChange={set('link')} />
        </div>
      )}
      <div className="kd-field kd-field--wide">
        <label htmlFor={`${id}-message`}>{grievance ? 'शिकायत का विवरण *' : 'संदेश *'}</label>
        <textarea id={`${id}-message`} className="kd-input kd-textarea" rows={6} maxLength={8000} value={f.message} onChange={set('message')} />
      </div>
      {state.error && (
        <p className="kd-field--wide kd-error" role="alert">
          {state.error}
        </p>
      )}
      <div className="kd-field--wide">
        <button type="submit" className="kd-btn kd-btn--primary" disabled={state.busy}>
          {state.busy ? 'भेज रहे हैं…' : grievance ? 'शिकायत भेजें' : 'संदेश भेजें'}
        </button>
      </div>
    </form>
  );
};

const Body: React.FC<{ text: string; empty: string }> = ({ text, empty }) =>
  text ? (
    <div className="kd-prose">
      {text.split(/\n\s*\n/).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  ) : (
    <div className="kd-notice-box">
      <p>{empty}</p>
    </div>
  );

/** Policy pages, About, Contact and the grievance page (with its form). Only details the owner entered are shown. */
export const LegalPolicyPageView: React.FC<Props> = ({ initialPolicyType = 'privacy', portalSettings, onAddInquiry }) => {
  const hf = portalSettings.headerFooter;
  const type = initialPolicyType === 'complaint' ? 'grievance' : initialPolicyType;
  const policy = POLICIES.find((p) => p.id === type);
  const title = type === 'contact' ? 'संपर्क करें' : type === 'about' ? 'हमारे बारे में' : policy?.title || 'नीति';
  const contactLines = [
    hf?.contactEmail && (
      <li key="e">
        ईमेल: <a href={`mailto:${hf.contactEmail}`}>{hf.contactEmail}</a>
      </li>
    ),
    hf?.contactPhone && <li key="p">फ़ोन: {hf.contactPhone}</li>,
    hf?.contactAddress && <li key="a">पता: {hf.contactAddress}</li>,
    hf?.showRniNumber && hf?.rniNumber && <li key="r">RNI: {hf.rniNumber}</li>,
  ].filter(Boolean);

  return (
    <div className="kd-container kd-page">
      <nav className="kd-crumbs" aria-label="ब्रेडक्रम्ब">
        <a href="/">होम</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{title}</span>
      </nav>
      <div className="kd-layout kd-policy">
        <div className="kd-main-col">
          <h1 className="kd-page-title kd-page-title--rule">{title}</h1>

          {type === 'about' && <Body text={(hf?.footerAboutText || '').trim()} empty="संस्थान का परिचय अभी प्रकाशित नहीं किया गया है।" />}

          {type === 'contact' && (
            <>
              {contactLines.length > 0 && <ul className="kd-policy__contact">{contactLines}</ul>}
              <h2 className="kd-widget__title">संदेश भेजें</h2>
              <ContactForm onAddInquiry={onAddInquiry} />
            </>
          )}

          {policy && <Body text={ownerPolicyText(portalSettings, policy.key)} empty="यह नीति अभी प्रकाशित नहीं की गई है। किसी प्रश्न के लिए संपर्क पेज से संदेश भेजें।" />}

          {type === 'grievance' && (
            <section aria-labelledby="gr-form" style={{ marginTop: 28 }}>
              <h2 id="gr-form" className="kd-widget__title">
                शिकायत दर्ज करें
              </h2>
              <ContactForm grievance onAddInquiry={onAddInquiry} />
            </section>
          )}
        </div>

        <aside className="kd-aside" aria-label="नीतियाँ">
          <nav aria-labelledby="pol-nav">
            <h2 id="pol-nav" className="kd-widget__title">
              नीतियाँ और जानकारी
            </h2>
            <ul className="kd-policy__nav">
              {[{ href: '/about', label: 'हमारे बारे में', on: type === 'about' }, { href: '/contact', label: 'संपर्क करें', on: type === 'contact' }]
                .concat(POLICIES.map((p) => ({ href: POLICY_PATHS[p.id], label: p.title, on: p.id === type })))
                .map((l) => (
                  <li key={l.href}>
                    <a href={l.href} aria-current={l.on ? 'page' : undefined}>
                      {l.label}
                    </a>
                  </li>
                ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
};
