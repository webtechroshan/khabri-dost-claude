import { subLabel, taxonomy } from './subcategories';
import { articlePath } from './articleSeo';
/**
 * Page <head> data for every route. Shared by the server (first page load, crawlers) and the
 * browser (in-app navigation), so both always agree. No Node or browser APIs here.
 */
import { buildPath, isNoIndex, type Route } from './routes';

/** The fields of a published article that head tags need. */
export interface HeadArticle {
  id: string;
  title: string;
  summary: string;
  category: string;
  imageUrl: string;
  imageAltText: string;
  authorName: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
  videoUrl?: string;
  urlSlug?: string;
  ogImage?: string;
  noIndex?: boolean;
}

/** The site's public name. It comes from Settings → Header & footer, never from code (white-label). */
export interface SiteBrand {
  /** Hindi name: titles, share cards, feeds. */
  name: string;
  /** English or Latin-script name (schema.org alternateName); may be empty. */
  nameEn: string;
}

/** A new install before the owner names the site: plain words, no brand. */
export const FALLBACK_BRAND: SiteBrand = { name: 'हिंदी समाचार', nameEn: '' };

/** The brand from stored settings (`headerFooter`), with the fallback for an empty install. */
export function brandFrom(hf?: { siteTitleHindi?: unknown; siteTitle?: unknown; siteTitleEnglish?: unknown } | null): SiteBrand {
  const t = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const name = t(hf?.siteTitleHindi) || t(hf?.siteTitle);
  const nameEn = t(hf?.siteTitleEnglish);
  return { name: name || nameEn || FALLBACK_BRAND.name, nameEn };
}

let currentBrand: SiteBrand = FALLBACK_BRAND;
/** Set from settings before head tags are built (server: each request; browser: when settings load), like setTaxonomy. */
export const setBrand = (b: SiteBrand) => {
  currentBrand = b;
};
export const brand = () => currentBrand;
/** Default texts say `{site}` where the site's name goes. */
export const withSiteName = (text: string, name = brand().name) => text.replace(/\{site\}/g, name);
export const defaultDescription = () => `${brand().name}: देश, राज्य, राजनीति, खेल, बिज़नेस और मनोरंजन की ताज़ा हिंदी ख़बरें।`;

export const CATEGORY_LABELS: Record<string, string> = {
  national: 'देश',
  state: 'राज्य',
  politics: 'राजनीति',
  business: 'बिज़नेस',
  entertainment: 'मनोरंजन',
  tech: 'टेक',
  sports: 'खेल',
  lifestyle: 'लाइफ़स्टाइल',
  world: 'दुनिया',
  trending: 'ट्रेंडिंग',
};

const POLICY_TITLES: Record<string, string> = {
  privacy: 'गोपनीयता नीति',
  terms: 'उपयोग की शर्तें',
  cookies: 'कुकी नीति',
  disclaimer: 'अस्वीकरण',
  grievance: 'शिकायत निवारण',
  factCheck: 'तथ्य-जांच नीति',
  ethics: 'संपादकीय नीति',
  corrections: 'सुधार नीति',
  dmca: 'DMCA नोटिस',
  ownership: 'स्वामित्व और फ़ंडिंग',
};

const STATIC_TITLES: Record<string, string> = {
  live: 'लाइव ख़बरें',
  epaper: 'ई-पेपर',
  archive: 'ख़बरों का संग्रह',
  about: 'हमारे बारे में',
  contact: 'संपर्क करें',
  'submit-news': 'ख़बर भेजें',
  videos: 'वीडियो',
  shorts: 'शॉर्ट्स: एक मिनट में ख़बर',
  team: 'हमारी टीम',
};

