import React, { useState } from 'react';
import type { NewsArticle } from '../../types/news';
import { StoryCard } from './StoryCard';
import { articleHref, categoryHref } from './format';
import type { NavCategory } from './SiteHeader';
import { subcategoriesOf } from '../../utils/subcategories';
import type { TrendingStyle } from '../../utils/homeSections';

type Open = (a: NewsArticle) => void;

const linkOpen = (a: NewsArticle, onOpen: Open) => (e: React.MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  onOpen(a);
};

/** FE-HOME-003: trending stories in the style picked in Settings → Homepage. */
export const TrendingSection: React.FC<{ items: NewsArticle[]; style: TrendingStyle; title: string; onOpen: Open }> = ({ items, style, title, onOpen }) => {
  if (items.length === 0) return null;
  // hero_grid is one big story + 4 (the original 1+4 layout), whatever the count.
  const [first, ...rest] = items;
  return (
    <section className={`kd-trend kd-trend--${style}`} aria-labelledby="sec-trend">
      <h2 id="sec-trend" className="kd-section-title">
        {title}
      </h2>
      {style === 'hero_grid' && (
        <div className="kd-split">
          <StoryCard article={first} showSummary onOpen={onOpen} />
          <ul className="kd-list" role="list">
            {rest.slice(0, 4).map((a) => (
              <li key={a.id}>
                <StoryCard article={a} variant="row" onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {style === 'ranked_list' && (
        <ol className="kd-list kd-list--ranked kd-trend__ranked">
          {items.map((a) => (
            <li key={a.id}>
              <a href={articleHref(a)} onClick={linkOpen(a, onOpen)}>
                {a.title}
              </a>
            </li>
          ))}
        </ol>
      )}
      {(style === 'grid' || style === 'carousel') && (
        <ul className={style === 'grid' ? 'kd-grid kd-grid--4' : 'kd-trend__row'} role="list">
          {items.map((a) => (
            <li key={a.id}>
              <StoryCard article={a} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

/** FE-HOME-002: chips for the states that have stories; each opens its state page. */
export const StatesBar: React.FC<{ articles: NewsArticle[] }> = ({ articles }) => {
  const withNews = new Set(articles.filter((a) => a.category === 'state' && a.subcategory).map((a) => a.subcategory));
  const states = subcategoriesOf('state').filter((s) => withNews.has(s.id));
  if (states.length === 0) return null;
  return (
    <nav className="kd-states" aria-label="राज्यों की ख़बरें">
      <span className="kd-states__label">राज्य:</span>
      <ul>
        {states.map((s) => (
          <li key={s.id}>
            <a href={`${categoryHref('state')}/${s.id}`}>{s.label}</a>
          </li>
        ))}
      </ul>
      <a className="kd-states__all" href={categoryHref('state')}>
        सभी राज्य ›
      </a>
    </nav>
  );
};

/** FE-HOME-004: latest stories with category tabs and "load more". */
export const FeedTabs: React.FC<{ stories: NewsArticle[]; categories: NavCategory[]; onOpen: Open; step?: number }> = ({ stories, categories, onOpen, step: STEP = 6 }) => {
  const [tab, setTab] = useState('all');
  const [shown, setShown] = useState(STEP);
  const tabs = [{ id: 'all', label: 'सभी' }, ...categories.filter((c) => stories.some((a) => a.category === c.id))];
  const list = tab === 'all' ? stories : stories.filter((a) => a.category === tab);
  if (stories.length === 0) return null;
  return (
    <section aria-labelledby="sec-top">
      <h2 id="sec-top" className="kd-section-title">
        ताज़ा ख़बरें
      </h2>
      {tabs.length > 2 && (
        <div className="kd-feedtabs" role="group" aria-label="श्रेणी चुनें">
          {tabs.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={tab === c.id}
              onClick={() => {
                setTab(c.id);
                setShown(STEP);
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <ul className="kd-grid kd-grid--3" role="list" aria-live="polite">
        {list.slice(0, shown).map((a) => (
          <li key={a.id}>
            <StoryCard article={a} showKicker={tab === 'all'} onOpen={onOpen} />
          </li>
        ))}
      </ul>
      <div className="kd-feedtabs__more">
        {shown < list.length ? (
          <button type="button" className="kd-btn kd-btn--secondary" onClick={() => setShown((n) => n + STEP)}>
            और ख़बरें
          </button>
        ) : tab !== 'all' ? (
          <a className="kd-btn kd-btn--secondary" href={categoryHref(tab)}>
            {tabs.find((c) => c.id === tab)?.label}: सभी ख़बरें
          </a>
        ) : null}
      </div>
    </section>
  );
};

/** FE-HOME-005: up to 9 categories, 3 stories each, with a "सभी देखें" link. */
export const TopCategories: React.FC<{ blocks: Array<{ c: NavCategory; items: NewsArticle[] }>; onOpen: Open; title?: string }> = ({ blocks, onOpen, title = 'श्रेणियों की ख़बरें' }) => {
  if (blocks.length === 0) return null;
  return (
    <section className="kd-topcats" aria-labelledby="sec-cats">
      <h2 id="sec-cats" className="kd-section-title">
        {title}
      </h2>
      <div className="kd-topcats__grid">
        {blocks.map(({ c, items }) => (
          <section key={c.id} className="kd-topcats__box" aria-labelledby={`cat-${c.id}`}>
            <h3 id={`cat-${c.id}`} className="kd-topcats__head" data-kd-cat={c.id}>
              <a href={categoryHref(c.id)}>{c.label}</a>
              <a className="kd-topcats__all" href={categoryHref(c.id)} aria-label={`${c.label}: सभी देखें`}>
                सभी देखें ›
              </a>
            </h3>
            <ul className="kd-list" role="list">
              {items.map((a) => (
                <li key={a.id}>
                  <StoryCard article={a} variant="row" showKicker={false} onOpen={onOpen} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
};
