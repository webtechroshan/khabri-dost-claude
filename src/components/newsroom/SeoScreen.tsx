import React, { useMemo } from 'react';
import { useNewsroom, PageHead } from './context';
import type { ScreenId } from './NewsroomApp';
import { Redirects } from './Redirects';
import { PageSeo } from './PageSeo';

/** Search: integration IDs (admins), feed links, and articles that need SEO attention. */
export const SeoScreen: React.FC<{ go: (s: ScreenId, arg?: string) => void }> = ({ go }) => {
  const { articles, me } = useNewsroom();

  const issues = useMemo(
    () =>
      articles
        .filter((a) => a.status === 'published')
        .map((a) => {
          const list: string[] = [];
          const desc = (a.seoDescription || a.summary || '').trim();
          if (!a.imageUrl) list.push('no lead image');
          else if (!a.imageAltText) list.push('image without alt text');
          if (desc.length < 70) list.push('short description');
          if ((a.title || '').length > 110) list.push('long headline');
          if (!(a.tags || []).length) list.push('no tags');
          if (!a.authorName) list.push('no byline');
          return { a, list };
        })
        .filter((x) => x.list.length > 0)
        .slice(0, 100),
    [articles]
  );

  return (
    <div className="kd-nr__page">
      <PageHead title="SEO, sitemaps & redirects" sub="Search engines read these automatically; submit the sitemaps once in Google Search Console." />
      <section className="kd-panel">
        <h2>Feeds</h2>
        <ul className="kd-checklist">
          {['/sitemap.xml', '/news-sitemap.xml', '/rss.xml', '/robots.txt'].map((p) => (
            <li key={p}>
              <a href={p} target="_blank" rel="noopener noreferrer">
                {p}
              </a>
            </li>
          ))}
        </ul>
        <p className="kd-help" style={{ marginTop: 8 }}>
          Sitemaps list published articles only. The news sitemap covers the last 48 hours.
        </p>
      </section>
      {me.isAdmin && (
        <p className="kd-help">
          Analytics, Search Console, Bing and AdSense codes are under{' '}
          <button type="button" className="kd-link" onClick={() => go('google')}>
            Google → Services
          </button>
          .
        </p>
      )}
      {me.isAdmin && <PageSeo />}
      {me.isAdmin && <Redirects />}
      <section className="kd-panel">
        <h2>Published articles that need attention ({issues.length})</h2>
        {issues.length === 0 ? (
          <p className="kd-help">Nothing to fix.</p>
        ) : (
          <div className="kd-table-wrap">
            <table className="kd-table">
              <thead>
                <tr>
                  <th scope="col">Article</th>
                  <th scope="col">Issues</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {issues.map(({ a, list }) => (
                  <tr key={a.id}>
                    <td className="kd-table__title">{a.title}</td>
                    <td>{list.join(', ')}</td>
                    <td>
                      <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" onClick={() => go('editor', a.id)}>
                        Fix
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
