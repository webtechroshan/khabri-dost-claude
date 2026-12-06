import { describe, expect, it } from 'vitest';
import { mediaKey, mediaUsage } from '../../src/utils/mediaUsage';

describe('media usage', () => {
  it('matches any size of an uploaded image', () => {
    expect(mediaKey('/uploads/media/2026/12/ab12cd34-1600.webp')).toBe('/uploads/media/2026/12/ab12cd34-');
    expect(mediaKey('/uploads/media/2026/12/ab12cd34.mp4')).toBe('/uploads/media/2026/12/ab12cd34.mp4');
  });
  it('counts stories and other uses', () => {
    const media = [
      { id: 'a', url: '/uploads/media/2026/12/aaaa1111-1600.webp' },
      { id: 'v', url: '/uploads/media/2026/12/bbbb2222.mp4' },
      { id: 'n', url: '/uploads/media/2026/12/cccc3333-960.webp' },
    ] as any;
    const stories = [
      { imageUrl: '/uploads/media/2026/12/aaaa1111-1600.webp' },
      { content: '<img src="/uploads/media/2026/12/aaaa1111-480.webp">', videoUrl: '/uploads/media/2026/12/bbbb2222.mp4' },
    ];
    const u = mediaUsage(media, stories, [{ logoUrl: '/uploads/media/2026/12/cccc3333-480.webp' }]);
    expect(u.get('a')).toEqual({ stories: 2, elsewhere: false });
    expect(u.get('v')).toEqual({ stories: 1, elsewhere: false });
    expect(u.get('n')).toEqual({ stories: 0, elsewhere: true });
  });
});
