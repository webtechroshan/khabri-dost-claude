import { authFetch } from '../utils/authFetch';
import { isArticlePubliclyVisible, publishedTime } from '../utils/articleVisibility';
import { staffDocId } from '../utils/roles';
import { cleanPortalSettings } from '../utils/cleanSettings';
import { useState, useEffect, useMemo } from 'react';
import {
  NewsArticle,
  NewsCategory,
  PortalSettings,
  PushNotificationItem,
  MediaAsset,
  EditorialUser,
  LiveBlogEvent,
  ContactInquiry,
  CitizenNewsSubmission,
} from '../types/news';
import { loadNewsService, lazySubscribe, fetchPublicFeed, startFeed, bootFeed, PUBLIC_REFRESH_MS, type NewsService } from '../services/publicApi';

// The Firebase-backed service loads only when one of these is used (staff, forms, the live page).
type Fn = (...args: any[]) => any;
const later = <K extends keyof NewsService>(k: K) =>
  ((...args: any[]) => loadNewsService().then((s) => (s[k] as Fn)(...args))) as NewsService[K];
const sub = <K extends keyof NewsService>(k: K) =>
  ((...args: any[]) => lazySubscribe((s) => (s[k] as Fn)(...args))) as NewsService[K];
const subscribeToArticles = sub('subscribeToArticles');
const subscribeStaff = sub('subscribeStaff');
const subscribeSubmissions = sub('subscribeSubmissions');
const subscribeToPortalSettings = sub('subscribeToPortalSettings');
const subscribeToContactInquiries = sub('subscribeToContactInquiries');
const subscribeMediaAssets = sub('subscribeMediaAssets');
const subscribeLiveBlogs = sub('subscribeLiveBlogs');
const updateSubmission = later('updateSubmission');
const deleteSubmission = later('deleteSubmission');
const saveStaffMember = later('saveStaffMember');
const deleteStaffMember = later('deleteStaffMember');
const publishArticle = later('publishArticle');
const updateArticle = later('updateArticle');
const deleteArticle = later('deleteArticle');
const savePortalSettings = later('savePortalSettings');
const seedPortalSettingsIfEmpty = later('seedPortalSettingsIfEmpty');
const submitContactInquiry = later('submitContactInquiry');
const updateContactInquiryStatus = later('updateContactInquiryStatus');
const deleteContactInquiry = later('deleteContactInquiry');
const saveMediaAsset = later('saveMediaAsset');
const updateMediaAssetRecord = later('updateMediaAssetRecord');
const deleteMediaAssetRecord = later('deleteMediaAssetRecord');
const saveLiveBlogRecord = later('saveLiveBlogRecord');
const updateLiveBlogRecord = later('updateLiveBlogRecord');
const deleteLiveBlogRecord = later('deleteLiveBlogRecord');
const checkAndPublishScheduledArticles = later('checkAndPublishScheduledArticles');
import {
  DEFAULT_PORTAL_SETTINGS,
  DEFAULT_SPOTLIGHT_LAYOUT,
  DEFAULT_ARTICLE_META_SETTINGS,
  DEFAULT_ARTICLE_PAGE_CONFIG,
  DEFAULT_ARTICLE_SIDEBAR_WIDGETS,
  DEFAULT_MOBILE_STICKY_BAR_CONFIG,
  DEFAULT_FOOTER_BANNER_AD_CONFIG,
  DEFAULT_DESKTOP_STICKY_AD_CONFIG,
  DEFAULT_MOBILE_BOTTOM_NAV_CONFIG,
  DEFAULT_HEADLINE_STYLING_CONFIG,
  DEFAULT_LINK_STYLING_CONFIG,
  DEFAULT_TRENDING_CONFIG,
} from '../data/portalDefaults';

interface UseNewsPortalDataOptions {
  user: any;
  isAdmin: boolean;
  isStaff: boolean;
  /** Editors and administrators see every article in the newsroom. */
  isEditor?: boolean;
  currentCategory: NewsCategory;
  /** Keep a live listener on live blogs (the /live page and staff). */
  liveRealtime?: boolean;
}

/**
 * useNewsPortalData
 * Master custom hook for all portal state, real-time Firestore listeners,
 * local storage fallback sync, and editorial mutations.
 */
