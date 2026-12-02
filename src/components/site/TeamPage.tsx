import React, { useEffect, useState } from 'react';
import type { AuthorProfile } from '../../types/news';
import { fetchAuthorProfiles } from '../../services/newsService';
import { AuthorCard } from './AuthorCard';
import { POLICY_PATHS } from '../../utils/routes';

/** Masthead (/team): the newsroom's writers and editors, from their own public profiles. */
export const TeamPage: React.FC = () => {
  const [team, setTeam] = useState<AuthorProfile[] | null>(null);
  useEffect(() => {
    fetchAuthorProfiles().then(setTeam, () => setTeam([]));
  }, []);
  return (
    <div className="kd-container kd-page">
      <nav className="kd-crumbs" aria-label="ब्रेडक्रम्ब">
        <a href="/">होम</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">हमारी टीम</span>
      </nav>
      <h1 className="kd-page-title kd-page-title--rule">हमारी टीम</h1>
      <p className="kd-meta" style={{ maxWidth: 720 }}>
        ख़बरें लिखने और संपादित करने वाले लोग। हमारे काम के नियम <a href={POLICY_PATHS.ethics}>संपादकीय नीति</a> और{' '}
        <a href={POLICY_PATHS.corrections}>सुधार नीति</a> में हैं।
      </p>
      {team === null ? (
        <div className="kd-skel" style={{ height: 200, marginTop: 20 }} aria-busy="true" />
      ) : team.length === 0 ? (
        <div className="kd-notice-box" style={{ marginTop: 20 }}>
          <p>टीम की जानकारी अभी प्रकाशित नहीं की गई है।</p>
        </div>
      ) : (
        <ul className="kd-team" role="list">
          {team.map((p) => (
            <li key={p.uid}>
              <AuthorCard profile={p} headingLevel={2} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