export const clip = (s: string, n: number) => {
  const t = (s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};


const absoluteFor = (base: string) => (url: string) =>
  /^https?:\/\//i.test(url) ? url : `${base}${url.startsWith('/') ? '' : '/'}${url}`;

export interface HeadData {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  ogType: 'website' | 'article';
  image?: string;
  imageAlt?: string;
  published?: string;
  modified?: string;
  section?: string;
  /** @handle for twitter:site (Settings → SEO & feeds). */
  twitterSite?: string;
  fbAppId?: string;
  /** Site ownership codes (Google → Services), rendered by the server so crawlers see them without JavaScript. */
  googleVerify?: string;
  bingVerify?: string;
  structured: unknown[];
}

/**
 * Settings → SEO & feeds, applied the same way by the server and the browser: homepage title and
 * description, title separator, fallback share image, X handle, Facebook App ID, hide from Google.
 * `th` is the resolved theme (themeOf); values are checked here because they are typed by staff.
 */
/** A verification code typed by staff: the content value, or the whole <meta> tag pasted in. '' when it does not look like one. */
export const verifyToken = (raw?: string) => {
  const v = (raw || '').trim();
  const t = (v.match(/content=["']([^"']+)["']/i)?.[1] || v).trim();
  return /^[\w.=-]{8,100}$/.test(t) ? t : '';
};

/** VideoObject for a story with a YouTube link or an MP4/WebM file, so Google can show it as a video result. */
export function videoFor(a: HeadArticle, image: string, absolute: (p: string) => string): { video?: Record<string, unknown> } {
  const url = (a.videoUrl || '').trim();
  const yt = url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1];
  const file = !yt && /^(https:\/\/|\/(?!\/))\S+\.(mp4|webm)(\?\S*)?$/i.test(url) ? absolute(url) : '';
  const thumb = yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : image;
  if ((!yt && !file) || !thumb || !a.createdAt) return {};
  return {
    video: {
      '@type': 'VideoObject',
      name: a.title,
      description: a.seoDescription || a.summary || a.title,
      thumbnailUrl: [thumb],
      uploadDate: a.createdAt,
      ...(yt ? { embedUrl: `https://www.youtube.com/embed/${yt}` } : { contentUrl: file }),
    },
  };
}

export function applySeo(h: HeadData, route: Route, th: Record<string, unknown>, logoUrl = '', siteBase = ''): HeadData {
  const out = { ...h };
  const txt = (k: string) => (typeof th[k] === 'string' ? (th[k] as string).trim() : '');
  const suffix = ` | ${brand().name}`;
  const sep = txt('seoSep');
  if (sep && sep !== '|' && out.title.endsWith(suffix)) out.title = `${out.title.slice(0, -suffix.length)} ${sep} ${brand().name}`;
  if (route.page === 'home') {
    if (txt('seoHomeTitle')) out.title = txt('seoHomeTitle');
    if (txt('seoHomeDesc')) out.description = txt('seoHomeDesc');
  }
  // https:// or a path on this site; never data: or protocol-relative.
  const okImg = (u: string) => (/^https:\/\/\S+$/i.test(u) || /^\/(?!\/)\S*$/.test(u) ? u : '');
  const img = okImg(txt('seoShareImg')) || okImg(logoUrl.trim());
  if (!out.image && img) out.image = absoluteFor(siteBase)(img);
  const x = txt('seoX').replace(/^@/, '');
  if (/^\w{1,15}$/.test(x)) out.twitterSite = `@${x}`;
  if (/^\d{5,20}$/.test(txt('seoFbApp'))) out.fbAppId = txt('seoFbApp');
  if (th.seoHide === true) out.robots = 'noindex, nofollow';
  return out;
}

const organizationFor = (base: string) => ({
  '@type': 'NewsMediaOrganization',
  '@id': `${base}/#organization`,
  name: brand().name,
  ...(brand().nameEn && brand().nameEn !== brand().name ? { alternateName: brand().nameEn } : {}),
  url: `${base}/`,
  // Policy links, logo and masthead are added by the server only for pages the owner has published.
});

const breadcrumbFor = (absolute: (u: string) => string) => (items: Array<{ name: string; path: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absolute(it.path) })),
});

