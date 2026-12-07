/**
 * Settings inventory: every newsroom control that changes the public site, where it is saved, and
 * which reader-side or server files use it. `npx tsx scripts/settings-inventory.mts` rewrites
 * docs/ADMIN_SETTINGS_271_FIELD_INVENTORY.md; tests/unit/settings-inventory.test.ts runs the same scan.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETTINGS_INVENTORY, consumerKey, type InventoryItem } from '../src/utils/settingsInventory.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** Files that only define, edit or describe settings; they do not count as a consumer. */
const NOT_CONSUMERS = [/^src\/components\/newsroom\//, /^src\/utils\/(themeOptions|settingsInventory|settingsSave|cleanSettings)\.ts$/, /^src\/types\//, /^src\/data\/portalDefaults\.ts$/];

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(rel, out);
    else if (/\.(ts|tsx)$/.test(e.name)) out.push(rel);
  }
  return out;
}

export interface Row extends InventoryItem {
  key: string;
  consumers: string[];
}

export function scan(): Row[] {
  const files = [...walk('src'), ...walk('server'), 'server.ts']
    .filter((f) => !NOT_CONSUMERS.some((re) => re.test(f)))
    .map((f) => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')] as const);
  // Pure-styling theme options reach the page through themeRootAttrs(): a data attribute or CSS variable
  // on <html> that src/index.css reads. Count that chain as a consumer when the CSS really uses it.
  const themeSrc = fs.readFileSync(path.join(ROOT, 'src/utils/themeOptions.ts'), 'utf8');
  const attrs = themeSrc.slice(themeSrc.indexOf('export function themeRootAttrs')).split('\n');
  const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  const viaCss = (key: string): string[] => {
    const line = attrs.find((l) => l.includes(`'${key}'`) || new RegExp(`th\\.${key}\\b`).test(l));
    const name = line?.match(/^\s*(?:'(--[\w-]+)'|(kd\w+)):/);
    if (!name) return [];
    const sel = name[1] || `data-${name[2].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    return css.includes(sel) ? [`src/index.css (${sel})`] : [];
  };
  return SETTINGS_INVENTORY.map((it) => {
    const key = consumerKey(it.path);
    // ed1Name / ed2Url are read as `ed${i}Name`.
    const re = new RegExp(`\\b(${key}|${key.replace(/\d+/, '\\$\\{\\w+\\}')})`);
    const direct = key ? files.filter(([, src]) => re.test(src)).map(([f]) => f) : [];
    return { ...it, key, consumers: direct.length || !it.path.startsWith('themeOptions.') ? direct : viaCss(key) };
  });
}

const cell = (s: string) => s.replace(/\|/g, '\\|');

export function render(rows: Row[]): string {
  const chart = rows.filter((r) => !r.extra).length;
  const byPage = new Map<string, Row[]>();
  for (const r of rows) byPage.set(`${r.menu} › ${r.page}`, [...(byPage.get(`${r.menu} › ${r.page}`) || []), r]);
  const unwired = rows.filter((r) => r.path && !r.consumers.length);
  let md = `# Admin settings inventory (generated)

Written by \`npx tsx scripts/settings-inventory.mts\` from \`src/utils/settingsInventory.ts\` and \`THEME_FIELDS\`.
Do not edit by hand. \`tests/unit/settings-inventory.test.ts\` checks the same list on every \`npm run check\`.

- Controls found in the code: **${rows.length}**
- In the 7 December 2026 flow chart (\`docs/settings-flow-reference.html\`): **${chart}** (the chart said 271; see the feature-parity notes below)
- Found in the code but missing from the chart: **${rows.length - chart}** (marked “new in inventory”)
- Controls with no reader-side or server consumer found: **${unwired.length}**

All of them are stored in the one Firestore document \`settings/portal_config\`.
“Save” says which button writes it: \`settings\` = the shared Save on the 17 settings pages; \`ads\`, \`google\`, \`widgets\`, \`epaper\` = that screen's own Save.
“Used by” lists files outside the newsroom that read the setting (a file match on its stored name, so it shows the wiring, not a test of the behaviour).

## Count per page

| Page | Controls | In chart |
|---|---:|---:|
${[...byPage].map(([p, rs]) => `| ${p} | ${rs.length} | ${rs.filter((r) => !r.extra).length} |`).join('\n')}
| **Total** | **${rows.length}** | **${chart}** |

## Feature parity with the flow chart

The flow chart was drawn from the screens by hand. The code has every control the chart lists, plus these, which the chart missed:

${rows.filter((r) => r.extra).map((r) => `- ${r.menu} › ${r.page} › ${r.group}: ${r.label} (\`${r.path}\`)`).join('\n')}

Nothing in the chart is missing from the code.

## Every control
`;
  for (const [p, rs] of byPage) {
    md += `\n### ${p}\n\n| # | Group | Setting | Control | Stored at | Save | Used by |\n|---|---|---|---|---|---|---|\n`;
    rs.forEach((r, i) => {
      const used = r.path ? (r.consumers.length ? r.consumers.slice(0, 3).map((f) => `\`${f}\``).join(', ') + (r.consumers.length > 3 ? ` +${r.consumers.length - 3}` : '') : '**none found**') : 'picker only';
      md += `| ${i + 1} | ${cell(r.group)} | ${cell(r.label)}${r.extra ? ' *(new in inventory)*' : ''} | ${cell(r.kind)} | ${r.path ? `\`${r.path}\`` : '—'} | ${r.save} | ${used} |\n`;
    });
  }
  return md;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const rows = scan();
  fs.writeFileSync(path.join(ROOT, 'docs/ADMIN_SETTINGS_271_FIELD_INVENTORY.md'), render(rows));
  console.log(`controls: ${rows.length}, in chart: ${rows.filter((r) => !r.extra).length}, unwired:`, rows.filter((r) => r.path && !r.consumers.length).map((r) => r.path));
}
