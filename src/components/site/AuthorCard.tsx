import React from 'react';
import type { AuthorProfile } from '../../types/news';
import { authorHref } from './format';

const linkLabel = (url: string) => {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (/(^|\.)x\.com$|twitter\.com$/.test(host)) return 'X';
    if (/linkedin\.com$/.test(host)) return 'LinkedIn';
    if (/facebook\.com$/.test(host)) return 'Facebook';
    if (/instagram\.com$/.test(host)) return 'Instagram';
    if (/youtube\.com$/.test(host)) return 'YouTube';
    return host;
  } catch {
    return url;
  }
};

/** A writer's or editor's public profile. `full` = author page header; otherwise a compact team card. */
export const AuthorCard: React.FC<{ profile: AuthorProfile; full?: boolean; headingLevel?: 1 | 2 | 3 }> = ({ profile: p, full, headingLevel = 3 }) => {
  const H = `h${headingLevel}` as 'h1' | 'h2' | 'h3';
  const links = (p.links || []).filter((l) => /^https?:\/\//.test(l));
  return (
    <div className={`kd-author ${full ? 'kd-author--full' : ''}`}>
      {p.photoUrl ? (
        <img src={p.photoUrl} alt="" width={full ? 96 : 64} height={full ? 96 : 64} className="kd-author__photo" loading={full ? 'eager' : 'lazy'} />
      ) : (
        <span className="kd-author__photo kd-author__photo--none" aria-hidden="true">
          {p.name.slice(0, 1)}
        </span>
      )}
      <div className="kd-author__body">
        <H className={full ? 'kd-page-title' : 'kd-author__name'}>{full ? p.name : <a href={authorHref(p.name)}>{p.name}</a>}</H>
        {(p.role || p.location) && <p className="kd-author__role">{[p.role, p.location].filter(Boolean).join(' · ')}</p>}
        {p.bio && <p className="kd-author__bio">{full ? p.bio : p.bio.length > 160 ? `${p.bio.slice(0, 157)}…` : p.bio}</p>}
        {full && (p.expertise || []).length > 0 && (
          <ul className="kd-author__tags" aria-label="विषय">
            {p.expertise!.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        )}
        {full && (links.length > 0 || p.publicEmail) && (
          <p className="kd-author__links">
            {links.map((l) => (
              <a key={l} href={l} rel="me noopener" target="_blank">
                {linkLabel(l)}
              </a>
            ))}
            {p.publicEmail && <a href={`mailto:${p.publicEmail}`}>{p.publicEmail}</a>}
          </p>
        )}
      </div>
    </div>
  );
};
