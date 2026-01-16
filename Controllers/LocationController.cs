using BackendPruebaTecnica.DTOs;
using BackendPruebaTecnica.DTOs.Locations;
using BackendPruebaTecnica.Services;
using Microsoft.AspNetCore.Mvc;

namespace BackendPruebaTecnica.Controllers
{
    [Route("[controller]")]
    [ApiController]
    public class LocationController : ControllerBase
    {
        private readonly LocationService _locationService;

        public LocationController(LocationService locationService)
        {
            _locationService = locationService;
        }

        [HttpGet("countries")]
        public async Task<ActionResult<List<LocationItemDTO>>> GetCountries()
        {
            try
            {
                var countries = await _locationService.GetCountries();
                return Ok(countries);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }

        [HttpGet("departments/{countryId:int}")]
        public async Task<ActionResult<List<LocationItemDTO>>> GetDepartmentsByCountryId(int countryId)
        {
            try
            {
                var departments = await _locationService.GetDepartmentsByCountryId(countryId);
                return Ok(departments);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }

        [HttpGet("municipalities/{departmentId}")]
        public async Task<ActionResult<List<LocationItemDTO>>> GetMunicipalitiesByDepartmentId(int departmentId)
        {
            try
            {
                var municipalities = await _locationService.GetMunicipalitiesByDepartmentId(departmentId);
                return Ok(municipalities);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }

        [HttpGet("detail/{type}/{id}")]
        public async Task<IActionResult> GetDetail(string type, int id)
        {
            try
            {
                var detail = await _locationService.GetDetail(type, id);
                if (detail == null)
                {
                    return NotFound();
                }
                return Ok(detail);
            }
            catch(ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
            
        }

        [HttpPost("country")]
        public async Task<IActionResult> CreateCountry(CountryCreateDTO dto)
        {
            try
            {
                var newCountry = await _locationService.CreateCountryAsync(dto);
                return CreatedAtAction(nameof(GetDetail), new {type="country", id = newCountry.Id }, newCountry);

            }
            catch(InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }

        [HttpPost("department")]
        public async Task<IActionResult> CreateDepartment(DepartmentCreateDTO dto)
        {
            try
            {
                var newDept = await _locationService.CreateDepartmentAsync(dto);
                return CreatedAtAction(nameof(GetDetail), new { type = "department", id = newDept.Id }, newDept);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }

        [HttpPost("municipality")]
        public async Task<IActionResult> CreateMunicipality(MunicipalityCreateDTO dto)
        {
            try
            {
                var newMuni = await _locationService.CreateMunicipalityAsync(dto);
                return CreatedAtAction(nameof(GetDetail), new { type = "municipality", id = newMuni.Id }, newMuni);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }

        [HttpPut("{type}/{id}")]
        public async Task<IActionResult> UpdateLocation(string type, int id, LocationUpdateDTO dto)
        {
            try
            {
                var updated = await _locationService.UpdateLocationAsync(type, id, dto);
                if (!updated)
                {
                    return NotFound();
                }

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }

        [HttpDelete("{type}/{id}")]
        public async Task<IActionResult> DeleteLocation(string type, int id)
        {
            try
            {
                var deleted = await _locationService.DeleteLocationAsync(type, id);
                if (!deleted)
                {
                    return NotFound();
                }

                return NoContent();
            }
            catch(ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Ocurrió un error inesperado", detail = ex.Message });
            }
        }
    }
}
