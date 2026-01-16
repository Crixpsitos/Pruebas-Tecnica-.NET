using System;
using System.Collections.Generic;

namespace BackendPruebaTecnica.Models;

public partial class Country
{
    public short Id { get; set; }

    public string Name { get; set; } = null!;

    public virtual ICollection<Department> Departments { get; set; } = new List<Department>();
}
