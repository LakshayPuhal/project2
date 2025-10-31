using DTOs;
// Services/ProjectService.cs
using API.Data;

using Models;
using Microsoft.EntityFrameworkCore;

namespace API.Services;

public class ProjectService : IProjectService
{
    private readonly AppDbContext _db;

    public ProjectService(AppDbContext db) => _db = db;

    public async Task<List<ProjectDto>> GetUserProjectsAsync(int userId)
    {
        return await _db.Projects
            .Where(p => p.UserId == userId)
            .Select(p => new ProjectDto(
                p.Id,
                p.Title,
                p.Description,
                p.CreatedAt,
                p.Tasks.Select(t => new TaskDto(t.Id, t.Title, t.DueDate, t.IsCompleted)).ToList()))
            .ToListAsync();
    }

    public async Task<ProjectDto> CreateProjectAsync(int userId, CreateProjectDto dto)
    {
        var project = new Project
        {
            Title = dto.Title,
            Description = dto.Description,
            UserId = userId
        };

        _db.Projects.Add(project);
        await _db.SaveChangesAsync();

        return new ProjectDto(project.Id, project.Title, project.Description, project.CreatedAt, new());
    }

    public async Task<ProjectDto?> GetProjectWithTasksAsync(int userId, int projectId)
    {
        return await _db.Projects
            .Where(p => p.Id == projectId && p.UserId == userId)
            .Select(p => new ProjectDto(
                p.Id,
                p.Title,
                p.Description,
                p.CreatedAt,
                p.Tasks.Select(t => new TaskDto(t.Id, t.Title, t.DueDate, t.IsCompleted)).ToList()))
            .FirstOrDefaultAsync();
    }

    public async Task DeleteProjectAsync(int userId, int projectId)
    {
        var project = await _db.Projects
            .FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId);

        if (project == null) throw new KeyNotFoundException("Project not found.");

        _db.Projects.Remove(project);
        await _db.SaveChangesAsync();
    }
}