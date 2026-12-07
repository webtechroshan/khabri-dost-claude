# Admin settings: cache strategy

## Caches between a save and a reader

| Cache | Where | How long | Cleared by a save? |
|---|---|---|---|
| Server: settings for the feed (`settingsCache`, `docCache`) | `server/publicData.ts` | 60 s | Yes. `/api/content/changed` → `clearContentCache()` → `clearPublicData()` |
| Server: settings for head tags, robots, sitemap, RSS, ads.txt (`slowCache`) | `server/content.ts` | 10 min | Yes, same call |
| Browser: `/api/public/feed` response | HTTP `Cache-Control: public, max-age=30` | 30 s | No (this is the reader's own browser) |
| Browser: open reader page | `PUBLIC_REFRESH_MS` | re-reads the feed every 5 min | No |
| Browser: `kd_portal_settings` in localStorage | reader's browser | until the next feed arrives | Replaced by every feed |
| Page HTML | `Cache-Control: no-cache` | revalidated on every visit | — |
| `/ads.txt` | `max-age=3600` | 1 h | No (crawlers read it rarely; this is normal) |
| Sitemaps, RSS | `max-age` 600–1800 s | as set | No (crawlers) |

## Result

- A new page view sees a saved setting within about 30 seconds: the server cache is cleared at once, and only the browser's 30 s feed cache remains.
- A page that was already open picks it up within 5 minutes, or at once on reload.
- Staff see their own saves at once, because the newsroom listens to Firestore live.
- The admin messages now say “within a minute” instead of “right away”.

## Limits and recommendations

- **Several server instances.** Each instance clears only its own cache. The site runs one instance today. If it is ever scaled out, add a settings version number to the feed, or share the cache, for example in Redis. **Recommendation, not built.**
- **CDN.** No CDN sits in front of the site today. If one is added, HTML must keep `no-cache` and `/api/public/feed` should stay at a short `max-age`.
