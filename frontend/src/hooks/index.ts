/**
 * Hooks barrel export
 *
 * Example: import { useAuth, useVehicles, useStationSearch } from '@/hooks';
 */

// Auth
export { useAuth, AuthProvider } from './useAuth';

// Stations & Reports
export {
  useStationSearch,
  useStationDetails,
  useStationReports,
  useCreateReport,
  useModerationQueue,
  useModerateReport,
} from './useStations';

// Vehicles
export {
  useVehicles,
  useVehicle,
  useCreateVehicle,
  useUpdateVehicle,
  useDeleteVehicle,
} from './useVehicles';

// Pricing
export { usePricingPolicies, useComparePrices } from './usePricing';
