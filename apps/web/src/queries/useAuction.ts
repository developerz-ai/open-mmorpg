import { useMutation, useQuery, useQueryClient } from '@tanstack/solid-query';
import {
  type BuyIntent,
  type BuyResult,
  buyListing,
  fetchListings,
  fetchPriceHistory,
  type Listing,
  type PriceHistory,
} from '../lib/auction.ts';

/** AH listings for a search query (cached read, stale-while-revalidate). */
export function useListings(query: () => string) {
  return useQuery<Listing[]>(() => {
    const search = query();
    return {
      queryKey: ['auction', 'listings', search],
      queryFn: () => fetchListings(search),
      staleTime: 15_000,
      retry: 3,
      retryDelay: (attempt) => Math.min(1000 * 2 ** (attempt - 1), 30000),
    };
  });
}

/** Price history for an item (cached read). */
export function usePriceHistory(item: () => string) {
  return useQuery<PriceHistory>(() => {
    const itemName = item();
    return {
      queryKey: ['auction', 'history', itemName],
      queryFn: () => fetchPriceHistory(itemName),
      enabled: itemName !== '',
      staleTime: 60_000,
      retry: 3,
      retryDelay: (attempt) => Math.min(1000 * 2 ** (attempt - 1), 30000),
    };
  });
}

/** Buy intent mutation. Invalidates listings on the server's confirmed outcome. */
export function useBuyListing() {
  const qc = useQueryClient();
  return useMutation<BuyResult, Error, BuyIntent>(() => ({
    mutationFn: (intent: BuyIntent) => buyListing(intent),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['auction', 'listings'] }),
  }));
}
