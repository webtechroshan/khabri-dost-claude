import { describe, expect, it } from 'vitest';
import { topicList } from '../../src/components/newsroom/SettingsScreen';

describe('topicList', () => {
  it('trims, drops # and duplicates, caps count and length', () => {
    expect(topicList(' #बजट, चुनाव ,,बजट\n##मौसम')).toEqual(['बजट', 'चुनाव', 'मौसम']);
    expect(topicList(Array.from({ length: 20 }, (_, i) => `t${i}`).join(','))).toHaveLength(12);
    expect(topicList('x'.repeat(60))[0]).toHaveLength(40);
    expect(topicList('  ')).toEqual([]);
  });
});
