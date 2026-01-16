export type Id = number | string

export type ItemDTO = {
  id?: Id
  name?: string
}

export type LocationItemDTO = {
  id?: Id
  name?: string | null
}

export type UserResponseDTO = {
  id?: Id
  fullName?: string
  phone?: string
  address?: string
  municipality?: ItemDTO
  department?: ItemDTO
  country?: ItemDTO
  createdAt?: string
  score?: number | string | null
}

export type SearchUsersResponseDTO = {
  message?: string
  users: UserResponseDTO[]
}

export type UserCreateDTO = {
  full_name: string
  phone?: string
  address: string
  municipalityId?: Id
}

export type UserUpdateDTO = {
  full_name: string
  phone?: string
  address: string
  municipalityId?: Id
}

export type CountryCreateDTO = {
  name?: string
}

export type DepartmentCreateDTO = {
  name?: string
  countryId?: Id
}

export type MunicipalityCreateDTO = {
  name: string
  departmentId: Id
}

export type LocationUpdateDTO = {
  name: string
}
