import { describe, expect, test } from 'bun:test';
import { settledData } from './settled.ts';

/** A query whose `data` read throws, as Solid Query 6's does before the first answer. */
function unanswered(state: { isPending: boolean; isLoadingError: boolean }) {
  return {
    ...state,
    get data(): string[] {
      throw new Error('data read before the query answered');
    },
  };
}

describe('settledData', () => {
  test('is undefined while pending, without touching data', () => {
    expect(settledData(unanswered({ isPending: true, isLoadingError: false }))).toBeUndefined();
  });

  test('is undefined after a failed first fetch, without touching data', () => {
    expect(settledData(unanswered({ isPending: false, isLoadingError: true }))).toBeUndefined();
  });

  test('returns the data once the query has answered', () => {
    const rows = ['a', 'b'];
    expect(settledData({ isPending: false, isLoadingError: false, data: rows })).toBe(rows);
  });
});
