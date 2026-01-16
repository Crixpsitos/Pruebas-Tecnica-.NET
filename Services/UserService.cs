using BackendPruebaTecnica.DTOs.Users;
using BackendPruebaTecnica.Repositories;
using Npgsql;

namespace BackendPruebaTecnica.Services
{
    public class UserService
    {
        private readonly IUserRepository _userRepository;

        public UserService(IUserRepository userRepository)
        {
            _userRepository = userRepository;
        }

        public async Task<List<UserResponseDTO>> GetAllUsersAsync() { 
            return await _userRepository.GetAllAsync();
        }
        
        public async Task<UserResponseDTO?> GetById(int id)
        {
            if (id <= 0)
            {
                throw new ArgumentException("El identificador debe ser un número entero positivo.");
            }
            return await _userRepository.GetByIdAsync(id);
        }

        public async Task<UserResponseDTO?> CreateUserAsync(UserCreateDTO userCreateDTO)
        {
            try
            {
                return await _userRepository.CreateAsync(userCreateDTO);
            }
            catch (Exception ex) when (ex.InnerException is PostgresException pgEx && pgEx.SqlState == "P0001")
            {
                throw new ArgumentException(pgEx.MessageText);
            }
        }

        public async Task<UserResponseDTO?> UpdateUserAsync(int userId, UserUpdateDTO userUpdateDTO)
        {
            if (userId <= 0)
            {
                throw new ArgumentException("El identificador debe ser un número entero positivo.");
            }

            var existingUser = await _userRepository.GetByIdAsync(userId);
            if (existingUser is null)
            {
                throw new KeyNotFoundException("Usuario no encontrado.");
            }
            
            try
            {
                return await _userRepository.UpdateAsync(userId, userUpdateDTO);
            }
            catch (Exception ex) when (ex.InnerException is PostgresException pgEx && pgEx.SqlState == "P0001")
            {
                throw new ArgumentException(pgEx.MessageText);
            }
        }

        public async Task DeleteUserAsync(int id)
        {
            if (id <= 0)
            {
                throw new ArgumentException("El identificador debe ser un número entero positivo.");
            }

            var existingUser = await _userRepository.GetByIdAsync(id);
            if (existingUser is null)
            {
                throw new KeyNotFoundException("Usuario no encontrado.");
            }
            try
            {
                await _userRepository.DeleteAsync(id);
            }
            catch (Exception ex) when (ex.InnerException is PostgresException pgEx && pgEx.SqlState == "P0001")
            {
                throw new ArgumentException(pgEx.MessageText);
            }
        }

        public async Task<List<UserResponseDTO>> SearchUser(UserFiltersDTO filters)
        {
            return await _userRepository.SearchAsync(filters);
        }
    }
}