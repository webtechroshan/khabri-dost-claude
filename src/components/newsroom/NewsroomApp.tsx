import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, X, ExternalLink, LogOut } from 'lucide-react';
import { NewsroomProvider, type NewsroomData } from './context';
import { Dashboard } from './Dashboard';
import { NewsList } from './NewsList';
import { ArticleEditor } from './ArticleEditor';
import { Inbox } from './Inbox';
import { Ads } from './Ads';
import { Users } from './Users';
import { SettingsScreen } from './SettingsScreen';
import { SeoScreen } from './SeoScreen';
import { WidgetsScreen } from './WidgetsScreen';
import { Audience } from './Audience';
import { LiveScreen, MediaScreen } from './Embedded';
import { GoogleScreen, SpeedScreen } from './GoogleScreen';
import { BackupScreen } from './BackupScreen';
import { SettingsSearch, revealSetting } from './SettingsSearch';
import { newsroomMenus, visibleMenus, activeOf, type Need } from './menu';
import { ProfileScreen } from './ProfileScreen';
import { TagsScreen } from './TagsScreen';
import { CategoriesScreen } from './CategoriesScreen';
import { ActivityScreen } from './ActivityScreen';
import { logActivity } from '../../services/newsService';
import { articleAction } from '../../utils/activity';
import { ROLE_LABELS } from '../../utils/roles';
import { configureUploads } from '../../utils/imageUpload';
import { brand } from '../../utils/head';
import { FirstRunSetup } from './SetupScreen';
import { themeOf } from '../../utils/themeOptions';
import { changedPaths, summarize } from '../../utils/settingsSave';

export type ScreenId = 'dashboard' | 'news' | 'editor' | 'live' | 'media' | 'inbox' | 'ads' | 'audience' | 'seo' | 'users' | 'settings' | 'widgets' | 'profile' | 'tags' | 'activity' | 'google' | 'speed' | 'backup' | 'categories';


interface Props extends Omit<NewsroomData, 'notify' | 'setUnsaved'> {
  initialScreen?: string;
  onClose: () => void;
  onSignOut: () => void;
}

/** Map old admin tab ids (links inside older components) to new screens. */
const LEGACY_TABS: Record<string, ScreenId> = {
  articles: 'news',
  new_article: 'editor',
  pipeline_calendar: 'news',
  live: 'live',
  live_feed: 'live',
  media: 'media',
  epaper: 'media',
  monetization: 'ads',
  ads: 'ads',
  sidebar_ads: 'ads',
  users: 'users',
  admins: 'users',
  seo_audit: 'seo',
  subscribers: 'audience',
  header_footer: 'settings',
  settings_header: 'settings',
  settings_footer: 'settings',
  footer: 'settings',
  brand_customizer: 'settings',
};

/**
 * The newsroom: 15 screens in one shell (replaces the old 29-tab panel).
 * English interface; what each person can do follows their role.
 */
