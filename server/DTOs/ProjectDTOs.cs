namespace DTOs;

public record CreateProjectDto(string Title, string? Description);
public record ProjectDto(int Id, string Title, string? Description, DateTime CreatedAt, List<TaskDto> Tasks);