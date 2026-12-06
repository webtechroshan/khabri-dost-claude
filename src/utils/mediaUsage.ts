import type { MediaAsset } from '../types/news';

/** What identifies a file in saved text: an uploaded image's sizes share the part before "-<width>.ext". */
export const mediaKey = (url: string) => url.match(/^(\/uploads\/media\/.+-)\d+\.(webp|jpg|png)$/)?.[1] || url;

/**
 * How many of the given stories mention each library file (lead photo, gallery, body, video), and whether the
 * site settings or live blogs use it. The newsroom loads only the newest 200 stories, so "0" means "not in those".
 */
export function mediaUsage(media: MediaAsset[], stories: object[], other: object[] = []) {
  const texts = stories.map((s) => JSON.stringify(s));
  const rest = JSON.stringify(other);
  return new Map(
    media.map((m) => {
      const key = mediaKey(m.url || '');
      return [m.id, { stories: key ? texts.filter((t) => t.includes(key)).length : 0, elsewhere: !!key && rest.includes(key) }];
    })
  );
}