/** Head data for a route. `article` is passed for article pages that were found. */
export function headFor(route: Route, article?: HeadArticle | null, siteBase = ''): HeadData {
  const absolute = absoluteFor(siteBase);
  const organization = () => organizationFor(siteBase);
  const breadcrumb = breadcrumbFor(absolute);
  const canonical = absolute(buildPath(route));
  const robots = isNoIndex(route) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const base: HeadData = {
    title: `${brand().name} — ताज़ा हिंदी ख़बरें`,
    description: defaultDescription(),
    canonical,
    robots,
    ogType: 'website',
    structured: [],
  };

  switch (route.page) {
    case 'home':
      return {
        ...base,
        structured: [
          { '@context': 'https://schema.org', ...organization() },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: brand().name,
            url: `${siteBase}/`,
            inLanguage: 'hi-IN',
            potentialAction: {
              '@type': 'SearchAction',
              target: `${siteBase}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
        ],
      };
    case 'category': {
      const label = subLabel(route.value || '', route.sub) || taxonomy().labels[route.value || ''] || CATEGORY_LABELS[route.value || ''] || route.value || '';
      return {
        ...base,
        title: `${label} की ताज़ा ख़बरें${route.pageNumber && route.pageNumber > 1 ? ` — पेज ${route.pageNumber}` : ''} | ${brand().name}`,
        description: `${label} से जुड़ी ताज़ा हिंदी ख़बरें, अपडेट और विश्लेषण — ${brand().name}।`,
        structured: [breadcrumb([{ name: brand().name, path: '/' }, { name: label, path: buildPath({ page: 'category', value: route.value }) }])],
      };
    }
    case 'article': {
      if (!article) return { ...base, title: `ख़बर | ${brand().name}` };
      const label = taxonomy().labels[article.category] || CATEGORY_LABELS[article.category] || article.category;
      const description = clip(article.seoDescription || article.summary || article.title, 160);
      const okImg = (u?: string) => !!u && (/^https:\/\/\S+$/i.test(u) || /^\/(?!\/)\S*$/.test(u));
      const image = okImg(article.ogImage) ? absolute(article.ogImage!) : article.imageUrl && !article.imageUrl.startsWith('data:') ? absolute(article.imageUrl) : undefined;
      const own = articlePath(article.id, article.urlSlug);
      const authorPath = article.authorName ? buildPath({ page: 'author', value: article.authorName }) : undefined;
      return {
        ...base,
        canonical: absolute(own),
        ...(article.noIndex ? { robots: 'noindex, follow' } : {}),
        title: `${clip(article.seoTitle || article.title, 90)} | ${brand().name}`,
        description,
        ogType: 'article',
        image,
        imageAlt: article.imageAltText || article.title,
        published: article.createdAt,
        modified: article.updatedAt,
        section: label,
        structured: [
          {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(own) },
            headline: clip(article.title, 110),
            description,
            ...(image ? { image: [image] } : {}),
            datePublished: article.createdAt || undefined,
            dateModified: article.updatedAt || article.createdAt || undefined,
            articleSection: label,
            inLanguage: 'hi-IN',
            ...(article.tags.length ? { keywords: article.tags.join(', ') } : {}),
            ...(article.authorName
              ? { author: [{ '@type': 'Person', name: article.authorName, url: absolute(authorPath!) }] }
              : {}),
            publisher: organization(),
            ...videoFor(article, image || '', absolute),
          },
          breadcrumb([
            { name: brand().name, path: '/' },
            { name: label, path: buildPath({ page: 'category', value: article.category }) },
            { name: clip(article.title, 80), path: own },
          ]),
        ],
      };
    }
    case 'author':
      return {
        ...base,
        title: `${route.value} — लेखक | ${brand().name}`,
        description: `${route.value} की लिखी ख़बरें और लेख — ${brand().name}।`,
      };
    case 'tag':
      return {
        ...base,
        title: `#${route.value} — ताज़ा ख़बरें | ${brand().name}`,
        description: `"${route.value}" से जुड़ी ख़बरें — ${brand().name}।`,
      };
    case 'search':
      return { ...base, title: route.value ? `"${clip(route.value, 60)}" के खोज परिणाम | ${brand().name}` : `खोज | ${brand().name}` };
    case 'policy':
      return { ...base, title: `${POLICY_TITLES[route.value || ''] || 'नीति'} | ${brand().name}` };
    case 'not-found':
      return { ...base, title: `पेज नहीं मिला | ${brand().name}`, canonical: '' };
    case 'archive':
      return route.value
        ? { ...base, title: `${route.value} की ख़बरें — संग्रह | ${brand().name}`, description: `${route.value} को प्रकाशित ख़बरें — ${brand().name}।` }
        : { ...base, title: `ख़बरों का संग्रह | ${brand().name}` };
    default:
      return { ...base, title: `${STATIC_TITLES[route.page] || brand().name} | ${brand().name}` };
  }
}

