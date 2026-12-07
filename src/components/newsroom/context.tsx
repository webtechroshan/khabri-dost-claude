import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { partLabel, SettingsConflict } from '../../utils/settingsSave';
import type {
  NewsArticle,
  PortalSettings,
  MediaAsset,
  LiveBlogEvent,
  EditorialUser,
  ContactInquiry,
  CitizenNewsSubmission,
} from '../../types/news';

export interface NewsroomData {
  articles: NewsArticle[];
  settings: PortalSettings;
  /** Writes only the parts in the patch. `base` = revisions the screen opened with (stale saves throw SettingsConflict). */
  saveSettings: (patch: Partial<PortalSettings>, base?: Record<string, number>) => Promise<Record<string, number>>;
  /** Creates when there is no id; resolves to the article id. */
  saveArticle: (a: Partial<NewsArticle>) => Promise<string>;
  deleteArticle: (id: string) => Promise<void>;
  media: MediaAsset[];
  addMedia: (m: Omit<MediaAsset, 'id' | 'uploadedAt'>) => void;
  updateMedia: (m: Partial<MediaAsset> & { id: string }) => void;
  deleteMedia: (id: string) => void;
  liveBlogs: LiveBlogEvent[];
  addLiveBlog: (b: LiveBlogEvent) => Promise<void>;
  updateLiveBlog: (b: LiveBlogEvent) => Promise<void>;
  deleteLiveBlog: (id: string) => Promise<void>;
  staff: EditorialUser[];
  addStaff: (u: Omit<EditorialUser, 'id' | 'joinedAt'>) => void;
  updateStaff: (u: Partial<EditorialUser> & { id: string }) => void;
  deleteStaff: (id: string) => void;
  inquiries: ContactInquiry[];
  updateInquiry: (id: string, status: ContactInquiry['status']) => void;
  deleteInquiry: (id: string) => void;
  submissions: CitizenNewsSubmission[];
  updateSubmission: (id: string, status: CitizenNewsSubmission['status'], notes?: string) => void;
  deleteSubmission: (id: string) => void;
  /** Signed-in member. */
  me: { uid: string; email: string; name: string; role: string; isEditor: boolean; isAdmin: boolean; isOwner: boolean };
  /** Open a public page (closes the newsroom). */
  viewArticle: (a: NewsArticle) => void;
  notify: (message: string, tone?: 'ok' | 'error') => void;
  /** The editor reports unsaved changes so leaving the screen or the newsroom asks first. */
  setUnsaved: (unsaved: boolean) => void;
}

const Ctx = createContext<NewsroomData | null>(null);
export const NewsroomProvider = Ctx.Provider;
export function useNewsroom(): NewsroomData {
  const v = useContext(Ctx);
  if (!v) throw new Error('useNewsroom outside NewsroomProvider');
  return v;
}

/**
 * For screens with a Save button that writes settings: remembers the revisions the screen opened with
 * (so a stale screen never overwrites a newer save), warns before leaving with unsaved changes, and
 * reports a conflict instead of overwriting.
 */
export function useSettingsSave(dirty: boolean, reload: () => void) {
  const { settings, saveSettings, setUnsaved } = useNewsroom();
  const base = useRef<Record<string, number>>({ ...settings.revisions });
  const [conflict, setConflict] = useState<string[] | null>(null);
  // Saved elsewhere (or the live copy arrived after this screen opened) and nothing typed here: show the latest.
  const revs = settings.revisions || {};
  const newer = Object.keys({ ...revs, ...base.current }).some((k) => (revs[k] || 0) !== (base.current[k] || 0));
  useEffect(() => {
    if (newer && !dirty) reload();
  }, [newer, dirty]);
  useEffect(() => setUnsaved(dirty), [dirty, setUnsaved]);
  useEffect(() => () => setUnsaved(false), [setUnsaved]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  /** True when saved; false when someone else saved these parts first (the screen shows <ConflictNote>). */
  const save = async (patch: Partial<PortalSettings>, force = false): Promise<boolean> => {
    try {
      base.current = await saveSettings(patch, force ? undefined : base.current);
      setConflict(null);
      reload(); // start again from what is now saved, so the screen is no longer "changed"
      return true;
    } catch (e: any) {
      if (e instanceof SettingsConflict || e?.name === 'SettingsConflict') {
        setConflict(e.keys || []);
        return false;
      }
      throw e;
    }
  };
  return { save, conflict };
}

/** Shown when a save was refused because the same settings were saved elsewhere after this page opened. */
export const ConflictNote: React.FC<{ keys: string[]; onReload: () => void; onOverwrite: () => void }> = ({ keys, onReload, onOverwrite }) => (
  <div className="kd-panel kd-conflict" role="alert">
    <p>
      <b>Not saved.</b> Someone saved {keys.map(partLabel).join(', ')} after you opened this page (another admin, or you in another tab).
      Saving now would replace their changes.
    </p>
    <div className="kd-nr__actions">
      <button type="button" className="kd-btn kd-btn--primary" onClick={onReload}>
        Load the latest saved settings
      </button>
      <button type="button" className="kd-btn kd-btn--ghost" onClick={onOverwrite}>
        Save mine anyway
      </button>
    </div>
    <p className="kd-help">Loading the latest drops the unsaved changes on this page.</p>
  </div>
);

/** Wrap a settings screen so it can start over from the latest saved settings (`reload`). */
export function reloadable<P extends { reload: () => void }>(C: React.FC<P>): React.FC<Omit<P, 'reload'>> {
  return (props) => {
    const [gen, setGen] = useState(0);
    return <C key={gen} {...(props as P)} reload={() => setGen((g) => g + 1)} />;
  };
}

export const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  pending_review: 'In review',
  scheduled: 'Scheduled',
  published: 'Published',
  archived: 'Archived',
  trash: 'Trash',
};

export const StatusPill: React.FC<{ status?: string }> = ({ status }) => (
  <span className={`kd-pill kd-pill--${status || 'none'}`}>{status ? STATUS_LABELS[status] || status : 'No status'}</span>
);

export const PageHead: React.FC<{ title: string; sub?: string; actions?: React.ReactNode }> = ({ title, sub, actions }) => (
  <header className="kd-nr__head">
    <div>
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
    {actions && <div className="kd-nr__actions">{actions}</div>}
  </header>
);

export const Field: React.FC<{ label: string; id: string; help?: string; error?: string; span?: boolean; children: React.ReactNode }> = ({
  label,
  id,
  help,
  error,
  span,
  children,
}) => (
  <div className={`kd-field${span ? ' kd-span' : ''}`}>
    <label htmlFor={id}>{label}</label>
    {children}
    {help && (
      <span className="kd-field__help" id={`${id}-help`}>
        {help}
      </span>
    )}
    {error && (
      <span className="kd-field__err" role="alert">
        {error}
      </span>
    )}
  </div>
);

export const Denied: React.FC<{ what: string }> = ({ what }) => (
  <div className="kd-denied" role="note">
    Your role does not allow {what}. Ask an administrator if you need access.
  </div>
);

export const fmtDate = (iso?: string) => {
  const t = Date.parse(iso || '');
  if (Number.isNaN(t)) return '—';
  return new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};
