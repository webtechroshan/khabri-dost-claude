import React, { useEffect, useState } from 'react';
import { useNewsroom, PageHead, Denied, fmtDate } from './context';
import { createSettingsBackup, fetchAllArticles, listSettingsBackups, logActivity, type SettingsBackup } from '../../services/newsService';
import { storiesForExport, storiesToCsv } from '../../utils/storyExport';
import { buildFile, checkFile, EXPORT_PARTS, fileName, pickParts, valueAt, type ImportReport, type Parts } from '../../utils/settingsTransfer';
import { partLabel } from '../../utils/settingsSave';

const site = () => (typeof location !== 'undefined' ? location.host : 'site');

function download(name: string, data: unknown, type = 'application/json') {
  const body = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const short = (v: unknown) => {
  if (v === undefined || v === null || v === '') return '—';
  const s = typeof v === 'string' ? v : JSON.stringify(v);
  return s.length > 80 ? `${s.slice(0, 80)}…` : s;
};

/** Settings › Backup & move: download the settings, import them (here or on another site), restore a backup. */
export const BackupScreen: React.FC = () => {
  const { settings, saveSettings, me, notify } = useNewsroom();
  const [exportParts, setExportParts] = useState<string[]>([...EXPORT_PARTS]);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [fileLabel, setFileLabel] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);
  /** Revisions when the file was checked: importing over newer saves is refused. */
  const [baseRevs, setBaseRevs] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [backups, setBackups] = useState<SettingsBackup[] | null>(null);
  const [backupError, setBackupError] = useState('');
  const [withTrash, setWithTrash] = useState(false);
  const [storyBusy, setStoryBusy] = useState(false);
  const by = { uid: me.uid, name: me.name };

  const loadBackups = () =>
    listSettingsBackups()
      .then((b) => (setBackups(b), setBackupError('')))
      .catch(() => setBackupError('Could not load the backups. Check your connection.'));
  useEffect(() => {
    if (me.isAdmin) loadBackups();
  }, [me.isAdmin]);

  if (!me.isAdmin) return <Denied what="backing up or importing settings" />;
  const current = settings as unknown as Record<string, unknown>;

  const doExport = async () => {
    const parts = pickParts(current, exportParts);
    download(fileName(site()), await buildFile(parts, site()));
    logActivity('settings_exported', by, Object.keys(parts).map(partLabel).join(', '));
  };

  const exportStories = async (kind: 'json' | 'csv') => {
    setStoryBusy(true);
    try {
      const list = storiesForExport(await fetchAllArticles(), withTrash);
      const day = new Date().toISOString().slice(0, 10);
      const name = `stories-${site()}-${day}.${kind}`;
      if (kind === 'csv') download(name, storiesToCsv(list), 'text/csv;charset=utf-8');
      else download(name, { site: site(), exportedAt: new Date().toISOString(), count: list.length, stories: list });
      logActivity('stories_exported', by, `${list.length} stories (${kind.toUpperCase()})`);
      notify(`Downloaded ${list.length} stories.`);
    } catch {
      notify('Could not read the stories. Check your connection and try again.', 'error');
    } finally {
      setStoryBusy(false);
    }
  };

  const keepBackup = async (reason: SettingsBackup['reason'], names: readonly string[]) => {
    // A part not saved yet is backed up empty, so restoring it takes an import back to the defaults.
    const parts = { ...Object.fromEntries(names.map((k) => [k, k === 'trendingTopics' ? [] : {}])), ...pickParts(current, names) };
    const id = await createSettingsBackup({ reason, parts: parts as Record<string, unknown>, revisions: settings.revisions || {} }, by);
    return { id, parts };
  };

  const onFile = async (file?: File) => {
    setReport(null);
    setChosen([]);
    if (!file) return;
    setFileLabel(file.name);
    setBaseRevs({ ...settings.revisions });
    setReport(await checkFile(await file.text(), current));
  };

  /** Backup, then one save of the chosen parts (a single transaction: all or nothing). */
  const apply = async (parts: Parts, base: Record<string, number>, reason: 'before import' | 'before restore') => {
    const names = Object.keys(parts);
    const { id, parts: before } = await keepBackup(reason, names);
    download(fileName(`${site()}-backup`), await buildFile(before, site()));
    try {
      await saveSettings(parts as any, base);
    } catch (e: any) {
      if (e?.name === 'SettingsConflict') {
        notify(`Not imported: ${e.keys.map(partLabel).join(', ')} changed since you chose the file. Choose the file again to see the latest differences.`, 'error');
        return null;
      }
      throw e;
    }
    loadBackups();
    return id;
  };

  const doImport = async () => {
    if (!report) return;
    const picked = report.parts.filter((p) => chosen.includes(p.part));
    if (!picked.length) return;
    const n = picked.reduce((a, p) => a + p.changes.length, 0);
    if (!window.confirm(`Import ${picked.map((p) => p.label).join(', ')} (${n} settings change)?\n\nThe current values are saved as a backup first (you can restore them below), and a copy is downloaded.`)) return;
    setBusy(true);
    try {
      const id = await apply(Object.fromEntries(picked.map((p) => [p.part, p.value])) as Parts, baseRevs, 'before import');
      if (id) {
        logActivity('settings_imported', by, `${picked.map((p) => p.label).join(', ')} from ${report.site || 'a file'}; backup ${id}`, id);
        notify('Settings imported. The public site shows them within a minute.');
        setReport(null);
        setChosen([]);
      }
    } catch {
      notify('Could not import. Nothing was changed; check your connection and try again.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const doRestore = async (b: SettingsBackup) => {
    if (!window.confirm(`Restore ${b.partNames.map(partLabel).join(', ')} from ${fmtDate(new Date(b.at).toISOString())}?\n\nThe current values are saved as a new backup first.`)) return;
    setBusy(true);
    try {
      const id = await apply(b.parts as Parts, { ...settings.revisions }, 'before restore');
      if (id) {
        logActivity('settings_restored', by, `${b.partNames.map(partLabel).join(', ')} from backup ${b.id}; new backup ${id}`, b.id);
        notify('Backup restored. The public site shows it within a minute.');
      }
    } catch {
      notify('Could not restore. Nothing was changed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const doManual = async () => {
    setBusy(true);
    try {
      await keepBackup('manual', EXPORT_PARTS);
      notify('Backup saved.');
      loadBackups();
    } catch {
      notify('Could not save the backup.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const toggle = (list: string[], set: (v: string[]) => void, k: string, on: boolean) => set(on ? [...list, k] : list.filter((x) => x !== k));

  return (
    <div className="kd-nr__page">
      <PageHead
        title="Backup & move"
        sub="Download the site settings to keep a copy or to set up another site, bring settings in from a file, or go back to an earlier backup. Stories can be downloaded too. Users, daily widgets and the e-paper are not part of this."
      />

      <section className="kd-panel kd-form" aria-labelledby="bk-export">
        <h2 id="bk-export">Download settings</h2>
        <fieldset className="kd-fieldset">
          <legend>Parts to include</legend>
          {EXPORT_PARTS.map((k) => (
            <label key={k} className="kd-check">
              <input type="checkbox" checked={exportParts.includes(k)} onChange={(e) => toggle(exportParts, setExportParts, k, e.target.checked)} />
              <span>{partLabel(k)}</span>
            </label>
          ))}
        </fieldset>
        <p className="kd-help">The file holds no passwords or secret keys. Google IDs are included; they are public on the site anyway.</p>
        <div className="kd-nr__actions">
          <button type="button" className="kd-btn kd-btn--primary" onClick={doExport} disabled={!exportParts.length}>
            Download settings file
          </button>
        </div>
      </section>

      <section className="kd-panel kd-form" aria-labelledby="bk-stories">
        <h2 id="bk-stories">Download stories</h2>
        <p className="kd-help">
          Every story with all its fields. JSON is the complete copy to keep; CSV opens in Excel or Google Sheets (title, status, category, address, writer, dates, tags, views, SEO text). Photos stay on the server; the file has their addresses.
        </p>
        <label className="kd-check">
          <input type="checkbox" checked={withTrash} onChange={(e) => setWithTrash(e.target.checked)} />
          <span>Include stories in the trash</span>
        </label>
        <div className="kd-nr__actions">
          <button type="button" className="kd-btn kd-btn--primary" disabled={storyBusy} onClick={() => exportStories('json')}>
            {storyBusy ? 'Preparing…' : 'Download stories (JSON)'}
          </button>
          <button type="button" className="kd-btn kd-btn--secondary" disabled={storyBusy} onClick={() => exportStories('csv')}>
            Download as spreadsheet (CSV)
          </button>
        </div>
      </section>

      <section className="kd-panel kd-form" aria-labelledby="bk-import">
        <h2 id="bk-import">Import settings from a file</h2>
        <label className="kd-field">
          <span className="kd-field__label">Settings file (.json, up to 1 MB)</span>
          <input type="file" accept=".json,application/json" onChange={(e) => onFile(e.target.files?.[0])} disabled={busy} />
        </label>
        {report && !report.ok && (
          <p className="kd-field__err" role="alert">
            {fileLabel}: {report.fatal} Nothing was changed.
          </p>
        )}
        {report?.ok && (
          <div className="kd-import">
            <p>
              <b>{fileLabel}</b> from {report.site || 'an unknown site'}, saved {report.exportedAt ? fmtDate(report.exportedAt) : 'at an unknown time'}. Choose the parts to bring in; nothing is selected until you tick it.
            </p>
            {!report.checksumOk && (
              <p className="kd-conflict kd-panel" role="status">
                This file was changed after it was downloaded (or is damaged). Check the differences below carefully before importing.
              </p>
            )}
            {report.skipped.length > 0 && <p className="kd-help">Not imported (not site settings): {report.skipped.join(', ')}.</p>}
            {report.parts.map((p) => {
              const can = !p.errors.length && p.changes.length > 0;
              return (
                <fieldset key={p.part} className="kd-fieldset kd-import__part">
                  <legend>
                    <label className="kd-check">
                      <input type="checkbox" disabled={!can || busy} checked={chosen.includes(p.part)} onChange={(e) => toggle(chosen, setChosen, p.part, e.target.checked)} />
                      <span>
                        <b>{p.label}</b> — {p.errors.length ? 'cannot be imported' : p.changes.length ? `${p.changes.length} change${p.changes.length > 1 ? 's' : ''}` : 'same as now'}
                      </span>
                    </label>
                  </legend>
                  {p.errors.length > 0 && (
                    <ul className="kd-field__err">
                      {p.errors.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                  )}
                  {p.warnings.length > 0 && (
                    <ul className="kd-help">
                      {p.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  )}
                  {p.changes.length > 0 && (
                    <details>
                      <summary>Show the changes</summary>
                      <div className="kd-table-wrap">
                        <table className="kd-table">
                          <thead>
                            <tr>
                              <th scope="col">Setting</th>
                              <th scope="col">Now</th>
                              <th scope="col">From the file</th>
                            </tr>
                          </thead>
                          <tbody>
                            {p.changes.slice(0, 60).map((path) => (
                              <tr key={path}>
                                <td>
                                  <code>{path}</code>
                                </td>
                                <td>{short(valueAt(current, path))}</td>
                                <td>{short(valueAt({ [p.part]: p.value }, path))}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {p.changes.length > 60 && <p className="kd-help">… and {p.changes.length - 60} more.</p>}
                    </details>
                  )}
                </fieldset>
              );
            })}
            <div className="kd-nr__actions">
              <button type="button" className="kd-btn kd-btn--primary" onClick={doImport} disabled={busy || !chosen.length}>
                {busy ? 'Importing…' : `Import ${chosen.length || ''} selected part${chosen.length === 1 ? '' : 's'}`}
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="kd-panel" aria-labelledby="bk-list">
        <h2 id="bk-list">Backups</h2>
        <p className="kd-help">A backup is saved automatically before every import or restore. Backups cannot be changed or deleted.</p>
        <div className="kd-nr__actions">
          <button type="button" className="kd-btn kd-btn--secondary" onClick={doManual} disabled={busy}>
            Save a backup now
          </button>
        </div>
        {backupError && (
          <p className="kd-field__err" role="alert">
            {backupError}
          </p>
        )}
        {backups && backups.length === 0 && <p className="kd-help">No backups yet.</p>}
        {backups && backups.length > 0 && (
          <div className="kd-table-wrap">
            <table className="kd-table">
              <thead>
                <tr>
                  <th scope="col">Saved</th>
                  <th scope="col">Why</th>
                  <th scope="col">Parts</th>
                  <th scope="col">By</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {backups.map((b) => (
                  <tr key={b.id}>
                    <td>{fmtDate(new Date(b.at).toISOString())}</td>
                    <td>{b.reason}</td>
                    <td>{b.partNames.map(partLabel).join(', ')}</td>
                    <td>{b.byName}</td>
                    <td>
                      <div className="kd-table__actions">
                        <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={async () => download(fileName(`${site()}-backup`, new Date(b.at)), await buildFile(b.parts as Parts, site(), new Date(b.at)))}>
                          Download
                        </button>
                        <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={() => doRestore(b)} disabled={busy}>
                          Restore
                        </button>
                      </div>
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
