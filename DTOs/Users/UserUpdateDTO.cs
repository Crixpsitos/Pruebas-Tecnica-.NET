using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace BackendPruebaTecnica.DTOs.Users
{
    public class UserUpdateDTO
    {

        [JsonPropertyName("full_name")]
        [Required(ErrorMessage = "El nombre completo es obligatorio")]
        public string FullName { get; set; } = string.Empty;

        [JsonPropertyName("phone")]
        [Phone(ErrorMessage = "El número de teléfono no es válido")]
        public string Phone { get; set; } = string.Empty;

        [Required(ErrorMessage = "El municipio es obligatorio")]

        [JsonPropertyName("address")]
        public string Address { get; set; } = string.Empty;
        [JsonPropertyName("municipalityId")]
        [Range(1, int.MaxValue, ErrorMessage = "Debes seleccionar un municipio válido")]
        public int MunicipalityId { get; set; }
    }
}
