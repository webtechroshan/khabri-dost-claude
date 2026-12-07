import React, { useState } from 'react';
import { useNewsroom, Field, Denied } from './context';
import { authFetch } from '../../utils/authFetch';
import type { EPaperEditionRecord } from '../../types/epaper';

const today = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);

/** E-paper editions: upload the newsroom's own PDF, publish or hide it, allow downloads. */
export const EPaperManager: React.FC = () => {
  const { settings, saveSettings, me, notify } = useNewsroom();
  const ep = settings.epaperSettings || {};
  const editions = [...(ep.editionsList || [])].sort((a, b) => b.date.localeCompare(a.date));
  const [form, setForm] = useState({ date: today(), name: '', code: 'national' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  if (!me.isEditor) return <Denied what="changing the e-paper" />;

  const store = async (list: EPaperEditionRecord[], patch: Record<string, unknown> = {}, ok = 'E-paper saved.') => {
    setBusy(true);
    try {
      // The list was built from the settings on screen now, so check against those revisions.
      await saveSettings({ epaperSettings: { ...ep, ...patch, editionsList: list } }, settings.revisions || {});
      notify(ok);
      return true;
    } catch (e: any) {
      notify(e?.name === 'SettingsConflict' ? 'Someone else changed the e-paper a moment ago. The list is now up to date; please try again.' : 'Could not save the e-paper settings.', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const upload = async () => {
    if (!file) return notify('Choose the PDF first.', 'error');
    if (!form.name.trim()) return notify('Name the edition (for example: राष्ट्रीय संस्करण).', 'error');
    if (file.size > 40 * 1024 * 1024) return notify('The PDF is larger than 40 MB.', 'error');
    setBusy(true);
    try {
      const params = new URLSearchParams({ fileName: file.name, editionDate: form.date, editionCode: form.code });
      const res = await authFetch(`/api/epaper/upload-pdf?${params}`, { method: 'POST', headers: { 'Content-Type': 'application/pdf' }, body: file });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `Upload failed (${res.status}).`);
      const record: EPaperEditionRecord = {
        id: `edition_${form.date}_${form.code}_${Date.now().toString(36)}`,
        date: form.date,
        editionName: form.name.trim(),
        editionCode: form.code,
        pdfUrl: json.url,
        pdfFileName: json.fileName,
        pdfFileSize: json.fileSize,
        pageCount: 0,
        status: 'draft',
        createdAt: new Date().toISOString(),
      };
      setBusy(false);
      if (await store([record, ...editions], {}, 'PDF uploaded as a draft. Check it, then publish.')) setFile(null);
    } catch (e: any) {
      setBusy(false);
      notify(e?.message || 'Upload failed.', 'error');
    }
  };

  const setStatus = (ed: EPaperEditionRecord, status: EPaperEditionRecord['status']) =>
    store(editions.map((e) => (e.id === ed.id ? { ...e, status, updatedAt: new Date().toISOString() } : e)), {}, status === 'published' ? 'Edition published.' : 'Edition hidden.');

  return (
    <div className="kd-form">
      <section className="kd-panel kd-form kd-form--2" aria-labelledby="ep-up">
        <h2 id="ep-up" className="kd-panel__title kd-span">
          Upload an edition
        </h2>
        <Field label="Date" id="ep-date">
          <input id="ep-date" className="kd-input" type="date" max={today()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </Field>
        <Field label="Edition name" id="ep-name" help="For example: राष्ट्रीय संस्करण">
          <input id="ep-name" className="kd-input kd-input--hi" lang="hi" maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Edition code" id="ep-code" help="Short id in the file name: national, up, bihar…">
          <input id="ep-code" className="kd-input" maxLength={40} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'national' })} />
        </Field>
        <Field label="PDF (up to 40 MB)" id="ep-file">
          <input id="ep-file" className="kd-input" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </Field>
        <div className="kd-span">
          <button type="button" className="kd-btn kd-btn--primary" disabled={busy} onClick={upload}>
            {busy ? 'Working…' : 'Upload PDF'}
          </button>
          <span className="kd-help" style={{ marginLeft: 10 }}>
            Only the newsroom's own newspaper. New uploads start as drafts.
          </span>
        </div>
      </section>

      <section className="kd-panel" aria-labelledby="ep-list">
        <div className="kd-toolbar" style={{ justifyContent: 'space-between' }}>
          <h2 id="ep-list" className="kd-panel__title">
            Editions ({editions.length})
          </h2>
          <label className="kd-check">
            <input type="checkbox" checked={ep.allowDownload !== false} disabled={busy} onChange={(e) => store(editions, { allowDownload: e.target.checked }, 'Download setting saved.')} /> Readers may download PDFs
          </label>
        </div>
        {editions.length === 0 ? (
          <p className="kd-help">No editions yet.</p>
        ) : (
          <div className="kd-table-wrap">
            <table className="kd-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Edition</th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {editions.map((ed) => {
                  const broken = !/^\/(?!\/)|^https?:\/\//.test(ed.pdfUrl || '');
                  return (
                    <tr key={ed.id}>
                      <td>{ed.date}</td>
                      <td lang="hi">
                        {ed.editionName}
                        <span className="kd-table__sub">{broken ? 'PDF link is broken: upload again' : ed.pdfFileSize || ''}</span>
                      </td>
                      <td>{ed.status === 'published' ? 'Published' : ed.status === 'archived' ? 'Archived' : 'Draft'}</td>
                      <td>
                        <div className="kd-table__actions">
                          {!broken && (
                            <a className="kd-btn kd-btn--ghost kd-btn--sm" href={ed.pdfUrl} target="_blank" rel="noopener">
                              Open PDF
                            </a>
                          )}
                          {ed.status === 'published' ? (
                            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy} onClick={() => setStatus(ed, 'draft')}>
                              Hide
                            </button>
                          ) : (
                            <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" disabled={busy || broken} onClick={() => setStatus(ed, 'published')}>
                              Publish
                            </button>
                          )}
                          <button
                            type="button"
                            className="kd-btn kd-btn--danger kd-btn--sm"
                            disabled={busy}
                            onClick={() => window.confirm(`Remove the ${ed.date} edition from the site?`) && store(editions.filter((e) => e.id !== ed.id), {}, 'Edition removed.')}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
