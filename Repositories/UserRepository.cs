using BackendPruebaTecnica.DTOs.Users;
using BackendPruebaTecnica.Models;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace BackendPruebaTecnica.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly PruebaTecnicaCoinkContext _context;

        public UserRepository(PruebaTecnicaCoinkContext context)
        {
            _context = context;
        }

        public async Task<List<UserResponseDTO>> GetAllAsync()
        {
            return await _context.Database
                .SqlQuery<UserResponseDTO>($"SELECT * FROM get_all_users()")
                .ToListAsync();
        }

        public async Task<UserResponseDTO?> GetByIdAsync(int id)
        {
            return await _context.Database
                .SqlQuery<UserResponseDTO>($"SELECT * FROM get_user_by_id({id})")
                .FirstOrDefaultAsync();
        }

        public async Task<UserResponseDTO?> CreateAsync(UserCreateDTO user)
        {
            var fullNameParam = new NpgsqlParameter("full_name", user.FullName);
            var phoneParam = new NpgsqlParameter("phone", user.Phone);
            var addressParam = new NpgsqlParameter("address", user.Address);
            var municipalityIdParam = new NpgsqlParameter("municipality_id", user.MunicipalityId);

            return await _context.Database
                .SqlQuery<UserResponseDTO>($"SELECT * FROM create_user_and_return({fullNameParam}, {phoneParam}, {addressParam}, {municipalityIdParam})")
                .FirstOrDefaultAsync();
        }

        public async Task<UserResponseDTO?> UpdateAsync(int id, UserUpdateDTO user)
        {
            var idParam = new NpgsqlParameter("user_id", id);
            var fullNameParam = new NpgsqlParameter("full_name", user.FullName);
            var phoneParam = new NpgsqlParameter("phone", user.Phone);
            var addressParam = new NpgsqlParameter("address", user.Address);
            var municipalityIdParam = new NpgsqlParameter("municipality_id", user.MunicipalityId);

            return await _context.Database
                .SqlQuery<UserResponseDTO>($"SELECT * FROM update_user_and_return({idParam}, {fullNameParam}, {phoneParam}, {addressParam}, {municipalityIdParam})")
                .FirstOrDefaultAsync();
        }

        public async Task DeleteAsync(int id)
        {
            await _context.Database.ExecuteSqlRawAsync("CALL delete_user({0})", id);
        }

        public async Task<List<UserResponseDTO>> SearchAsync(UserFiltersDTO filters)
        {
            var pTerm = new NpgsqlParameter("term", (object?)filters.SearchTerm ?? DBNull.Value);
            var pCountry = new NpgsqlParameter("country", (object?)filters.CountryId ?? DBNull.Value);
            var pDept = new NpgsqlParameter("dept", (object?)filters.DepartmentId ?? DBNull.Value);
            var pMuni = new NpgsqlParameter("muni", (object?)filters.MunicipalityId ?? DBNull.Value);
            var pFrom = new NpgsqlParameter("from", (object?)filters.FromDate ?? DBNull.Value);
            var pTo = new NpgsqlParameter("to", (object?)filters.ToDate ?? DBNull.Value);

            return await _context.Database
                .SqlQuery<UserResponseDTO>($@"
            SELECT * FROM search_users(
                {pTerm}, 
                {pCountry},
                {pDept},
                {pMuni}, 
                {pFrom}, 
                {pTo}
            )")
                .ToListAsync();
        }
    }
}
