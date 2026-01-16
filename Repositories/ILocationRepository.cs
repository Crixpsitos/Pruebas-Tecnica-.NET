using BackendPruebaTecnica.DTOs.Locations;

namespace BackendPruebaTecnica.Repositories
{
    public interface ILocationRepository
    {
        Task<List<LocationItemDTO>> GetCountriesAsync();
        Task<List<LocationItemDTO>> GetDepartmentsByCountryIdAsync(int countryId);
        Task<List<LocationItemDTO>> GetMunicipalitiesByDepartmentIdAsync(int departmentId);
        Task<LocationItemDTO?> GetDetailAsync(string type, int id);

        Task<bool> ExistsCountryAsync(string name);
        Task<bool> ExistsDepartmentAsync(string name, int countryId);
        Task<bool> ExistsMunicipalityAsync(string name, int departmentId);

        Task<LocationItemDTO> CreateCountryAsync(CountryCreateDTO dto);
        Task<LocationItemDTO> CreateDepartmentAsync(DepartmentCreateDTO dto);
        Task<LocationItemDTO> CreateMunicipalityAsync(MunicipalityCreateDTO dto);

        Task<bool> UpdateCountryAsync(int id, LocationUpdateDTO dto);
        Task<bool> UpdateDepartmentAsync(int id, LocationUpdateDTO dto);
        Task<bool> UpdateMunicipalityAsync(int id, LocationUpdateDTO dto);

        Task<bool> DeleteCountryAsync(int id);
        Task<bool> DeleteDepartmentAsync(int id);
        Task<bool> DeleteMunicipalityAsync(int id);
    }
}