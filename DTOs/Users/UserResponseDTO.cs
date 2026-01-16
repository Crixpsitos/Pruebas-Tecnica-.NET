using System.Text.Json;
using System.Text.Json.Serialization;

namespace BackendPruebaTecnica.DTOs.Users
{
    public class UserResponseDTO
    {
        private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

        
        public int Id { get; set; } 
        public string FullName { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;

        [JsonPropertyName("address")]
        public string Address { get; set; } = string.Empty;

        [JsonIgnore]
        public string MunicipalityJson { get; set; } = string.Empty;
        [JsonPropertyName("municipality")] 
        public ItemDTO? Municipality => Deserialize(MunicipalityJson);

        [JsonIgnore]
        public string DepartmentJson { get; set; } = string.Empty;

        [JsonPropertyName("department")]
        public ItemDTO? Department => Deserialize(DepartmentJson);

        [JsonIgnore]
        public string CountryJson { get; set; } = string.Empty;

        [JsonPropertyName("country")]
        public ItemDTO? Country => Deserialize(CountryJson);

        public DateTime CreatedAt { get; set; }
        public float? Score { get; set; } = 0.0f;

        private static ItemDTO? Deserialize(string json)
        {
            if (string.IsNullOrEmpty(json)) return null;
            return JsonSerializer.Deserialize<ItemDTO>(json, _jsonOptions);
        }
    }
}
