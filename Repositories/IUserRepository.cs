using BackendPruebaTecnica.DTOs.Users;

namespace BackendPruebaTecnica.Repositories
{
    public interface IUserRepository
    {
        Task<List<UserResponseDTO>> GetAllAsync();
        Task<UserResponseDTO?> GetByIdAsync(int id);
        Task<UserResponseDTO?> CreateAsync(UserCreateDTO user);
        Task<UserResponseDTO?> UpdateAsync(int id, UserUpdateDTO user);
        Task DeleteAsync(int id);
        Task<List<UserResponseDTO>> SearchAsync(UserFiltersDTO filters);
    }
}
