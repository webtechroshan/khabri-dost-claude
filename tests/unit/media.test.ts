import { describe, expect, it } from 'vitest';
import { photosOf, videoSource } from '../../src/components/site/Media';
import { suggestHeadlines } from '../../src/components/site/SiteHeader';

describe('media helpers', () => {
  it('plays YouTube links (incl. shorts) and safe MP4/WebM files only', () => {
    expect(videoSource('https://youtu.be/dQw4w9WgXcQ')).toEqual({ yt: 'dQw4w9WgXcQ' });
    expect(videoSource('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toEqual({ yt: 'dQw4w9WgXcQ' });
    expect(videoSource('/uploads/clip.mp4')).toEqual({ file: '/uploads/clip.mp4' });
    expect(videoSource('https://cdn.test/a.webm?x=1')).toEqual({ file: 'https://cdn.test/a.webm?x=1' });
    expect(videoSource('javascript:alert(1)//.mp4')).toBe(null);
    expect(videoSource('https://example.test/page')).toBe(null);
    expect(videoSource('')).toBe(null);
  });
  it('photos: lead first, no duplicates, no unsafe URLs', () => {
    const a = { imageUrl: '/a.jpg', galleryImages: ['/a.jpg', '/b.jpg', 'javascript:x', ''] } as any;
    expect(photosOf(a)).toEqual(['/a.jpg', '/b.jpg']);
  });
});

describe('search suggestions', () => {
  const list = [{ id: '1', title: 'पटना में बारिश' }, { id: '2', title: 'Patna Pirates जीते' }, { id: '3', title: 'दिल्ली मेट्रो' }] as any[];
  it('needs two characters and matches headlines case-insensitively', () => {
    expect(suggestHeadlines(list, 'प')).toEqual([]);
    expect(suggestHeadlines(list, ' पटना ').map((a) => a.id)).toEqual(['1']);
    expect(suggestHeadlines(list, 'patna').map((a) => a.id)).toEqual(['2']);
    expect(suggestHeadlines(list, 'ना', 1)).toHaveLength(1);
  });
});
