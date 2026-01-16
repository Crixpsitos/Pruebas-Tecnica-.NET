using System.ComponentModel.DataAnnotations;

namespace BackendPruebaTecnica.DTOs.Locations
{
    public class LocationUpdateDTO
    {
        [Required(ErrorMessage = "El nombre del departamento es obligatorio.")]
        [StringLength(100, ErrorMessage = "El nombre no puede tener más de 100 caracteres.")]
        public string Name { get; set; } = null!;
    }
}
