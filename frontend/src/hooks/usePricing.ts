/**
 * Pricing Hooks
 *
 * All TanStack Query hooks for charging cost data.
 *
 * Hooks:
 *   usePricingPolicies()   — List all configured pricing policies
 *   useComparePrices()     — Compare costs across nearby stations
 */

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/api';
import { pricingService } from '@/services';

import type {
  PriceComparisonRequest,
  PriceComparisonResponse,
  PricingPolicyResponse,
} from '@/types';

// ─── Policies ─────────────────────────────────────────────────────────────

/** Fetch all configured pricing policies. Public — no auth required. */
export function usePricingPolicies() {
  return useQuery<PricingPolicyResponse[]>({
    queryKey: queryKeys.pricing.policies,
    queryFn: () => pricingService.listPolicies(),
    staleTime: 5 * 60_000, // Policies change infrequently — 5 min cache
  });
}

// ─── Price comparison ──────────────────────────────────────────────────────

/**
 * Compare estimated charging costs across nearby stations.
 *
 * The query is disabled until all mandatory fields are populated.
 *
 * @param req.radius_meters - Must be in METERS (multiply km × 1000).
 * @param req.kwh_needed    - Energy required for this charging session.
 */
export function useComparePrices(req: Partial<PriceComparisonRequest>) {
  const isReady =
    req.latitude != null &&
    req.longitude != null &&
    (req.kwh_needed ?? 0) > 0 &&
    (req.duration_minutes ?? 0) > 0;

  return useQuery<PriceComparisonResponse[]>({
    queryKey: queryKeys.pricing.compare(req as Record<string, unknown>),
    queryFn: () => pricingService.comparePrices(req as PriceComparisonRequest),
    enabled: isReady,
    staleTime: 30_000,
  });
}
