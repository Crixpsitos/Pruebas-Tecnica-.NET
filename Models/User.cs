using System;
using System.Collections.Generic;

namespace BackendPruebaTecnica.Models;

public partial class User
{
    public long Id { get; set; }

    public string FullName { get; set; } = null!;

    public string Phone { get; set; } = null!;

    public string Address { get; set; } = null!;

    public int MunicipalityId { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual Municipality Municipality { get; set; } = null!;
}
