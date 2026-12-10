// Writes the site's owner accounts (the OWNER_EMAILS deploy setting) into the rules text.
// firestore.rules in git has `function ownerEmails() { return []; }`; Firestore rules cannot read environment
// variables, so the deploy step fills the list in a temporary copy. Same parsing as src/utils/roles.ts.

const LINE = /function ownerEmails\(\) \{ return \[[^\]\n]*\]; \}/;

/** Comma- or space-separated addresses, lower-cased; anything that is not an address is dropped. */
export function parseOwnerEmails(raw) {
  return String(raw || '')
    .split(/[\s,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => /^[^@\s'"\\]+@[^@\s'"\\]+\.[a-z0-9-]+$/.test(e));
}

/** The rules text with `emails` as the owner list. Throws when the rules file has no owner line. */
export function rulesWithOwners(rules, emails) {
  if (!LINE.test(rules)) throw new Error('firestore.rules has no `function ownerEmails() { return [...]; }` line');
  const list = emails.map((e) => `'${e}'`).join(', ');
  return rules.replace(LINE, `function ownerEmails() { return [${list}]; }`);
}
