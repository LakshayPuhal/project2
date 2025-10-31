using DTOs;

using Models;

namespace API.Services;

public interface IProjectService
{
    Task<List<ProjectDto>> GetUserProjectsAsync(int userId);
    Task<ProjectDto> CreateProjectAsync(int userId, CreateProjectDto dto);
    Task<ProjectDto?> GetProjectWithTasksAsync(int userId, int projectId);
    Task DeleteProjectAsync(int userId, int projectId);
}