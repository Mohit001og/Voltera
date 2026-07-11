/**
 * Vehicles Hooks
 *
 * All TanStack Query hooks for EV garage management.
 *
 * Hooks:
 *   useVehicles()              — List current user's registered EVs
 *   useVehicle(id)             — Single vehicle by ID
 *   useCreateVehicle()         — Register a new EV
 *   useUpdateVehicle(id)       — Update an existing EV profile
 *   useDeleteVehicle()         — Remove a vehicle
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/api';
import { vehiclesService } from '@/services';

import type { VehicleCreate, VehicleResponse, VehicleUpdate } from '@/types';

// ─── Queries ───────────────────────────────────────────────────────────────

/** List all EVs registered to the authenticated user. */
export function useVehicles() {
  return useQuery<VehicleResponse[]>({
    queryKey: queryKeys.vehicles.all,
    queryFn: () => vehiclesService.listVehicles(),
    staleTime: 60_000, // Vehicle list is stable — 60 s freshness window
  });
}

/**
 * Fetch a single vehicle by UUID.
 * Query is suspended when id is empty.
 */
export function useVehicle(id: string) {
  return useQuery<VehicleResponse>({
    queryKey: queryKeys.vehicles.detail(id),
    queryFn: () => vehiclesService.getVehicle(id),
    enabled: !!id,
    staleTime: 60_000,
  });
}

// ─── Mutations ─────────────────────────────────────────────────────────────

/**
 * Register a new EV.
 * Invalidates the vehicles list on success.
 */
export function useCreateVehicle() {
  const queryClient = useQueryClient();
  return useMutation<VehicleResponse, Error, VehicleCreate>({
    mutationFn: (payload) => vehiclesService.createVehicle(payload),
    onSuccess: (newVehicle) => {
      // Optimistically seed the detail cache
      queryClient.setQueryData(queryKeys.vehicles.detail(newVehicle.id), newVehicle);
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
    },
  });
}

/**
 * Update an existing vehicle's profile.
 *
 * @param id - UUID of the vehicle to update.
 */
export function useUpdateVehicle(id: string) {
  const queryClient = useQueryClient();
  return useMutation<VehicleResponse, Error, VehicleUpdate>({
    mutationFn: (payload) => vehiclesService.updateVehicle(id, payload),
    onSuccess: (updated) => {
      // Update both list and detail caches
      queryClient.setQueryData(queryKeys.vehicles.detail(id), updated);
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
    },
  });
}

/**
 * Delete a vehicle by UUID.
 * Removes the detail cache entry and invalidates the list.
 */
export function useDeleteVehicle() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id) => vehiclesService.deleteVehicle(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.vehicles.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
    },
  });
}

// ─── Legacy aliases (backwards compatibility) ─────────────────────────────
/** @deprecated Use useVehicles instead. */
export const useVehiclesList = useVehicles;
/** @deprecated Use useCreateVehicle instead. */
export const useCreateVehicleMutation = useCreateVehicle;
/** @deprecated Use useDeleteVehicle instead. */
export const useDeleteVehicleMutation = useDeleteVehicle;
