using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Models;

public class TaskItem
{
    public int Id { get; set; }

    [Required, StringLength(100)]
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }
    public DateTime? DueDate { get; set; }
    public bool IsCompleted { get; set; } = false;

    // Project relation
    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;

    // Optional: assigned user
    public int? UserId { get; set; }
    public User? User { get; set; }
}
