using System;
using System.Collections.Generic;

namespace BackendPruebaTecnica.Models;

public partial class Department
{
    public short Id { get; set; }

    public short CountryId { get; set; }

    public string Name { get; set; } = null!;

    public virtual Country Country { get; set; } = null!;

    public virtual ICollection<Municipality> Municipalities { get; set; } = new List<Municipality>();
}
