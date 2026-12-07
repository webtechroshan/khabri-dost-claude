# Admin settings: security audit

| Check | Result | Evidence |
|---|---|---|
| A reader cannot write settings | Verified | rules test “settings are public-read, admin-write” |
| An editor cannot write settings other than e-paper | Verified | rules test “editors may change only the e-paper part” |
| Reporters cannot write settings | Verified | same test |
| Role changes and suspensions apply at once | Verified in code | the rules read `staff/{email}` on every write; the newsroom listens live |
| No secrets in the public document | Verified | `patchKeys()` drops `apiConfig`; the rules refuse `geminiApiKey` and `openaiApiKey`; AI keys are server environment variables (`server/ai.ts`) |
| No secrets in the public feed | Verified | the feed returns the settings document, which holds no secrets |
| Unsafe links rejected (`javascript:`, `data:`, `//host`, spaces) | Verified | `linkOk()` and its unit test; used by Settings, Ads and the popup |
| Google identifier fields cannot carry script | Verified | strict formats in `GoogleScreen` (`G-…`, `GTM-…`, `ca-pub-…`); verification codes go through `verifyToken()`; ads.txt is served as plain text; `buildAdsTxt()` keeps only printable ASCII lines of up to 200 characters |
| Stored HTML | Verified | policy texts render as plain paragraphs; article HTML always passes `sanitizeArticleHtml()` |
| Ad code | Verified | AdSense units render through `AdCode` / `AdPlacement`; direct ads are an image plus a link |
| Activity log cannot be edited | Verified | rules: `update, delete: if false` |
| Server-side Firestore access bypassing rules | Verified | the only admin credential is the scheduler's service account (`server/scheduler.ts`), which publishes scheduled articles only; settings are read over the public REST API |
| Hide-from-Google really hides | Fixed in this branch | noindex meta tag and `X-Robots-Tag` header on every page; robots.txt no longer blocks crawling, so the tag can be seen |

## Not changed (recommendations)

- **Value checks in the rules** (type and range per field). Today the browser checks values and `themeOf()` clamps them when read, so a bad stored value cannot break a page. Adding checks to the rules means listing every field there.
- **Content-Security-Policy** already limits scripts to the site and Google. Changing it was not needed for this work.
