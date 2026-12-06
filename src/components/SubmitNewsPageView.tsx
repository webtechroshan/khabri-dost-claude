import React, { useState } from 'react';
import { themeOf } from '../utils/themeOptions';
import { CATEGORY_IDS } from '../utils/routes';
import { categoryLabel } from './site/format';
import { PortalSettings, NewsCategory } from '../types/news';
import { submitCitizenNews } from '../services/newsService';
import { compressImage } from '../utils/imageCompressor';
import { DEFAULT_HEADER_FOOTER_SETTINGS } from '../data/portalDefaults';

export interface CitizenNewsSubmission {
  id: string;
  title: string;
  category: NewsCategory | string;
  location: string;
  incidentDate: string;
  description: string;
  images: string[];
  videoUrl?: string;
  senderName: string;
  senderPhone?: string;
  senderEmail?: string;
  isAnonymous: boolean;
  submittedAt: string;
  status: 'pending' | 'verified' | 'rejected' | 'published';
}

interface SubmitNewsPageViewProps {
  onBackToHome: () => void;
  portalSettings?: PortalSettings;
  onSubmitNews?: (submission: CitizenNewsSubmission) => void;
  onOpenContactPage?: () => void;
}

export const SubmitNewsPageView: React.FC<SubmitNewsPageViewProps> = ({
  onBackToHome,
  portalSettings,
  onSubmitNews,
  onOpenContactPage,
}) => {
  const hf = portalSettings?.headerFooter || DEFAULT_HEADER_FOOTER_SETTINGS;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('national');
  const [location, setLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Handle local image file selections (up to 3 images)
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 3 - images.length;
    if (remainingSlots <= 0) {
      alert('आप अधिकतम 3 तस्वीरें ही अपलोड कर सकते हैं।');
      return;
    }

    const filesToRead = Array.from(files).slice(0, remainingSlots);

    filesToRead.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        alert(`फ़ाइल "${file.name}" का साइज़ 5MB से अधिक है। कृपया छोटी फ़ाइल चुनें।`);
        return;
      }

      // Shrink to ~1000px WebP so three photos fit in one Firestore document (1 MB limit).
      compressImage(file, { maxWidth: 1000, maxHeight: 1000, quality: 0.7 })
        .then((r) => {
          if (r.dataUrl.length > 280_000) {
            alert(`फ़ाइल "${file.name}" बहुत बड़ी है। कृपया छोटी तस्वीर चुनें।`);
            return;
          }
          setImages((prev) => (prev.length < 3 ? [...prev, r.dataUrl] : prev));
        })
        .catch(() => alert(`फ़ाइल "${file.name}" पढ़ी नहीं जा सकी।`));
    });

    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !location.trim()) {
      alert('कृपया शीर्षक, घटना का स्थान और खबर का विवरण अवश्य भरें।');
      return;
    }

    if (!isAnonymous && !senderName.trim() && !senderPhone.trim()) {
      alert('कृपया अपना नाम या मोबाइल नंबर दर्ज करें, या फिर "मेरी पहचान गुप्त रखें" चुनें।');
      return;
    }

    setIsSubmitting(true);
    const ticketId = `NEWS-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmitError(null);

    const submission: CitizenNewsSubmission = {
      id: ticketId,
      title: title.trim(),
      category,
      location: location.trim(),
      incidentDate: incidentDate || new Date().toISOString().split('T')[0],
      description: description.trim(),
      images,
      videoUrl: videoUrl.trim() || undefined,
      senderName: isAnonymous ? '' : senderName.trim(),
      senderPhone: senderPhone.trim() || undefined,
      senderEmail: senderEmail.trim() || undefined,
      isAnonymous,
      submittedAt: new Date().toISOString(),
      status: 'pending',
    };

    if (honeypot) {
      // Bots fill the hidden field; pretend success without storing anything.
      setIsSubmitting(false);
      setSubmittedTicket(ticketId);
      return;
    }
    submitCitizenNews(submission)
      .then(() => {
        onSubmitNews?.(submission);
        setSubmittedTicket(ticketId);
      })
      .catch((err) => {
        console.warn('Submission failed:', err);
        setSubmitError('ख़बर भेजी नहीं जा सकी। कृपया इंटरनेट जांचें और दोबारा कोशिश करें।');
      })
      .finally(() => setIsSubmitting(false));
  };

  const handleReset = () => {
    setTitle('');
    setCategory('national');
    setLocation('');
    setIncidentDate('');
    setDescription('');
    setImages([]);
    setVideoUrl('');
    setSenderName('');
    setSenderPhone('');
    setSenderEmail('');
    setIsAnonymous(false);
    setSubmittedTicket(null);
  };

  // Settings → Reader features → "Readers can send news" turned off.
  if (!themeOf(portalSettings).submitOn) {
    return (
      <div className="kd-container kd-page">
        <h1 className="kd-page-title kd-page-title--rule">ख़बर भेजें</h1>
        <div className="kd-notice-box" role="status">
          <p>
            अभी पाठकों से ख़बरें नहीं ली जा रही हैं। कोई जानकारी देनी हो तो <a href="/contact">संपर्क पेज</a> से संदेश भेजें।
          </p>
        </div>
      </div>
    );
  }

  if (submittedTicket) {
    return (
      <div className="kd-container kd-page">
        <h1 className="kd-page-title kd-page-title--rule">ख़बर भेजें</h1>
        <div className="kd-notice-box" role="status">
          <p className="kd-empty__title">आपकी जानकारी संपादकीय टीम को मिल गई है।</p>
          <p>
            संदर्भ संख्या: <strong className="kd-mono">{submittedTicket}</strong>
          </p>
          <p>टीम इसकी जांच करेगी। हर जानकारी प्रकाशित नहीं होती; प्रकाशन से पहले तथ्य जांचे जाते हैं।</p>
          <div className="kd-toolbar">
            <button type="button" className="kd-btn kd-btn--secondary" onClick={handleReset}>
              एक और ख़बर भेजें
            </button>
            <button type="button" className="kd-btn kd-btn--ghost" onClick={onBackToHome}>
              होमपेज
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="kd-container kd-page">
      <nav className="kd-crumbs" aria-label="ब्रेडक्रम्ब">
        <a href="/">होम</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">ख़बर भेजें</span>
      </nav>
      <h1 className="kd-page-title kd-page-title--rule">ख़बर भेजें</h1>
      <p className="kd-meta" style={{ maxWidth: 720 }}>
        अपने आसपास की घटना की जानकारी भेजें। संपादकीय टीम जांच के बाद ही कुछ प्रकाशित करती है। निजी जानकारी केवल संपर्क के लिए रखी जाती है
        {hf?.contactEmail ? (
          <>
            ; प्रश्न हों तो <a href={`mailto:${hf.contactEmail}`}>{hf.contactEmail}</a> पर लिखें
          </>
        ) : null}
        ।
      </p>

      <form className="kd-form-grid" onSubmit={handleSubmit} noValidate style={{ marginTop: 20 }}>
        {/* Hidden from people; bots fill it. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="sr-only" aria-hidden="true" />

        <div className="kd-field kd-field--wide">
          <label htmlFor="sn-title">शीर्षक *</label>
          <input id="sn-title" className="kd-input" maxLength={300} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="kd-field">
          <label htmlFor="sn-cat">श्रेणी</label>
          <select id="sn-cat" className="kd-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORY_IDS.filter((c) => c !== 'trending').map((c) => (
              <option key={c} value={c}>
                {categoryLabel(c)}
              </option>
            ))}
          </select>
        </div>
        <div className="kd-field">
          <label htmlFor="sn-place">स्थान *</label>
          <input id="sn-place" className="kd-input" maxLength={200} value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
        <div className="kd-field">
          <label htmlFor="sn-date">घटना की तारीख़</label>
          <input id="sn-date" className="kd-input" type="date" max={new Date().toISOString().slice(0, 10)} value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} />
        </div>
        <div className="kd-field">
          <label htmlFor="sn-video">वीडियो लिंक (वैकल्पिक)</label>
          <input id="sn-video" className="kd-input" type="url" maxLength={500} value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
        </div>
        <div className="kd-field kd-field--wide">
          <label htmlFor="sn-desc">पूरी जानकारी *</label>
          <textarea id="sn-desc" className="kd-input kd-textarea" rows={8} maxLength={20000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="kd-field kd-field--wide">
          <span className="kd-field__label">तस्वीरें (अधिकतम 3, हर एक 5 MB तक)</span>
          <div className="kd-toolbar">
            {images.map((src, i) => (
              <span key={i} className="kd-thumb">
                <img src={src} alt={`तस्वीर ${i + 1}`} width={96} height={72} />
                <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => handleRemoveImage(i)}>
                  हटाएँ
                </button>
              </span>
            ))}
            {images.length < 3 && (
              <label className="kd-btn kd-btn--secondary">
                तस्वीर जोड़ें
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={handleImageFileChange} />
              </label>
            )}
          </div>
        </div>

        <fieldset className="kd-field--wide kd-fieldset">
          <legend>आपकी जानकारी</legend>
          <label className="kd-check">
            <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} /> मेरा नाम प्रकाशित या साझा न करें
          </label>
          <div className="kd-form-grid" style={{ marginTop: 10 }}>
            <div className="kd-field">
              <label htmlFor="sn-name">नाम</label>
              <input id="sn-name" className="kd-input" autoComplete="name" maxLength={120} value={senderName} onChange={(e) => setSenderName(e.target.value)} />
            </div>
            <div className="kd-field">
              <label htmlFor="sn-phone">मोबाइल</label>
              <input id="sn-phone" className="kd-input" type="tel" autoComplete="tel" maxLength={20} value={senderPhone} onChange={(e) => setSenderPhone(e.target.value)} />
            </div>
            <div className="kd-field">
              <label htmlFor="sn-email">ईमेल</label>
              <input id="sn-email" className="kd-input" type="email" autoComplete="email" maxLength={254} value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} />
            </div>
          </div>
        </fieldset>

        {submitError && (
          <p className="kd-field--wide kd-error" role="alert">
            {submitError}
          </p>
        )}
        <div className="kd-field--wide">
          <button type="submit" className="kd-btn kd-btn--primary" disabled={isSubmitting}>
            {isSubmitting ? 'भेज रहे हैं…' : 'ख़बर भेजें'}
          </button>
        </div>
      </form>
    </div>
  );
};
