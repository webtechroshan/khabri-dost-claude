# Admin settings: database map

All site settings live in the Firestore document **`settings/portal_config`**. It has public read access (readers and the server read it) and is written only from the newsroom, under `firestore.rules`.

| Part | Written by | Contents | Size limits | Export |
|---|---|---|---|---|
| `headerFooter` | Settings: General, Menus & categories, Contact & legal, Social links, Policy pages | Names, logos, brand colour, category order, labels, descriptions, colours and banners, contact details, social links, the 10 policy texts | Policy texts have no length limit; category descriptions up to 300 characters | Yes |
| `themeOptions` | Settings: theme pages (118 fields in `THEME_FIELDS`) plus homepage blocks (order, on/off, heading) | Switches, numbers, choices and short texts | Each text has a maximum in `THEME_FIELDS`; `themeOf()` clamps values when read | Yes |
| `articleMetaSettings` | Settings › Article page | Byline, date line, reader tools, share buttons | Byline label up to 24 characters | Yes |
| `trendingConfig` | Settings › Homepage | Trending section on/off, style, count, heading | — | Yes |
| `trendingTopics` | Settings › Menus & categories | Up to 12 tags, 40 characters each | — | Yes |
| `popupConfig` | Settings › Homepage | Homepage popup | — | Yes |
| `sidebarAdsConfig` | Advertisements › Ad slots | 8 slots × 8 fields | Links checked by `linkOk` | Yes |
| `googleServices` | Google › Services | GA4, GTM, verification codes, AdSense ID, extra ads.txt lines | ads.txt extra lines up to 5,000 characters | Yes (public IDs, not secrets) |
| `sidebarWidgets` | Appearance › Daily widgets | Today's poll, gold and silver rates, rashifal | — | No: daily content |
| `epaperSettings` | Media › E-paper | Edition list. PDFs are stored as files; only their addresses are kept here. | — | No: content |
| `revisions` | Every save | Revision number per part (see `ADMIN_SETTINGS_SAVE_FLOW.md`) | — | No |
| Legacy keys | Older versions | `displayOptions`, `typography`, `sharePlatforms`, `adSettings`, `mobileStickyBar` and others | — | No. Kept as they are; no screen writes them |
| `apiConfig` | Nothing now | Older versions stored non-secret AI options here | — | Never |

## Settings backups

Collection **`settings_backups/{id}`** (admins only, never changed or deleted). Fields: `reason` (`before import`,
`before restore`, `manual`), `parts` (copies of the chosen parts), `partNames`, `revisions`, `byUid`, `byName`, `at`
(server time). Written by Settings › Backup & move; see `ADMIN_SETTINGS_EXPORT_IMPORT_SPEC.md`.

## Document size

- Firestore allows up to 1 MiB per document. The rules also refuse more than 400 top-level keys.
- The live size was not measured, because reading production is not allowed. To measure it, an owner can export the settings once that feature exists (the export file has the same content minus widgets and e-paper), or check the document in the Firebase console.
- The only parts without a length limit are the 10 policy texts. Ten texts of 20,000 characters each, in Devanagari (3 bytes per character), add up to about 600 KB.
  - **Recommendation:** limit each policy to 20,000 characters in the editor.

## Splitting the document

**Recommendation:** keep the single document.

- Every reader request already receives the whole document in the feed, cached by the server.
- Saves now touch only their own part, and revision numbers prevent lost saves.
- Splitting would change every reader and writer and need a migration.
- Reconsider splitting only if the measured size passes about 500 KB, or if a part must become private. Firestore cannot hide individual fields of a readable document, so a private part would need its own document.
