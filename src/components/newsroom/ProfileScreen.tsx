import React, { useEffect, useState } from 'react';
import { useNewsroom, PageHead, Field } from './context';
import { fetchAuthorProfile, fetchAuthorProfiles, saveAuthorProfile } from '../../services/newsService';
import { uploadImage } from '../../utils/imageUpload';
import { authFetch } from '../../utils/authFetch';
import type { AuthorProfile } from '../../types/news';

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

/** What a complete profile needs (Google looks for clear bylines, roles and background). */
export function profileGaps(p: Pick<AuthorProfile, 'name' | 'role' | 'bio' | 'photoUrl' | 'expertise' | 'links'>): string[] {
  const gaps: string[] = [];
  if (!p.name?.trim()) gaps.push('Name');
  if (!p.role?.trim()) gaps.push('Job title');
  if ((p.bio || '').trim().length < 80) gaps.push('Bio of at least 80 characters (experience, what you cover)');
  if (!p.photoUrl) gaps.push('Photo');
  if (!p.expertise?.length) gaps.push('Beats / subjects');
  if (!p.links?.length) gaps.push('At least one public profile link');
  return gaps;
}

/**
 * My profile: the public page readers and search engines see for a writer or editor (/author/name, /team).
 * Editors can also correct another member's profile.
 */
