
using API.Data;
using DTOs;
using Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

[Authorize]
[Route("api")]
[ApiController]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IAuthService _auth;

    public TasksController(AppDbContext db, IAuthService auth)
    {
        _db = db;
        _auth = auth;
    }

    private async Task<int> GetUserId() => (await _auth.GetUserFromToken(HttpContext))!.Id;

    [HttpPost("projects/{projectId}/tasks")]
    public async Task<ActionResult<TaskDto>> Create(int projectId, CreateTaskDto dto)
    {
        var userId = await GetUserId();
        var project = await _db.Projects.FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId);
        if (project == null) return NotFound("Project not found.");

        var task = new TaskItem
        {
            Title = dto.Title,
            DueDate = dto.DueDate,
            ProjectId = projectId
        };

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();

        return Ok(new TaskDto(task.Id, task.Title, task.DueDate, task.IsCompleted));
    }

    [HttpPut("tasks/{taskId}")]
    public async Task<ActionResult<TaskDto>> Update(int taskId, UpdateTaskDto dto)
    {
        var userId = await GetUserId();
        var task = await _db.Tasks
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == taskId && t.Project.UserId == userId);

        if (task == null) return NotFound();

        if (dto.Title != null) task.Title = dto.Title;
        if (dto.DueDate.HasValue) task.DueDate = dto.DueDate;
        if (dto.IsCompleted.HasValue) task.IsCompleted = dto.IsCompleted.Value;

        await _db.SaveChangesAsync();
        return Ok(new TaskDto(task.Id, task.Title, task.DueDate, task.IsCompleted));
    }

    [HttpDelete("tasks/{taskId}")]
    public async Task<IActionResult> Delete(int taskId)
    {
        var userId = await GetUserId();
        var task = await _db.Tasks
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == taskId && t.Project.UserId == userId);

        if (task == null) return NotFound();

        _db.Tasks.Remove(task);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}