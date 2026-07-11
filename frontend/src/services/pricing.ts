/**
 * Pricing Service
 *
 * Pricing policy management and cost comparison.
 *
 * Route mapping (base: /api/v1):
 *   GET   /pricing/policies   → listPolicies()
 *   POST  /pricing/compare    → comparePrices()
 *
 * Note: POST /pricing/policies (create) is ADMIN/OPERATOR only and not needed
 * in the consumer-facing frontend — omitted deliberately.
 */

import { apiGet, apiPost } from '@/lib/api';
import type {
  PriceComparisonRequest,
  PriceComparisonResponse,
  PricingPolicyResponse,
} from '@/types';

export const pricingService = {
  /** Fetch all configured pricing policies (public, no auth required). */
  async listPolicies(): Promise<PricingPolicyResponse[]> {
    return apiGet<PricingPolicyResponse[]>('/pricing/policies');
  },

  /**
   * Compare charging costs across all nearby stations matching the request criteria.
   *
   * Results are pre-sorted by `total_cost` ascending (cheapest first).
   *
   * @param payload.radius_meters - Must be in METERS (e.g. 10000 for 10 km).
   * @param payload.kwh_needed    - Energy you plan to charge (kWh).
   * @param payload.idle_minutes  - Optional minutes idle after charge (default 0).
   */
  async comparePrices(
    payload: PriceComparisonRequest,
  ): Promise<PriceComparisonResponse[]> {
    return apiPost<PriceComparisonResponse[]>('/pricing/compare', payload);
  },
};
