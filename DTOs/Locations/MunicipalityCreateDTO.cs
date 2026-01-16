using System.ComponentModel.DataAnnotations;

namespace BackendPruebaTecnica.DTOs.Locations
{
    public class MunicipalityCreateDTO
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = null!;

        [Required]
        public int DepartmentId { get; set; }
    }
}
