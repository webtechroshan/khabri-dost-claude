import { describe, it, expect } from 'vitest';
import { linkInfo } from '../../src/components/LiveFeedPageView';
import { videoSource } from '../../src/components/site/Media';

describe('live update links', () => {
  it('names known platforms and keeps other https hosts', () => {
    expect(linkInfo('https://x.com/user/status/1')).toMatchObject({ name: 'X', icon: 'twitter' });
    expect(linkInfo('https://www.instagram.com/p/abc/')).toMatchObject({ name: 'Instagram', host: 'instagram.com' });
    expect(linkInfo('https://m.facebook.com/story')).toMatchObject({ name: 'Facebook' });
    expect(linkInfo('https://news.example.org/a')).toMatchObject({ name: 'news.example.org', icon: '' });
  });
  it('refuses non-https and junk', () => {
    expect(linkInfo('http://x.com/a')).toBeNull();
    expect(linkInfo('javascript:alert(1)')).toBeNull();
    expect(linkInfo('not a url')).toBeNull();
    expect(linkInfo('https://notx.com/a')).toMatchObject({ name: 'notx.com' });
  });
  it('accepts YouTube and mp4 video links only', () => {
    expect(videoSource('https://youtu.be/dQw4w9WgXcQ')).toEqual({ yt: 'dQw4w9WgXcQ' });
    expect(videoSource('https://cdn.example.com/a.mp4')).toEqual({ file: 'https://cdn.example.com/a.mp4' });
    expect(videoSource('https://example.com/page')).toBeNull();
  });
});
