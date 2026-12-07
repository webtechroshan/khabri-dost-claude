# Admin settings: public data flow

Verified in code on 7 December 2026.

```
settings/portal_config (Firestore, public read)
   │  REST, no credentials, same rules as any reader
   ├─► server/content.ts getPublicSettings()  ── server-side uses ──►  <head> tags, status codes, robots.txt,
   │                                                                   sitemap.xml, news-sitemap.xml, rss.xml,
   │                                                                   ads.txt, listing page size
   └─► server/publicData.ts getSettings()  ──►  GET /api/public/feed { articles, settings, live }
                                                     │  (index.html preloads it)
                                                     ▼
                                        src/hooks/useNewsPortalData.ts (readers: feed copy;
                                        staff: live Firestore listener)
                                                     ▼
                                        App.tsx: themeOf(settings) → contexts (AdOptions, BreakingOptions),
                                        themeRootAttrs() → data-* attributes and CSS variables on <html>,
                                        props to header, footer, home, listing, article, sidebar, popup, notices
```

## Missing or bad values

- `themeOf()` (`src/utils/themeOptions.ts`) gives every theme option its default when the option is missing. It clamps numbers to their range and refuses choices that are not on the list. The server uses the same function, so a bad stored value cannot crash a page or send a broken head tag.
- `cleanPortalSettings()` removes known fake sample content: a stock-photo popup, placeholder ads.
- When the feed fails, readers keep the last copy saved in their browser (`kd_portal_settings`). If there is none, the defaults in `src/data/portalDefaults.ts` apply. Those defaults contain no sample people, numbers or ad IDs.

## Server-side uses

| Setting | Where | Effect |
|---|---|---|
| `themeOptions.maintOn` | `resolvePage` | 503 status with noindex and `Retry-After` |
| `themeOptions.seoHide` | `applySeo`, `buildRobots` | noindex meta tag and `X-Robots-Tag` header; no sitemap lines in robots.txt |
| `themeOptions.writerPages` | `resolvePage`, `/sitemap.xml` | `/team` and `/author/*` return 404; no team page in the sitemap; no author links in structured data |
| `themeOptions.sitemapCats`, `rssCount`, `seoNewsName` | sitemap, RSS, news sitemap | as named |
| `themeOptions.seoHomeTitle`, `seoHomeDesc`, `seoSep`, `seoShareImg`, `seoX`, `seoFbApp` | `applySeo` (src/utils/head.ts) | head tags |
| `headerFooter.categoryDescriptions` | `resolvePage` | meta description of category pages |
| `googleServices.searchConsoleVerification`, `bingVerification` | `resolvePage` | verification meta tags |
| `googleServices.adsenseClientId`, `adsTxtExtra` | `/ads.txt` | ads.txt lines |
| `themeOptions.pageSize` | `server/listing.ts` | stories per listing page |

`/robots.txt`, `/sitemap.xml`, `/rss.xml` and `/ads.txt` were checked in unit tests (`tests/unit/routes-seo.test.ts`, `tests/unit/category-style.test.ts`) and in the browser matrix.