export const NewsroomApp: React.FC<Props> = ({ initialScreen, onClose, onSignOut, ...data }) => {
  const [startName, startArg] = (initialScreen || '').split(':');
  const start = (LEGACY_TABS[startName] || (startName as ScreenId)) as ScreenId;
  const [screen, setScreen] = useState<ScreenId>(['dashboard', 'news', 'editor', 'live', 'media', 'inbox', 'ads', 'audience', 'seo', 'users', 'settings', 'widgets', 'profile', 'tags', 'activity', 'google', 'speed', 'backup', 'categories'].includes(start) ? start : 'dashboard');
  const [arg, setArg] = useState<string | undefined>(startArg || undefined);
  const [navOpen, setNavOpen] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);
  const [editorKey, setEditorKey] = useState(0);

  const notify = useCallback((text: string, tone: 'ok' | 'error' = 'ok') => setNotice({ text, tone }), []);
  // Settings → Media & uploads: quality, largest width and watermark for every image upload.
  useEffect(() => configureUploads(themeOf(data.settings), data.settings.headerFooter?.logoUrl || ''), [data.settings]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), notice.tone === 'error' ? 7000 : 3500);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // The public site behind the newsroom is out of reach for keyboard and screen readers while it is open.
    const behind = Array.from(document.querySelectorAll<HTMLElement>('.kd-app > *')).filter((el) => !el.querySelector('.kd-nr') && !el.classList.contains('kd-nr'));
    behind.forEach((el) => el.setAttribute('inert', ''));
    return () => {
      document.body.style.overflow = prev;
      behind.forEach((el) => el.removeAttribute('inert'));
    };
  }, []);

  const unsaved = useRef(false);
  const setUnsaved = useCallback((v: boolean) => {
    unsaved.current = v;
  }, []);
  /** True when it is fine to leave the current screen (asks if the editor has unsaved changes). */
  const mayLeave = () => {
    if (!unsaved.current) return true;
    if (!window.confirm('You have unsaved changes on this page. Leave without saving?')) return false;
    unsaved.current = false;
    return true;
  };

  const go = useCallback((s: ScreenId, a?: string) => {
    if (!mayLeave()) return false;
    setScreen(s);
    setArg(a);
    setNavOpen(false);
    if (s === 'editor') setEditorKey((k) => k + 1);
    document.querySelector('.kd-nr__main')?.scrollTo({ top: 0 });
    return true;
  }, []);

  const me = data.me;
  const review = data.articles.filter((a) => a.status === 'pending_review').length;
  const newInbox = data.submissions.filter((s) => s.status === 'pending').length + data.inquiries.filter((i) => i.status === 'new').length;

  const may = (need?: Need) => !need || (need === 'admin' ? me.isAdmin : me.isEditor);
  const menus = useMemo(() => visibleMenus(newsroomMenus(review, newInbox), may), [review, newInbox, me.isAdmin, me.isEditor]);
  const active = activeOf(menus, screen, arg);
  // Desktop: hovering (or tabbing into) a closed menu shows its pages beside it, like WordPress.
  const [fly, setFly] = useState<{ key: string; top: number; left: number } | null>(null);
  const showFly = (key: string) => (e: React.SyntheticEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setFly({ key, top: r.top, left: r.right });
  };

  // Every change made through the newsroom is written to the activity log here, in one place.
  const by = { uid: me.uid, name: me.name };
  const staffName = (id: string) => data.staff.find((u) => u.id === id)?.name || id;
  const ctx: NewsroomData = {
    ...data,
    notify,
    setUnsaved,
    viewArticle: (a) => mayLeave() && data.viewArticle(a),
    saveArticle: async (a) => {
      const prev = a.id ? data.articles.find((x) => x.id === a.id) : undefined;
      const id = await data.saveArticle(a);
      logActivity(articleAction(prev, a), by, a.title || prev?.title || '', id);
      return id;
    },
    deleteArticle: async (id) => {
      const title = data.articles.find((x) => x.id === id)?.title || '';
      await data.deleteArticle(id);
      logActivity('deleted', by, title, id);
    },
    addStaff: (u) => (data.addStaff(u), logActivity('staff_added', by, `${u.name} (${ROLE_LABELS[u.role] || u.role})`)),
    updateStaff: (u) => {
      data.updateStaff(u);
      if (u.role) logActivity('staff_role', by, `${staffName(u.id)} → ${ROLE_LABELS[u.role] || u.role}`);
      if (u.status) logActivity(u.status === 'active' ? 'staff_activated' : 'staff_suspended', by, staffName(u.id));
    },
    deleteStaff: (id) => (logActivity('staff_removed', by, staffName(id)), data.deleteStaff(id)),
    saveSettings: async (patch, base) => {
      const changed = changedPaths(data.settings as Record<string, any>, patch as Record<string, any>);
      const revisions = await data.saveSettings(patch, base);
      logActivity('sidebarAdsConfig' in patch ? 'ads_saved' : 'settings_saved', by, summarize(changed));
      return revisions;
    },
    addMedia: (m) => (data.addMedia(m), logActivity('media_uploaded', by, m.title || m.url)),
    deleteMedia: (id) => (logActivity('media_removed', by, data.media.find((m) => m.id === id)?.title || id), data.deleteMedia(id)),
  };

  return (
    <NewsroomProvider value={ctx}>
      <div className="kd-nr" lang="en" role="dialog" aria-modal="true" aria-label="Newsroom">
        <header className="kd-nr__top">
          <button type="button" className="kd-iconbtn kd-nr__menu" aria-label={navOpen ? 'Close menu' : 'Open menu'} aria-expanded={navOpen} onClick={() => setNavOpen((v) => !v)}>
            {navOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="kd-nr__brand">
            <span className="kd-logo__text" style={{ fontSize: 18 }} lang="hi">
              <i aria-hidden="true" style={{ height: 8, width: 8 }} />
              {brand().name}
            </span>
            <small>Newsroom</small>
          </span>
          <span className="kd-nr__spacer" />
          <span className="kd-nr__who">
            {me.name} · {ROLE_LABELS[me.role as keyof typeof ROLE_LABELS] || me.role}
          </span>
          <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => mayLeave() && onClose()} title="Back to the website" aria-label="Back to the website">
            <ExternalLink size={16} aria-hidden="true" />
            <span className="kd-nr__site-label">Site</span>
          </button>
          <button type="button" className="kd-iconbtn" onClick={() => mayLeave() && onSignOut()} aria-label="Sign out" title="Sign out">
            <LogOut size={18} />
          </button>
        </header>

        <nav className={`kd-nr__side${navOpen ? ' kd-nr__side--open' : ''}`} aria-label="Newsroom" onScroll={() => setFly(null)}>
          {me.isEditor && <SettingsSearch menus={menus} onOpen={(h) => go(h.to.screen as ScreenId, h.to.arg) && setTimeout(() => revealSetting(h), 150)} />}
          {menus.map((m) => {
            const single = m.items.length === 1;
            const open = active.menu === m.key;
            const first = m.items[0];
            const badge = (n?: number) => (n ? <em aria-label={`${n} waiting`}>{n}</em> : null);
            const pages = m.items.map((it) => (
              <button key={it.label} type="button" className="kd-nr__subbtn" aria-current={active.item === it ? 'page' : undefined} onClick={() => (setFly(null), go(it.screen, it.arg))}>
                <span>{it.label}</span>
                {badge(it.badge)}
              </button>
            ));
            return (
              <div
                key={m.key}
                className="kd-nr__menuitem"
                onMouseEnter={single || open ? undefined : showFly(m.key)}
                onMouseLeave={() => setFly(null)}
                onFocus={single || open ? undefined : showFly(m.key)}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFly(null)}
                onKeyDown={(e) => e.key === 'Escape' && setFly(null)}
              >
                <button
                  type="button"
                  className="kd-nr__navbtn"
                  aria-current={single && open ? 'page' : undefined}
                  aria-expanded={single ? undefined : open}
                  onClick={() => (setFly(null), go(first.screen, first.arg))}
                >
                  <span>{single ? first.label : m.label}</span>
                  {badge(m.badge)}
                </button>
                {!single && open && <div className="kd-nr__sub" aria-label={m.label}>{pages}</div>}
                {!single && !open && fly?.key === m.key && (
                  <div className="kd-nr__fly" aria-label={m.label} style={{ top: fly.top, left: fly.left }}>
                    {pages}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <main className="kd-nr__main" id="newsroom-main">
          {me.isAdmin && <FirstRunSetup />}
          {screen === 'dashboard' && <Dashboard go={go} />}
          {screen === 'news' && <NewsList key={arg || 'all'} initialTab={arg} go={go} />}
          {screen === 'editor' && <ArticleEditor key={`${editorKey}-${arg || 'new'}`} articleId={arg} go={go} />}
          {screen === 'live' && <LiveScreen />}
          {screen === 'profile' && <ProfileScreen />}
          {screen === 'media' && <MediaScreen key={arg || 'library'} initialTab={arg} />}
          {screen === 'inbox' && <Inbox key={arg || 'tips'} initialTab={arg} />}
          {screen === 'ads' && <Ads />}
          {screen === 'audience' && <Audience />}
          {screen === 'seo' && <SeoScreen go={go} />}
          {screen === 'users' && <Users />}
          {screen === 'settings' && <SettingsScreen initialSection={arg} />}
          {screen === 'widgets' && <WidgetsScreen />}
          {screen === 'tags' && <TagsScreen />}
          {screen === 'categories' && <CategoriesScreen go={go} />}
          {screen === 'activity' && <ActivityScreen go={go} />}
          {screen === 'google' && <GoogleScreen />}
          {screen === 'speed' && <SpeedScreen />}
          {screen === 'backup' && <BackupScreen />}
        </main>

        {notice && (
          <div className={`kd-notice${notice.tone === 'error' ? ' kd-notice--error' : ''}`} role={notice.tone === 'error' ? 'alert' : 'status'}>
            {notice.text}
          </div>
        )}
      </div>
    </NewsroomProvider>
  );
};

export default NewsroomApp;
