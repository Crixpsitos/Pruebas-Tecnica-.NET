using System;
using System.Collections.Generic;

namespace BackendPruebaTecnica.Models;

public partial class Municipality
{
    public int Id { get; set; }

    public short DepartmentId { get; set; }

    public string Name { get; set; } = null!;

    public virtual Department Department { get; set; } = null!;

    public virtual ICollection<User> Users { get; set; } = new List<User>();
}
