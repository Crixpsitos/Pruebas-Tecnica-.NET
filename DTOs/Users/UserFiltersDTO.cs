namespace BackendPruebaTecnica.DTOs.Users
{
    public class UserFiltersDTO
    {
     
            public string? SearchTerm { get; set; }

            public int? CountryId { get; set; }     
            public int? DepartmentId { get; set; }  
            public int? MunicipalityId { get; set; }

            public DateTime? FromDate { get; set; }
            public DateTime? ToDate { get; set; }
        
    }
}
