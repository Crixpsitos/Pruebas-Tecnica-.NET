using BackendPruebaTecnica.DTOs.Locations;
using BackendPruebaTecnica.Models;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace BackendPruebaTecnica.Repositories
{
    public class LocationRepository : ILocationRepository
    {
        private readonly PruebaTecnicaCoinkContext _context;

        public LocationRepository(PruebaTecnicaCoinkContext context)
        {
            _context = context;
        }

        public async Task<List<LocationItemDTO>> GetCountriesAsync()
        {
            return await _context.Database
                .SqlQuery<LocationItemDTO>($"SELECT * FROM sp_get_locations('country')")
                .ToListAsync();
        }

        public async Task<List<LocationItemDTO>> GetDepartmentsByCountryIdAsync(int countryId)
        {
            var countryIdParam = new NpgsqlParameter("_parent_id", countryId);
            return await _context.Database
                .SqlQuery<LocationItemDTO>($"SELECT * FROM sp_get_locations('department', {countryIdParam})")
                .ToListAsync();
        }

        public async Task<List<LocationItemDTO>> GetMunicipalitiesByDepartmentIdAsync(int departmentId)
        {
            var departmentIdParam = new NpgsqlParameter("_parent_id", departmentId);
            return await _context.Database
                .SqlQuery<LocationItemDTO>($"SELECT * FROM sp_get_locations('municipality', {departmentIdParam})")
                .ToListAsync();
        }

        public async Task<LocationItemDTO?> GetDetailAsync(string type, int id)
        {
            var typeParam = new NpgsqlParameter("_type", type);
            var idParam = new NpgsqlParameter("_id", id);

            return await _context.Database
                .SqlQuery<LocationItemDTO>($"SELECT * FROM sp_get_detail_location({typeParam}, {idParam})")
                .FirstOrDefaultAsync();
        }



    public async Task<LocationItemDTO> CreateCountryAsync(CountryCreateDTO dto)
    {
        var entity = new Country { Name = dto.Name }; 
        _context.Countries.Add(entity);
        await _context.SaveChangesAsync();
        return new LocationItemDTO { Id = entity.Id, Name = entity.Name };
    }

    public async Task<LocationItemDTO> CreateDepartmentAsync(DepartmentCreateDTO dto)
    {
    
        var entity = new Department 
        { 
            Name = dto.Name, 
            CountryId = (short)dto.CountryId

        };
        _context.Departments.Add(entity);
        await _context.SaveChangesAsync();
        return new LocationItemDTO { Id = entity.Id, Name = entity.Name };
    }

    public async Task<LocationItemDTO> CreateMunicipalityAsync(MunicipalityCreateDTO dto)
    {
        var entity = new Municipality 
        { 
            Name = dto.Name, 
            DepartmentId = (short)dto.DepartmentId

        };
        _context.Municipalities.Add(entity);
        await _context.SaveChangesAsync();
        return new LocationItemDTO { Id = entity.Id, Name = entity.Name };
    }


    public async Task<bool> UpdateCountryAsync(int id, LocationUpdateDTO dto) 
        => await UpdateEntityNameAsync<Country>(id, dto.Name);

    public async Task<bool> UpdateDepartmentAsync(int id, LocationUpdateDTO dto) 
        => await UpdateEntityNameAsync<Department>(id, dto.Name);

    public async Task<bool> UpdateMunicipalityAsync(int id, LocationUpdateDTO dto) 
        => await UpdateEntityNameAsync<Municipality>(id, dto.Name);


    public async Task<bool> DeleteCountryAsync(int id) 
        => await DeleteEntityAsync<Country>(id);

    public async Task<bool> DeleteDepartmentAsync(int id) 
        => await DeleteEntityAsync<Department>(id);

    public async Task<bool> DeleteMunicipalityAsync(int id) 
        => await DeleteEntityAsync<Municipality>(id);

        public async Task<bool> ExistsCountryAsync(string name)
{
    return await _context.Countries
        .AnyAsync(c => c.Name.ToLower() == name.ToLower());
}

public async Task<bool> ExistsDepartmentAsync(string name, int countryId)
{

    return await _context.Departments
        .AnyAsync(d => d.Name.ToLower() == name.ToLower() && d.CountryId == countryId);
}

public async Task<bool> ExistsMunicipalityAsync(string name, int departmentId)
{
   
    return await _context.Municipalities
        .AnyAsync(m => m.Name.ToLower() == name.ToLower() && m.DepartmentId == departmentId);
}

   
    private async Task<bool> DeleteEntityAsync<T>(int id) where T : class
    {
        var entity = await _context.Set<T>().FindAsync(id);
        if (entity == null) return false;

        _context.Set<T>().Remove(entity);
        await _context.SaveChangesAsync();
        return true;
    }


    private async Task<bool> UpdateEntityNameAsync<T>(int id, string newName) where T : class
    {
        var entity = await _context.Set<T>().FindAsync(id);
        if (entity == null) return false;

       
        var property = typeof(T).GetProperty("Name");
        if (property != null && property.CanWrite)
        {
            property.SetValue(entity, newName);
            await _context.SaveChangesAsync();
            return true;
        }
        return false; 
    }

    


}
    }
