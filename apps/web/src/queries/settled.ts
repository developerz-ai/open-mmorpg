/**
 * A query's data once it has answered, else `undefined`.
 *
 * Solid Query 6 puts `data` on Solid 2's async graph: reading it while the
 * first fetch is in flight (or the query is disabled) suspends the reader, and
 * reading it after a failed first fetch throws. Derived state and `when=`
 * guards that just want "the data, if any" read it through here instead.
 */
export function settledData<T>(query: {
  readonly isPending: boolean;
  readonly isLoadingError: boolean;
  readonly data: T | undefined;
}): T | undefined {
  return query.isPending || query.isLoadingError ? undefined : query.data;
}