export function useNewsPortalData({ user, isAdmin, isStaff, isEditor = false, currentCategory, liveRealtime = false }: UseNewsPortalDataOptions) {
  const [articles, setArticles] = useState<NewsArticle[]>(() => bootFeed()?.articles || []);
  const [loading, setLoading] = useState(() => !bootFeed());
  const [activePushToast, setActivePushToast] = useState<PushNotificationItem | null>(null);

  // Portal Settings (Persisted in localStorage with Firestore sync)
  const [portalSettings, setPortalSettings] = useState<PortalSettings>(() => cleanPortalSettings((() => {
    const boot = bootFeed()?.settings;
    if (boot) return boot;
    try {
      const saved = localStorage.getItem('kd_portal_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PORTAL_SETTINGS,
          ...parsed,
          typography: {
            ...DEFAULT_PORTAL_SETTINGS.typography,
            ...(parsed.typography || {}),
          },
          displayOptions: {
            ...DEFAULT_PORTAL_SETTINGS.displayOptions,
            ...(parsed.displayOptions || {}),
          },
          sharePlatforms: {
            ...DEFAULT_PORTAL_SETTINGS.sharePlatforms,
            ...(parsed.sharePlatforms || {}),
          },
          adSettings: {
            ...DEFAULT_PORTAL_SETTINGS.adSettings,
            ...(parsed.adSettings || {}),
          },
          sidebarAdsConfig: {
            ...DEFAULT_PORTAL_SETTINGS.sidebarAdsConfig!,
            ...(parsed.sidebarAdsConfig || {}),
          },
          popupConfig: {
            ...DEFAULT_PORTAL_SETTINGS.popupConfig,
            ...(parsed.popupConfig || {}),
          },
          articleMetaSettings: {
            ...DEFAULT_ARTICLE_META_SETTINGS,
            ...(parsed.articleMetaSettings || {}),
            platforms: {
              ...DEFAULT_ARTICLE_META_SETTINGS.platforms,
              ...(parsed.articleMetaSettings?.platforms || {}),
            },
          },
          articlePageConfig: {
            ...DEFAULT_ARTICLE_PAGE_CONFIG,
            ...(parsed.articlePageConfig || {}),
            mobileStickyBar: {
              ...DEFAULT_MOBILE_STICKY_BAR_CONFIG,
              ...(parsed.articlePageConfig?.mobileStickyBar || parsed.mobileStickyBar || {}),
            },
          },
          mobileStickyBar: {
            ...DEFAULT_MOBILE_STICKY_BAR_CONFIG,
            ...(parsed.mobileStickyBar || parsed.articlePageConfig?.mobileStickyBar || {}),
          },
          footerBannerAd: {
            ...DEFAULT_FOOTER_BANNER_AD_CONFIG,
            ...(parsed.footerBannerAd || parsed.headerFooter?.footerBannerAd || {}),
          },
          desktopStickyAd: {
            ...DEFAULT_DESKTOP_STICKY_AD_CONFIG,
            ...(parsed.desktopStickyAd || {}),
          },
          mobileBottomNav: {
            ...DEFAULT_MOBILE_BOTTOM_NAV_CONFIG,
            ...(parsed.mobileBottomNav || {}),
          },
          headlineStyling: {
            ...DEFAULT_HEADLINE_STYLING_CONFIG,
            ...(parsed.headlineStyling || {}),
          },
          linkStyling: {
            ...DEFAULT_LINK_STYLING_CONFIG,
            ...(parsed.linkStyling || {}),
          },
          trendingConfig: {
            ...DEFAULT_TRENDING_CONFIG,
            ...(parsed.trendingConfig || {}),
          },
          sidebarWidgets: {
            ...DEFAULT_ARTICLE_SIDEBAR_WIDGETS,
            ...(parsed.sidebarWidgets || {}),
          },
          spotlightLayout: {
            ...DEFAULT_SPOTLIGHT_LAYOUT,
            ...(parsed.spotlightLayout || {}),
            heroSlider: {
              ...DEFAULT_SPOTLIGHT_LAYOUT.heroSlider,
              ...(parsed.spotlightLayout?.heroSlider || {}),
            },
            secondaryCol: {
              ...DEFAULT_SPOTLIGHT_LAYOUT.secondaryCol,
              ...(parsed.spotlightLayout?.secondaryCol || {}),
            },
            briefTicker: {
              ...DEFAULT_SPOTLIGHT_LAYOUT.briefTicker,
              ...(parsed.spotlightLayout?.briefTicker || {}),
            },
          },
        };
      }
    } catch {}
    return DEFAULT_PORTAL_SETTINGS;
  })()));

  // Media Assets
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>(() => {
    try {
      const saved = localStorage.getItem('kd_media_assets');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // Editorial team: Firestore `staff` collection (administrators only).
  const [editorialUsers, setEditorialUsers] = useState<EditorialUser[]>([]);
  useEffect(() => {
    if (!isAdmin) {
      setEditorialUsers([]);
      return;
    }
    return subscribeStaff(setEditorialUsers);
  }, [isAdmin]);

  // Live Blogs
  /** False until the first answer from Firestore (the /live page shows a placeholder meanwhile). */
  const [liveLoaded, setLiveLoaded] = useState(false);
  const [liveBlogs, setLiveBlogs] = useState<LiveBlogEvent[]>(() => {
    try {
      const saved = localStorage.getItem('kd_live_blogs');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [activeLiveBlog, setActiveLiveBlog] = useState<LiveBlogEvent | null>(null);

  // Contact Desk Inquiries (loaded from Firestore for editors; never cached in the browser)
  const [contactInquiries, setContactInquiries] = useState<ContactInquiry[]>([]);

  // Reader news submissions (Firestore; editors only).
  const [citizenSubmissions, setCitizenSubmissions] = useState<CitizenNewsSubmission[]>([]);
  useEffect(() => {
    if (!(isEditor || isAdmin)) {
      setCitizenSubmissions([]);
      return;
    }
    return subscribeSubmissions(setCitizenSubmissions);
  }, [isEditor, isAdmin]);

  // 1. Articles: readers get published articles; staff additionally get the articles their role may edit.
  const [publicArticles, setPublicArticles] = useState<NewsArticle[]>(() => bootFeed()?.articles || []);
  const [staffOnlyArticles, setStaffOnlyArticles] = useState<NewsArticle[]>([]);
  // Readers: articles, settings and live blogs come from this site's server (no Firebase download),
  // read once and again every few minutes while the page is visible.
  const [feedSettings, setFeedSettings] = useState<PortalSettings | null>(() => bootFeed()?.settings || null);
  const [feedLive, setFeedLive] = useState<LiveBlogEvent[] | null>(() => bootFeed()?.live || null);
  useEffect(() => {
    let stopped = false;
    let last = 0;
    let firstLoad = true;
    const load = async () => {
      last = Date.now();
      // The first read reuses the request main.tsx started (preloaded by index.html).
      const read = firstLoad ? startFeed() : fetchPublicFeed();
      firstLoad = false;
      try {
        const feed = await read;
        if (stopped) return;
        setPublicArticles(feed.articles);
        if (feed.settings) setFeedSettings(feed.settings);
        setFeedLive(feed.live);
      } catch (e) {
        console.warn('Articles could not be loaded:', e);
        if (!stopped) setFeedLive((v) => v || []);
      } finally {
        if (!stopped) setLoading(false);
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - last >= PUBLIC_REFRESH_MS - 5000) load();
    };
    load();
    const timer = setInterval(onVisible, PUBLIC_REFRESH_MS);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const staffUid: string | null = isStaff && user?.uid ? user.uid : null;
  useEffect(() => {
    if (!staffUid) {
      setStaffOnlyArticles([]);
      return;
    }
    const unsubscribe = subscribeToArticles(setStaffOnlyArticles, isEditor || isAdmin ? 'all' : { authorUid: staffUid });
    return () => unsubscribe();
  }, [staffUid, isEditor, isAdmin]);

  useEffect(() => {
    const byId = new Map<string, NewsArticle>();
    for (const a of publicArticles) byId.set(a.id, a);
    for (const a of staffOnlyArticles) byId.set(a.id, a);
    setArticles(
      Array.from(byId.values()).sort((a, b) => Date.parse(publishedTime(b)) - Date.parse(publishedTime(a)))
    );
  }, [publicArticles, staffOnlyArticles]);

  // 3. Settings: readers use the server copy; staff get a live listener (their own saves show at once).
  useEffect(() => {
    if (isStaff) return;
    if (!feedSettings) return;
    setPortalSettings(cleanPortalSettings(feedSettings));
    try {
      localStorage.setItem('kd_portal_settings', JSON.stringify(feedSettings));
    } catch {}
  }, [feedSettings, isStaff]);
  useEffect(() => {
    if (!isStaff) return;
    return subscribeToPortalSettings((syncedSettings) => {
      setPortalSettings(cleanPortalSettings(syncedSettings));
    });
  }, [isStaff]);

  // 4. Media library: newsroom only (readers never need the whole collection).
  useEffect(() => {
    if (!isStaff) return;
    const unsubscribe = subscribeMediaAssets((syncedMedia) => {
      setMediaAssets(syncedMedia);
    });
    return () => unsubscribe();
  }, [isStaff]);

  // 5. Live blogs: a live listener on the /live page and for staff; other pages read them once.
  useEffect(() => {
    const apply = (syncedBlogs: LiveBlogEvent[]) => {
      setLiveLoaded(true);
      setLiveBlogs(syncedBlogs);
      setActiveLiveBlog((prev) => {
        if (!prev) return syncedBlogs[0] || null;
        const matching = syncedBlogs.find((b) => b.id === prev.id);
        return matching || syncedBlogs[0] || null;
      });
    };
    if (liveRealtime || isStaff) return subscribeLiveBlogs(apply);
    if (feedLive) apply(feedLive);
  }, [liveRealtime, isStaff, feedLive]);

  // 6. Scheduled publishing while an editor has the site open. Readers never see a scheduled article
  //    before its time (isArticlePubliclyVisible), and the server sitemaps only list published ones.
  useEffect(() => {
    if (!(isEditor || isAdmin)) return;
    const runScheduledCheck = async () => {
      if (articles.length === 0) return;
      const result = await checkAndPublishScheduledArticles(articles);
      if (result.publishedCount > 0) {
        setArticles(result.updatedArticles);
        publicContentChanged();
      }
    };
    runScheduledCheck();
    const interval = setInterval(runScheduledCheck, 60000);
    return () => clearInterval(interval);
  }, [articles, isEditor, isAdmin]);

  // 7. Contact inquiries subscription
  useEffect(() => {
    if (!isAdmin && !isEditor) return;
    const unsubscribe = subscribeToContactInquiries((syncedInquiries) => {
      setContactInquiries(syncedInquiries);
    });
    return () => unsubscribe();
  }, [isAdmin, isEditor]);

  // 10. Seed portal settings if admin
  useEffect(() => {
    if (isAdmin) {
      seedPortalSettingsIfEmpty().catch(() => {});
    }
  }, [isAdmin]);

  // Settings update handler
  /**
   * Save a settings patch and wait for Firestore (used by the newsroom so editors see real
   * success or failure). Nested objects in the patch replace the stored ones.
   */
  const saveSettingsPatch = async (patch: Partial<PortalSettings>): Promise<void> => {
    const updated = cleanPortalSettings({ ...portalSettings, ...patch } as PortalSettings);
    setPortalSettings(updated);
    try {
      localStorage.setItem('kd_portal_settings', JSON.stringify(updated));
    } catch {}
    await savePortalSettings(updated);
    // The server caches settings for page heads, robots.txt and ads.txt; refresh them now.
    publicContentChanged();
  };

  const handleUpdateSettings = (newSettings: Partial<PortalSettings>) => {
    setPortalSettings((prev) => {
      const updated = {
        ...prev,
        ...newSettings,
        typography: {
          ...prev.typography,
          ...(newSettings.typography || {}),
        },
        displayOptions: {
          ...prev.displayOptions,
          ...(newSettings.displayOptions || {}),
        },
        sharePlatforms: {
          ...prev.sharePlatforms,
          ...(newSettings.sharePlatforms || {}),
        },
        adSettings: {
          ...prev.adSettings,
          ...(newSettings.adSettings || {}),
        },
        sidebarAdsConfig: {
          ...(prev.sidebarAdsConfig || DEFAULT_PORTAL_SETTINGS.sidebarAdsConfig!),
          ...(newSettings.sidebarAdsConfig || {}),
        },
        popupConfig: {
          ...(prev.popupConfig || DEFAULT_PORTAL_SETTINGS.popupConfig!),
          ...(newSettings.popupConfig || {}),
        },
        articlePageConfig: {
          ...(prev.articlePageConfig || DEFAULT_PORTAL_SETTINGS.articlePageConfig || DEFAULT_ARTICLE_PAGE_CONFIG),
          ...(newSettings.articlePageConfig || {}),
        },
        mobileStickyBar: {
          ...(prev.mobileStickyBar || prev.articlePageConfig?.mobileStickyBar || DEFAULT_MOBILE_STICKY_BAR_CONFIG),
          ...(newSettings.mobileStickyBar || newSettings.articlePageConfig?.mobileStickyBar || {}),
        },
        footerBannerAd: {
          ...(prev.footerBannerAd || prev.headerFooter?.footerBannerAd || DEFAULT_FOOTER_BANNER_AD_CONFIG),
          ...(newSettings.footerBannerAd || newSettings.headerFooter?.footerBannerAd || {}),
        },
        sidebarWidgets: {
          ...(prev.sidebarWidgets || DEFAULT_PORTAL_SETTINGS.sidebarWidgets || DEFAULT_ARTICLE_SIDEBAR_WIDGETS),
          ...(newSettings.sidebarWidgets || {}),
        },
        articleMetaSettings: {
          ...(prev.articleMetaSettings || DEFAULT_PORTAL_SETTINGS.articleMetaSettings || DEFAULT_ARTICLE_META_SETTINGS),
          ...(newSettings.articleMetaSettings || {}),
          platforms: {
            ...((prev.articleMetaSettings || DEFAULT_PORTAL_SETTINGS.articleMetaSettings || DEFAULT_ARTICLE_META_SETTINGS).platforms || {}),
            ...(newSettings.articleMetaSettings?.platforms || {}),
          },
        },
      };
      try {
        localStorage.setItem('kd_portal_settings', JSON.stringify(updated));
      } catch {}
      savePortalSettings(updated).catch(() => {});
      return updated;
    });
  };

  // Article CRUD
  /** Save an article. Errors are shown to the editor and re-thrown; nothing is faked locally. Returns the id. */
  /** Tell the server that public content changed, so listings, sitemaps and RSS refresh now. */
  const publicContentChanged = () => authFetch('/api/content/changed', { method: 'POST' }).catch(() => {});

  const handleSaveArticle = async (artData: Partial<NewsArticle>): Promise<string> => {
    const wasPublic = !!artData.id && articles.some((a) => a.id === artData.id && a.status === 'published');
    try {
      if (artData.id) {
        await updateArticle(artData.id, artData);
        if (wasPublic || artData.status === 'published') publicContentChanged();
        return artData.id;
      }
      const created = await publishArticle(artData as any);
      if (created.status === 'published') publicContentChanged();
      return created.id;
    } catch (e: any) {
      const msg = e?.code === 'permission-denied' ? 'Your role does not allow this change.' : e?.message || 'Unknown error';
      window.alert(`The article could not be saved: ${msg}`);
      throw e;
    }
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      await deleteArticle(id);
      publicContentChanged();
    } catch (e: any) {
      window.alert(
        `The article could not be deleted: ${e?.code === 'permission-denied' ? 'only administrators can delete articles.' : e?.message || 'Unknown error'}`
      );
    }
  };

  // Media
  const handleAddMedia = (newMedia: Omit<MediaAsset, 'id' | 'uploadedAt'>) => {
    const item: MediaAsset = {
      ...newMedia,
      id: `media-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    setMediaAssets((prev) => [item, ...prev]);
    saveMediaAsset(item).catch(() => {});
  };

  const handleDeleteMedia = (id: string) => {
    setMediaAssets((prev) => prev.filter((m) => m.id !== id));
    deleteMediaAssetRecord(id).catch(() => {});
  };

  const handleUpdateMedia = (updatedMedia: Partial<MediaAsset> & { id: string }) => {
    setMediaAssets((prev) =>
      prev.map((m) => (m.id === updatedMedia.id ? { ...m, ...updatedMedia } : m))
    );
    updateMediaAssetRecord(updatedMedia).catch(() => {});
  };

  // Editorial Users (Firestore; errors are reported to the console and leave the list unchanged)
  const handleAddEditorialUser = (newUser: Omit<EditorialUser, 'id' | 'joinedAt'>) => {
    saveStaffMember({ ...newUser, joinedAt: new Date().toISOString() }).catch((e) =>
      console.warn('Could not save staff member:', e)
    );
  };

  const handleUpdateEditorialUser = (updatedUser: Partial<EditorialUser> & { id: string }) => {
    const current = editorialUsers.find((u) => u.id === updatedUser.id);
    const email = updatedUser.email || current?.email || updatedUser.id;
    if (current && updatedUser.email && staffDocId(updatedUser.email) !== current.id) {
      // Email changed: move the record to the new id.
      saveStaffMember({ ...current, ...updatedUser, email: updatedUser.email })
        .then(() => deleteStaffMember(current.id))
        .catch((e) => console.warn('Could not update staff member:', e));
      return;
    }
    saveStaffMember({ ...current, ...updatedUser, email }).catch((e) => console.warn('Could not update staff member:', e));
  };

  const handleDeleteEditorialUser = (id: string) => {
    deleteStaffMember(id).catch((e) => console.warn('Could not remove staff member:', e));
  };

  // Live Blogs
  // Live blogs: the promise rejects when Firestore refused the write (the newsroom shows the error).
  const handleAddLiveBlog = async (newBlog: LiveBlogEvent) => {
    await saveLiveBlogRecord(newBlog);
    setLiveBlogs((prev) => [newBlog, ...prev.filter((b) => b.id !== newBlog.id)]);
  };

  const handleUpdateLiveBlog = async (updatedBlog: LiveBlogEvent) => {
    await updateLiveBlogRecord(updatedBlog);
    setLiveBlogs((prev) => prev.map((b) => (b.id === updatedBlog.id ? updatedBlog : b)));
  };

  const handleDeleteLiveBlog = async (id: string) => {
    await deleteLiveBlogRecord(id);
    setLiveBlogs((prev) => prev.filter((b) => b.id !== id));
  };

  // Inquiries
  /** Saves a reader's message to Firestore and returns its reference id. Throws if it was not saved. */
  const handleAddContactInquiry = async (newInq: Omit<ContactInquiry, 'id' | 'submittedAt' | 'status'>): Promise<string> => {
    const created = await submitContactInquiry(newInq);
    setContactInquiries((prev) => [created, ...prev.filter((i) => i.id !== created.id)]);
    return created.id;
  };

  const handleUpdateInquiryStatus = (id: string, status: ContactInquiry['status'], adminNotes?: string) => {
    setContactInquiries((prev) => {
      const updated = prev.map((i) =>
        i.id === id ? { ...i, status, adminNotes: adminNotes !== undefined ? adminNotes : i.adminNotes } : i
      );
      return updated;
    });
    updateContactInquiryStatus(id, status, adminNotes).catch(() => {});
  };

  const handleDeleteInquiry = (id: string) => {
    deleteContactInquiry(id).catch(() => {});
    setContactInquiries((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      return updated;
    });
  };

  // Citizen Submissions (the public form writes to Firestore itself; these are editor actions)
  const handleAddCitizenSubmission = (_submission: CitizenNewsSubmission) => {
    // Nothing to do: the submission is already stored and arrives through the subscription.
  };

  const handleUpdateCitizenSubmissionStatus = (
    id: string,
    status: CitizenNewsSubmission['status'],
    editorialNotes?: string
  ) => {
    updateSubmission(id, { status, editorialNotes }).catch((e) => console.warn('Could not update submission:', e));
  };

  const handleDeleteCitizenSubmission = (id: string) => {
    deleteSubmission(id).catch((e) => console.warn('Could not delete submission:', e));
  };

  // Subscribers
  /** Articles readers may see. Public pages must use this list. */
  const visibleArticles = useMemo(() => articles.filter((a) => isArticlePubliclyVisible(a)), [articles]);

  return {
    /** Published, visible articles (public views). */
    articles: visibleArticles,
    /** Everything the signed-in staff member may work on (admin views). */
    staffArticles: articles,
    setArticles,
    loading,
    portalSettings,
    setPortalSettings,
    handleUpdateSettings,
    saveSettingsPatch,
    mediaAssets,
    handleAddMedia,
    handleUpdateMedia,
    handleDeleteMedia,
    editorialUsers,
    handleAddEditorialUser,
    handleUpdateEditorialUser,
    handleDeleteEditorialUser,
    liveBlogs,
    liveLoaded,
    activeLiveBlog,
    setActiveLiveBlog,
    handleAddLiveBlog,
    handleUpdateLiveBlog,
    handleDeleteLiveBlog,
    contactInquiries,
    handleAddContactInquiry,
    handleUpdateInquiryStatus,
    handleDeleteInquiry,
    citizenSubmissions,
    handleAddCitizenSubmission,
    handleUpdateCitizenSubmissionStatus,
    handleDeleteCitizenSubmission,
    activePushToast,
    setActivePushToast,
    handleSaveArticle,
    handleDeleteArticle,
  };
}
