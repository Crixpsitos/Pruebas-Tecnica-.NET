using Microsoft.AspNetCore.Mvc;
using BackendPruebaTecnica.DTOs.Users;
using BackendPruebaTecnica.Services;

namespace BackendPruebaTecnica.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly UserService _userService;

        public UsersController(UserService userService)
        {
            _userService = userService;
        }

        [HttpGet]
        public async Task<IEnumerable<UserResponseDTO>> GetUsers()
        {
            return await _userService.GetAllUsersAsync();
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<UserResponseDTO>> GetUserById(int id)
        {
            try
            {
                var user = await _userService.GetById(id);
                if (user is null)
                {
                    return NotFound();
                }
                return Ok(user);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult<UserResponseDTO>> Create(UserCreateDTO user)
        {
            try
            {
                var newUser = await _userService.CreateUserAsync(user);
                return Ok(new { message = "Usuario creado exitosamente", user = newUser });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado.", message = ex.Message });
            }
        }

        [HttpPut("{id:int}")]
        public async Task<ActionResult<UserResponseDTO>> UpdateUser(int id, [FromBody] UserUpdateDTO user)
        {
            try
            {
                var updatedUser = await _userService.UpdateUserAsync(id, user);
                return Ok(new { message = "El usuario actualizado exitosamente", user = updatedUser });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrio un error inesperado", detail = ex.Message });
            }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                await _userService.DeleteUserAsync(id);
                return Ok(new { success = true, message = "Usuario eliminado correctamente" });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }

        [HttpGet("search")]
        public async Task<IActionResult> search([FromQuery] UserFiltersDTO filters)
        {
            try
            {
                var users = await _userService.SearchUser(filters);
                return Ok(new { message = $"se encontraron {users.Count} resultados", users });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }
    }
}

