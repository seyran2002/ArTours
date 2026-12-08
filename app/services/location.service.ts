import { useApiClient } from './api'
import type { Location } from '~/types/location'
import type { Tour } from '~/types/tour'

export function useLocationService() {
  const api = useApiClient()

  return {
    async getLocations(): Promise<Location[]> {
      return api.get<Location[]>('locations')
    },

    async getLocation(id: string): Promise<Location> {
      return api.get<Location>(`locations/${id}`)
    },

    async getLocationTours(id: string): Promise<Tour[]> {
      return api.get<Tour[]>(`locations/${id}/tours`)
    },

    async getLocationsCount(): Promise<{ count: number }> {
      return api.get<{ count: number }>('locations/count')
    },

    async createLocation(formData: FormData): Promise<Location> {
      return api.post<Location>('locations', formData)
    },

    async updateLocation(id: string, formData: FormData): Promise<Location> {
      return api.patch<Location>(`locations/${id}`, formData)
    },

    async deleteLocation(id: string): Promise<void> {
      return api.delete(`locations/${id}`)
    },
  }
}
