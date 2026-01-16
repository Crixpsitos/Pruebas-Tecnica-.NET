import { apiFetch, toQueryString } from './client'
import type {
  CountryCreateDTO,
  DepartmentCreateDTO,
  LocationItemDTO,
  LocationUpdateDTO,
  MunicipalityCreateDTO,
  SearchUsersResponseDTO,
  UserCreateDTO,
  UserResponseDTO,
  UserUpdateDTO,
  Id,
} from './types'

export const api = {
  getUsers: (signal?: AbortSignal) => apiFetch<UserResponseDTO[]>('/api/users', { signal }),
  getUser: (id: Id, signal?: AbortSignal) => apiFetch<UserResponseDTO>(`/api/users/${id}`, { signal }),
  createUser: (payload: UserCreateDTO, signal?: AbortSignal) =>
    apiFetch<UserResponseDTO>('/api/users', { method: 'POST', body: JSON.stringify(payload), signal }),
  updateUser: (id: Id, payload: UserUpdateDTO, signal?: AbortSignal) =>
    apiFetch<UserResponseDTO>(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(payload), signal }),
  deleteUser: (id: Id, signal?: AbortSignal) => apiFetch<void>(`/api/users/${id}`, { method: 'DELETE', signal }),

  searchUsers: (
    filters: {
      SearchTerm?: string
      CountryId?: Id
      DepartmentId?: Id
      MunicipalityId?: Id
      FromDate?: string
      ToDate?: string
    },
    signal?: AbortSignal,
  ) => {
    const qs = toQueryString({
      SearchTerm: filters.SearchTerm,
      CountryId: filters.CountryId as any,
      DepartmentId: filters.DepartmentId as any,
      MunicipalityId: filters.MunicipalityId as any,
      FromDate: filters.FromDate,
      ToDate: filters.ToDate,
    })

    return apiFetch<SearchUsersResponseDTO>(`/api/users/search${qs}`, { signal })
  },
  getCountries: (signal?: AbortSignal) => apiFetch<LocationItemDTO[]>('/api/location/countries', { signal }),
  getDepartments: (countryId: Id, signal?: AbortSignal) =>
    apiFetch<LocationItemDTO[]>(`/api/location/departments/${countryId}`, { signal }),
  getMunicipalities: (departmentId: Id, signal?: AbortSignal) =>
    apiFetch<LocationItemDTO[]>(`/api/location/municipalities/${departmentId}`, { signal }),
  createCountry: (payload: CountryCreateDTO, signal?: AbortSignal) =>
    apiFetch<void>('/api/location/country', { method: 'POST', body: JSON.stringify(payload), signal }),
  createDepartment: (payload: DepartmentCreateDTO, signal?: AbortSignal) =>
    apiFetch<void>('/api/location/department', { method: 'POST', body: JSON.stringify(payload), signal }),
  createMunicipality: (payload: MunicipalityCreateDTO, signal?: AbortSignal) =>
    apiFetch<void>('/api/location/municipality', { method: 'POST', body: JSON.stringify(payload), signal }),
  updateLocation: (type: string, id: Id, payload: LocationUpdateDTO, signal?: AbortSignal) =>
    apiFetch<void>(`/api/location/${type}/${id}`, { method: 'PUT', body: JSON.stringify(payload), signal }),
  deleteLocation: (type: string, id: Id, signal?: AbortSignal) =>
    apiFetch<void>(`/api/location/${type}/${id}`, { method: 'DELETE', signal }),
}
