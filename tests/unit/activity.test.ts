import { describe, expect, it } from 'vitest';
import { articleAction } from '../../src/utils/activity';

describe('activity log', () => {
  it('names what a save did to a story', () => {
    expect(articleAction(undefined, { status: 'draft' })).toBe('created');
    expect(articleAction(undefined, { status: 'published' })).toBe('published');
    expect(articleAction({ status: 'draft' }, { status: 'draft' })).toBe('edited');
    expect(articleAction({ status: 'draft' }, {})).toBe('edited');
    expect(articleAction({ status: 'draft' }, { status: 'pending_review' })).toBe('submitted');
    expect(articleAction({ status: 'pending_review' }, { status: 'draft' })).toBe('edited');
    expect(articleAction({ status: 'published' }, { status: 'draft' })).toBe('unpublished');
    expect(articleAction({ status: 'draft' }, { status: 'trash' })).toBe('trashed');
    expect(articleAction({ status: 'trash' }, { status: 'draft' })).toBe('restored');
    expect(articleAction({ status: 'draft' }, { status: 'scheduled' })).toBe('scheduled');
  });
});
