import React, { useEffect, useRef, useState } from 'react';
import { sanitizeArticleHtml } from '../../utils/sanitizeHtml';
import { uploadImage } from '../../utils/imageUpload';

/** Old articles were saved as simple Markdown; turn them into HTML once when they are opened. */
export function legacyToHtml(text: string): string {
  if (!text.trim() || /<\/?(p|h[1-6]|ul|ol|li|blockquote|figure|img|br|strong|em|a)\b/i.test(text)) return text;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  return text
    .split(/\n\s*\n/)
    .map((block) => {
      const b = block.trim();
      const h = /^(#{2,3})\s+(.*)$/.exec(b);
      if (h) return `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
      if (/^>\s?/.test(b)) return `<blockquote><p>${inline(b.replace(/^>\s?/gm, ''))}</p></blockquote>`;
      if (/^[-*]\s+/.test(b)) return `<ul>${b.split('\n').map((l) => `<li>${inline(l.replace(/^[-*]\s+/, ''))}</li>`).join('')}</ul>`;
      return `<p>${inline(b).replace(/\n/g, '<br>')}</p>`;
    })
    .join('');
}

type Cmd = { label: string; title: string; run: () => void };

/**
 * Article body: a plain rich-text box with the few tools a news story needs (headings, bold, lists, quote,
 * link, photo) and an HTML view. Output is always sanitised; pasted text arrives without outside styling.
 */
export const BodyEditor: React.FC<{ value: string; onChange: (html: string) => void; labelledBy: string; notify: (m: string, tone?: 'ok' | 'error') => void }> = ({
  value,
  onChange,
  labelledBy,
  notify,
}) => {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<string | null>(null);
  const [html, setHtml] = useState(false);
  const [busy, setBusy] = useState(false);

  // Load content from outside (opening an article) without fighting the caret while typing.
  useEffect(() => {
    if (html || !box.current || value === last.current) return;
    const clean = sanitizeArticleHtml(legacyToHtml(value || ''));
    // Start with a paragraph so the first line typed is a <p>, not loose text.
    box.current.innerHTML = clean.trim() ? clean : '<p><br></p>';
    last.current = value;
  }, [value, html]);

  const emit = () => {
    if (!box.current) return;
    // Loose text at the top level (after "select all, delete") goes back into a paragraph.
    if (box.current.firstChild?.nodeType === Node.TEXT_NODE && box.current.textContent?.trim()) document.execCommand('formatBlock', false, 'p');
    const clean = sanitizeArticleHtml(box.current.innerHTML);
    last.current = clean;
    onChange(clean);
  };
  const exec = (command: string, arg?: string) => {
    box.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  const addLink = () => {
    const url = window.prompt('Link address (https://…)');
    if (!url) return;
    if (!/^https?:\/\//i.test(url.trim())) return notify('Use a full address starting with https://', 'error');
    exec('createLink', url.trim());
  };

  const addPhoto = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const up = await uploadImage(file);
      exec('insertHTML', `<figure><img src="${up.url}" srcset="${up.srcset}" sizes="(min-width: 1024px) 760px, 100vw" alt="" width="${up.width}" height="${up.height}"><figcaption>कैप्शन लिखें</figcaption></figure><p><br></p>`);
      notify('Photo added. Write its caption; add alt text in the HTML view if needed.');
    } catch (e: any) {
      notify(e?.message || 'Upload failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const tools: Cmd[] = [
    { label: 'P', title: 'Paragraph', run: () => exec('formatBlock', 'p') },
    { label: 'H2', title: 'Subheading', run: () => exec('formatBlock', 'h2') },
    { label: 'H3', title: 'Small subheading', run: () => exec('formatBlock', 'h3') },
    { label: 'B', title: 'Bold', run: () => exec('bold') },
    { label: 'I', title: 'Italic', run: () => exec('italic') },
    { label: '• List', title: 'Bulleted list', run: () => exec('insertUnorderedList') },
    { label: '1. List', title: 'Numbered list', run: () => exec('insertOrderedList') },
    { label: '“ Quote', title: 'Quote', run: () => exec('formatBlock', 'blockquote') },
    { label: 'Link', title: 'Add a link', run: addLink },
    { label: 'Unlink', title: 'Remove the link', run: () => exec('unlink') },
  ];

  return (
    <div className="kd-body-editor">
      <div className="kd-body-editor__bar" role="toolbar" aria-label="Formatting">
        {!html &&
          tools.map((t) => (
            <button key={t.label} type="button" className="kd-btn kd-btn--ghost kd-btn--sm" title={t.title} aria-label={t.title} onMouseDown={(e) => e.preventDefault()} onClick={t.run}>
              {t.label}
            </button>
          ))}
        {!html && (
          <label className="kd-btn kd-btn--ghost kd-btn--sm" title="Insert a photo" aria-disabled={busy}>
            {busy ? 'Uploading…' : 'Photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => (addPhoto(e.target.files?.[0]), (e.target.value = ''))} />
          </label>
        )}
        <button
          type="button"
          className="kd-btn kd-btn--secondary kd-btn--sm kd-body-editor__mode"
          aria-pressed={html}
          onClick={() => {
            if (html) last.current = null; // reload the visual box from the edited HTML
            setHtml((v) => !v);
          }}
        >
          {html ? 'Visual' : 'HTML'}
        </button>
      </div>
      {html ? (
        <textarea
          className="kd-textarea kd-body-editor__html"
          aria-labelledby={labelledBy}
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onChange(sanitizeArticleHtml(e.target.value))}
        />
      ) : (
        <div
          ref={box}
          className="kd-body-editor__box kd-prose"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-labelledby={labelledBy}
          lang="hi"
          onFocus={() => document.execCommand('defaultParagraphSeparator', false, 'p')}
          onInput={emit}
          onBlur={emit}
          onPaste={(e) => {
            // Plain text only: no colours, fonts or scripts from other sites or Word.
            e.preventDefault();
            document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
            emit();
          }}
        />
      )}
    </div>
  );
};
