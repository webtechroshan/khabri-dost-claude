import React from 'react';
import { Field } from './context';
import { HOME_BLOCKS, THEME_FIELDS, themeOf, type ThemeField, type ThemeTab } from '../../utils/themeOptions';

type Raw = Record<string, unknown>;

/** Switches that take the site away from readers or search engines ask once before turning on. */
const TURN_ON_WARNING: Record<string, string> = {
  seoHide:
    'Hide the whole site from Google?\n\nEvery page will say "noindex". Pages already in Google drop out of search over the next days, and traffic from Google stops. Only do this for a new or test domain.\n\nThe change takes effect when you press Save settings.',
  maintOn:
    'Turn on maintenance mode?\n\nReaders will see only the "back soon" page until you turn it off. Signed-in staff still see the site.\n\nThe change takes effect when you press Save settings.',
};

/** Every theme option of one Settings tab, grouped into panels by sub-section. The list lives in src/utils/themeOptions.ts. */

export const ThemeFields: React.FC<{ tab: ThemeTab; value: Raw; onChange: (patch: Raw) => void }> = ({ tab, value, onChange }) => {
  const th = themeOf({ themeOptions: value });
  const fields = THEME_FIELDS.filter((f) => f.tab === tab);
  const groups = [...new Set(fields.map((f) => f.group))];
  return (
    <>
      {groups.map((g) => {
        const gid = `th-${tab}-${g.replace(/\W+/g, '-').toLowerCase()}`;
        const list = fields.filter((f) => f.group === g);
        const checks = list.filter((f) => f.type === 'bool');
        const inputs = list.filter((f) => f.type !== 'bool');
        const changed = list.filter((f) => th[f.key] !== f.def);
        const reset = () =>
          window.confirm(`Put the ${changed.length} changed option${changed.length === 1 ? '' : 's'} in “${g}” back to the defaults?

The change takes effect when you press Save settings.`) &&
          onChange(Object.fromEntries(changed.map((f) => [f.key, f.def])));
        return (
          <section key={g} className="kd-panel kd-form kd-form--2" aria-labelledby={gid}>
            <div className="kd-span kd-panel__head">
              <h2 id={gid}>{g}</h2>
              {changed.length > 0 && (
                <button type="button" className="kd-btn kd-btn--ghost kd-btn--sm" onClick={reset} aria-label={`Reset ${g} to defaults`}>
                  Reset to defaults
                </button>
              )}
            </div>
            {inputs.map((f) => (
              <Input key={f.key} f={f} value={th[f.key] as string | number} onChange={(v) => onChange({ [f.key]: v })} />
            ))}
            {checks.length > 0 && (
              <fieldset className="kd-span kd-fieldset">
                <legend className="sr-only">{g}</legend>
                {checks.map((f) => (
                  <label key={f.key} className="kd-check">
                    <input type="checkbox" id={`th-${f.key}`} checked={!!th[f.key]} onChange={(e) => (!e.target.checked || !TURN_ON_WARNING[f.key] || window.confirm(TURN_ON_WARNING[f.key])) && onChange({ [f.key]: e.target.checked })} />
                    <span>
                      {f.label}
                      {f.help && <small className="kd-help"> {f.help}</small>}
                    </span>
                  </label>
                ))}
              </fieldset>
            )}
          </section>
        );
      })}
    </>
  );
};

const Input: React.FC<{ f: ThemeField; value: string | number; onChange: (v: string | number) => void }> = ({ f, value, onChange }) => {
  const id = `th-${f.key}`;
  if (f.type === 'select')
    return (
      <Field label={f.label} id={id} help={f.help}>
        <select id={id} className="kd-select" value={String(value)} onChange={(e) => onChange(e.target.value)}>
          {f.options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
    );
  if (f.type === 'num')
    return (
      <Field label={f.label} id={id} help={f.help}>
        <input id={id} className="kd-input" type="number" min={f.min} max={f.max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </Field>
    );
  if (f.type === 'text')
    return (
      <Field label={f.label} id={id} help={f.help}>
        <input id={id} className="kd-input kd-input--hi" value={value === f.def ? '' : String(value)} placeholder={f.def} maxLength={f.max} onChange={(e) => onChange(e.target.value)} />
      </Field>
    );
  return null;
};

/** Homepage sections: on/off for each, headings, and the order of the ones below the stories feed. */
export const HomeBlocksEditor: React.FC<{ value: Raw; onChange: (patch: Raw) => void }> = ({ value, onChange }) => {
  const th = themeOf({ themeOptions: value });
  const movable = th.homeOrder.filter((id) => !['states', 'feed'].includes(id));
  const move = (id: string, dir: -1 | 1) => {
    const i = movable.indexOf(id);
    const j = i + dir;
    if (j < 0 || j >= movable.length) return;
    const next = [...movable];
    [next[i], next[j]] = [next[j], next[i]];
    onChange({ homeOrder: ['states', 'feed', ...next] });
  };
  const rows = [...HOME_BLOCKS.filter((b) => ['states', 'feed'].includes(b.id)), ...movable.map((id) => HOME_BLOCKS.find((b) => b.id === id)!)];
  return (
    <section className="kd-panel" aria-labelledby="th-home-blocks">
      <h2 id="th-home-blocks">Homepage sections</h2>
      <p className="kd-help">The states bar and the stories feed sit beside the sidebar. The sections after them can be moved up or down.</p>
      <div className="kd-table-wrap">
        <table className="kd-table" id="home-blocks">
          <thead>
            <tr>
              <th scope="col">Section</th>
              <th scope="col">Show</th>
              <th scope="col">Heading</th>
              <th scope="col">Order</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => {
              const fixed = ['states', 'feed'].includes(b.id);
              const i = movable.indexOf(b.id);
              return (
                <tr key={b.id}>
                  <th scope="row">{b.label}</th>
                  <td>
                    <input type="checkbox" id={`hb-${b.id}`} aria-label={`Show ${b.label}`} checked={th.homeOn[b.id]} onChange={(e) => onChange({ homeOn: { ...th.homeOn, [b.id]: e.target.checked } })} />
                  </td>
                  <td>
                    {b.title ? (
                      <input
                        className="kd-input kd-input--hi"
                        id={`hb-${b.id}-title`}
                        aria-label={`${b.label} heading`}
                        value={th.homeTitle[b.id] === b.title ? '' : th.homeTitle[b.id]}
                        placeholder={b.title}
                        maxLength={60}
                        onChange={(e) => onChange({ homeTitle: { ...th.homeTitle, [b.id]: e.target.value } })}
                      />
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {fixed ? (
                      'Fixed'
                    ) : (
                      <span style={{ display: 'inline-flex', gap: 4 }}>
                        <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" onClick={() => move(b.id, -1)} disabled={i === 0} aria-label={`Move ${b.label} up`}>
                          ↑
                        </button>
                        <button type="button" className="kd-btn kd-btn--secondary kd-btn--sm" onClick={() => move(b.id, 1)} disabled={i === movable.length - 1} aria-label={`Move ${b.label} down`}>
                          ↓
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
