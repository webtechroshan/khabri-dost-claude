import React from 'react';
import type { NewsArticle } from '../types/news';
import { StoryCard } from './site/StoryCard';
import { Pagination } from './site/Pagination';
import { usePublicList } from '../hooks/usePublicList';
import { buildPath } from '../utils/routes';

interface Props {
  /** YYYY-MM-DD from the address (?date=); empty = today. */
  date?: string;
  pageNumber?: number;
  onSelectArticle: (a: NewsArticle) => void;
  /** Change the address (keeps the app in step with Back/Forward). */
  navigate: (href: string) => void;
}

/** Today's date in India (YYYY-MM-DD). */
export const indiaToday = (now = Date.now()) => new Date(now + 330 * 60_000).toISOString().slice(0, 10);
const shiftDay = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400_000).toISOString().slice(0, 10);
const longDate = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Archive (/archive?date=YYYY-MM-DD): the stories published on one day (India time), page by page. */
export const ArchivePageView: React.FC<Props> = ({ date, pageNumber = 1, onSelectArticle, navigate }) => {
  const today = indiaToday();
  const day = date && date <= today ? date : today;
  const list = usePublicList({ date: day }, pageNumber);
  const items = list.items || [];
  const hrefFor = (page: number, d = day) => buildPath({ page: 'archive', value: d === today ? undefined : d, pageNumber: page });

  return (
    <div className="kd-container kd-page">
      <nav className="kd-crumbs" aria-label="ब्रेडक्रम्ब">
        <a href="/">होम</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">संग्रह</span>
      </nav>
      <h1 className="kd-page-title kd-page-title--rule">ख़बरों का संग्रह</h1>
      <p className="kd-meta">{longDate(day)} को प्रकाशित ख़बरें</p>

      <form
        className="kd-archive__bar"
        onSubmit={(e) => {
          e.preventDefault();
          const v = (new FormData(e.currentTarget).get('date') as string) || today;
          navigate(hrefFor(1, v));
        }}
      >
        <label htmlFor="ar-date">तारीख़ चुनें</label>
        <input id="ar-date" name="date" type="date" className="kd-input" defaultValue={day} max={today} key={day} />
        <button type="submit" className="kd-btn kd-btn--primary">
          देखें
        </button>
        <a className="kd-btn kd-btn--secondary" href={hrefFor(1, shiftDay(day, -1))}>
          ← पिछला दिन
        </a>
        {day < today && (
          <a className="kd-btn kd-btn--secondary" href={hrefFor(1, shiftDay(day, 1))}>
            अगला दिन →
          </a>
        )}
      </form>

      {list.loading && items.length === 0 ? (
        <div className="kd-skel" style={{ height: 240 }} aria-busy="true" />
      ) : items.length === 0 ? (
        <div className="kd-empty">
          <p className="kd-empty__title">{list.items ? 'इस दिन की कोई ख़बर नहीं मिली।' : 'संग्रह अभी लोड नहीं हो सका। थोड़ी देर बाद फिर कोशिश करें।'}</p>
          <p className="kd-meta">संग्रह में हाल की 1,000 प्रकाशित ख़बरें शामिल हैं।</p>
        </div>
      ) : (
        <>
          <p className="kd-meta" role="status">
            {list.total} ख़बरें
          </p>
          <div className="kd-main-col">
            <ul className="kd-grid kd-grid--3" role="list">
              {items.map((a) => (
                <li key={a.id}>
                  <StoryCard article={a} headingLevel={2} onOpen={onSelectArticle} />
                </li>
              ))}
            </ul>
          </div>
          <Pagination page={pageNumber} total={list.total} pageSize={list.pageSize} hrefFor={(p) => hrefFor(p)} />
        </>
      )}
    </div>
  );
};