export const ProfileScreen: React.FC = () => {
  const { me, notify, articles } = useNewsroom();
  const [others, setOthers] = useState<AuthorProfile[]>([]);
  const [uid, setUid] = useState(me.uid);
  const [p, setP] = useState<AuthorProfile>({ uid: me.uid, name: me.name });
  const [expertise, setExpertise] = useState('');
  const [links, setLinks] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (me.isEditor) fetchAuthorProfiles().then(setOthers).catch(() => setOthers([]));
  }, [me.isEditor]);

  useEffect(() => {
    let live = true;
    fetchAuthorProfile(uid).then((found) => {
      if (!live) return;
      const next = found || { uid, name: uid === me.uid ? me.name : '' };
      setP(next);
      setExpertise((next.expertise || []).join('\n'));
      setLinks((next.links || []).join('\n'));
    });
    return () => {
      live = false;
    };
  }, [uid, me.uid, me.name]);

  const set = <K extends keyof AuthorProfile>(k: K, v: AuthorProfile[K]) => setP((x) => ({ ...x, [k]: v }));
  const draft: AuthorProfile = { ...p, expertise: lines(expertise).slice(0, 12), links: lines(links).filter((l) => /^https?:\/\//.test(l)).slice(0, 8) };
  const gaps = profileGaps(draft);

  const save = async () => {
    if (!draft.name.trim()) return notify('Add the name used in bylines.', 'error');
    setBusy(true);
    try {
      await saveAuthorProfile(draft);
      if (me.isEditor) fetchAuthorProfiles().then(setOthers).catch(() => undefined);
      // Author pages, the team page and article bylines on the server pick it up now.
      authFetch('/api/content/changed', { method: 'POST' }).catch(() => {});
      notify('Profile saved. New and updated articles carry it.');
    } catch {
      notify('Could not save the profile (check your role).', 'error');
    } finally {
      setBusy(false);
    }
  };

  const onPhoto = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      const up = await uploadImage(f);
      set('photoUrl', up.srcset.split(', ')[0].split(' ')[0] || up.url); // the 480 px size is plenty for a portrait
    } catch (e: any) {
      notify(e?.message || 'Upload failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="kd-nr__page">
      <PageHead
        title="Profile"
        sub="Your public author page. Readers and Google use it to see who writes the news. Only real details."
        actions={
          p.name ? (
            <a className="kd-btn kd-btn--ghost kd-btn--sm" href={`/author/${encodeURIComponent(p.name)}`} target="_blank" rel="noopener">
              View public page
            </a>
          ) : undefined
        }
      />
      {me.isEditor && others.length > 0 && (
        <section className="kd-panel" aria-labelledby="pf-team">
          <h2 id="pf-team">Writers and editors</h2>
          <p className="kd-panel__note">
            Every saved profile in one place. Stories counts the newest 200. A member appears here after their profile is saved once.
          </p>
          <div className="kd-table-wrap">
            <table className="kd-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Job title</th>
                  <th scope="col">Stories</th>
                  <th scope="col">Profile</th>
                  <th scope="col">
                    <span className="sr-only">Edit</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...others]
                  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name))
                  .map((o) => {
                    const missing = profileGaps(o).length;
                    return (
                      <tr key={o.uid} aria-current={o.uid === uid ? 'true' : undefined}>
                        <td lang="hi">
                          {o.name}
                          {o.uid === me.uid && <span className="kd-meta"> (you)</span>}
                        </td>
                        <td lang="hi">{o.role || '—'}</td>
                        <td>{articles.filter((a) => a.authorUid === o.uid).length}</td>
                        <td>{missing ? `${missing} missing` : 'Complete'}</td>
                        <td>
                          <button
                            type="button"
                            className="kd-btn kd-btn--ghost kd-btn--sm"
                            disabled={o.uid === uid}
                            onClick={() => {
                              setUid(o.uid);
                              document.getElementById('pf-name')?.scrollIntoView({ block: 'center' });
                            }}
                          >
                            {o.uid === uid ? 'Editing' : 'Edit'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          {uid !== me.uid && (
            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" onClick={() => setUid(me.uid)}>
              Back to my profile
            </button>
          )}
        </section>
      )}

      <div className={`kd-panel ${gaps.length ? 'kd-panel--warn' : 'kd-panel--ok'}`} role="status">
        {gaps.length ? (
          <>
            <strong>Profile incomplete.</strong> Missing: {gaps.join(' · ')}
          </>
        ) : (
          <strong>Profile complete.</strong>
        )}
      </div>

      <section className="kd-panel kd-form kd-form--2" aria-label="Profile details">
        <Field label="Name (as in bylines)" id="pf-name" help="Must match the byline exactly so articles link to this page.">
          <input id="pf-name" className="kd-input kd-input--hi" lang="hi" value={p.name} onChange={(e) => set('name', e.target.value)} maxLength={120} />
        </Field>
        <Field label="Job title" id="pf-role" help="For example: वरिष्ठ संवाददाता, संपादक">
          <input id="pf-role" className="kd-input kd-input--hi" lang="hi" value={p.role || ''} onChange={(e) => set('role', e.target.value)} maxLength={120} />
        </Field>
        <Field label="Bio" id="pf-bio" span help={`Experience, what you cover, since when. ${(p.bio || '').length}/2000`}>
          <textarea id="pf-bio" className="kd-textarea kd-textarea--hi" lang="hi" rows={5} value={p.bio || ''} onChange={(e) => set('bio', e.target.value)} maxLength={2000} />
        </Field>
        <Field label="Beats / subjects (one per line)" id="pf-exp">
          <textarea id="pf-exp" className="kd-textarea kd-textarea--hi" lang="hi" rows={4} value={expertise} onChange={(e) => setExpertise(e.target.value)} />
        </Field>
        <Field label="Public profile links (one per line)" id="pf-links" help="X, LinkedIn, Facebook, personal site (https://…)">
          <textarea id="pf-links" className="kd-textarea" rows={4} value={links} onChange={(e) => setLinks(e.target.value)} />
        </Field>
        <Field label="Reports from (city / region)" id="pf-loc">
          <input id="pf-loc" className="kd-input kd-input--hi" lang="hi" value={p.location || ''} onChange={(e) => set('location', e.target.value)} maxLength={120} />
        </Field>
        <Field label="Public email (optional)" id="pf-email" help="Shown on the profile; leave empty to hide.">
          <input id="pf-email" className="kd-input" type="email" value={p.publicEmail || ''} onChange={(e) => set('publicEmail', e.target.value)} maxLength={254} />
        </Field>
        {me.isEditor && (
          <Field label="Order on the team page" id="pf-order" help="Lower numbers are listed first.">
            <input id="pf-order" className="kd-input" type="number" min={0} max={999} value={p.order ?? ''} onChange={(e) => set('order', e.target.value === '' ? undefined : Number(e.target.value))} />
          </Field>
        )}
        <div className="kd-span kd-toolbar">
          {p.photoUrl && <img src={p.photoUrl} alt="" width={72} height={72} className="kd-avatar" style={{ width: 72, height: 72, objectFit: 'cover' }} />}
          <label className="kd-btn kd-btn--secondary" aria-disabled={busy}>
            {p.photoUrl ? 'Change photo' : 'Upload photo'}
            <input id="pf-photo" type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => (onPhoto(e.target.files?.[0]), (e.target.value = ''))} />
          </label>
          {p.photoUrl && (
            <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => set('photoUrl', '')}>
              Remove photo
            </button>
          )}
        </div>
      </section>

      <div className="kd-savebar">
        <button type="button" className="kd-btn kd-btn--primary" onClick={save} disabled={busy}>
          {busy ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </div>
  );
};
