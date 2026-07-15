/**
 * Vehicles Service
 *
 * EV profile CRUD for the authenticated user.
 *
 * Route mapping (base: /api/v1):
 *   POST   /vehicles        → createVehicle()
 *   GET    /vehicles        → listVehicles()
 *   GET    /vehicles/{id}   → getVehicle()
 *   PUT    /vehicles/{id}   → updateVehicle()
 *   DELETE /vehicles/{id}   → deleteVehicle()
 *
 * All routes require JWT authentication.
 * GET/PUT/DELETE /{id} enforce ownership (403 for non-owners unless ADMIN).
 */

import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { VehicleCreate, VehicleResponse, VehicleUpdate, VehicleCatalogResponse } from '@/types';

export const vehiclesService = {
  /** Public catalog of EV models for browsing. */
  async listCatalog(): Promise<VehicleCatalogResponse[]> {
    return apiGet<VehicleCatalogResponse[]>('/vehicles/catalog');
  },

  /** Public catalog item details. */
  async getCatalogVehicle(id: string): Promise<VehicleCatalogResponse> {
    return apiGet<VehicleCatalogResponse>(`/vehicles/catalog/${id}`);
  },

  /** List all EV profiles registered to the current user. */
  async listVehicles(): Promise<VehicleResponse[]> {
    return apiGet<VehicleResponse[]>('/vehicles');
  },

  /**
   * Get a single vehicle by UUID.
   * Throws ForbiddenError if the vehicle belongs to another user.
   */
  async getVehicle(id: string): Promise<VehicleResponse> {
    return apiGet<VehicleResponse>(`/vehicles/${id}`);
  },

  /**
   * Register a new EV profile.
   *
   * VIN must be exactly 17 characters if provided.
   * Duplicate VINs return a 400 ConflictError.
   */
  async createVehicle(payload: VehicleCreate): Promise<VehicleResponse> {
    return apiPost<VehicleResponse>('/vehicles', payload);
  },

  /**
   * Partially update a registered vehicle profile.
   * Only the fields provided will be changed.
   */
  async updateVehicle(
    id: string,
    payload: VehicleUpdate,
  ): Promise<VehicleResponse> {
    return apiPut<VehicleResponse>(`/vehicles/${id}`, payload);
  },

  /** Permanently delete a vehicle profile by UUID. */
  async deleteVehicle(id: string): Promise<void> {
    return apiDelete(`/vehicles/${id}`);
  },
};
