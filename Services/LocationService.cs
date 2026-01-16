using BackendPruebaTecnica.DTOs.Locations;
using BackendPruebaTecnica.Repositories;

namespace BackendPruebaTecnica.Services
{
    public class LocationService
    {
        private readonly ILocationRepository _locationRepository;

        public LocationService(ILocationRepository locationRepository)
        {
            _locationRepository = locationRepository;
        }

        public async Task<List<LocationItemDTO>> GetCountries()
        {
            return await _locationRepository.GetCountriesAsync();
        }

        public async Task<List<LocationItemDTO>> GetDepartmentsByCountryId(int countryId)
        {
            if (countryId <= 0)
            {
                throw new ArgumentException("El ID del país no es válido.", nameof(countryId));
            }
            return await _locationRepository.GetDepartmentsByCountryIdAsync(countryId);
        }

        public async Task<List<LocationItemDTO>> GetMunicipalitiesByDepartmentId(int departmentId)
        {
            if (departmentId <= 0)
            {
                throw new ArgumentException("El ID del departamento no es válido.", nameof(departmentId));
            }
            return await _locationRepository.GetMunicipalitiesByDepartmentIdAsync(departmentId);
        }

        public async Task<LocationItemDTO?> GetDetail(string type, int id)
        {
            if (id <= 0)
            {
                throw new ArgumentException("El ID no es válido.", nameof(id));
            }

            var allowedTypes = new[] { "country", "department", "municipality" };

            if (!allowedTypes.Contains(type.ToLower()))
            {
                throw new ArgumentException($"El tipo '{type}' no es válido.");
            }

            return await _locationRepository.GetDetailAsync(type, id);


        }

        public async Task<LocationItemDTO> CreateCountryAsync(CountryCreateDTO dto)
        {
            if (await _locationRepository.ExistsCountryAsync(dto.Name.Trim()))
            {
                throw new InvalidOperationException($"El país '{dto.Name}' ya existe en el sistema.");
            }

            return await _locationRepository.CreateCountryAsync(dto);
        }

        public async Task<LocationItemDTO> CreateDepartmentAsync(DepartmentCreateDTO dto)
        {

            if (dto.CountryId <= 0)
                throw new ArgumentException("El ID del país debe ser mayor a 0.");


            var country = await this.GetDetail("country", dto.CountryId);
            if (country is null)
                throw new KeyNotFoundException($"El país con ID {dto.CountryId} no existe.");

            return await _locationRepository.CreateDepartmentAsync(dto);
        }

        public async Task<LocationItemDTO> CreateMunicipalityAsync(MunicipalityCreateDTO dto)
        {

            if (dto.DepartmentId <= 0)
                throw new ArgumentException("El ID del departamento debe ser mayor a 0.");

            var dept = await this.GetDetail("department", dto.DepartmentId);
            if (dept == null)
                throw new KeyNotFoundException($"El departamento con ID {dto.DepartmentId} no existe.");

            return await _locationRepository.CreateMunicipalityAsync(dto);
        }


        public async Task<bool> UpdateLocationAsync(string type, int id, LocationUpdateDTO dto)
        {
            if (id <= 0) throw new ArgumentException("El ID no es válido.");

          
            return type.ToLower() switch
            {
                "country" => await _locationRepository.UpdateCountryAsync(id, dto),
                "department" => await _locationRepository.UpdateDepartmentAsync(id, dto),
                "municipality" => await _locationRepository.UpdateMunicipalityAsync(id, dto),
                _ => throw new ArgumentException("Tipo de ubicación no válido (use country, department, municipality)")
            };
        }


        public async Task<bool> DeleteLocationAsync(string type, int id)
        {
            if (id <= 0) throw new ArgumentException("El ID no es válido.");



            return type.ToLower() switch
            {
                "country" => await _locationRepository.DeleteCountryAsync(id),
                "department" => await _locationRepository.DeleteDepartmentAsync(id),
                "municipality" => await _locationRepository.DeleteMunicipalityAsync(id),
                _ => throw new ArgumentException("Tipo de ubicación no válido")
            };
        }
    }
}
