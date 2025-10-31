using DTOs;

using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models;


namespace API.Controllers;

[Authorize]
[Route("api/projects")]
[ApiController]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _service;
    private readonly IAuthService _auth;

    public ProjectsController(IProjectService service, IAuthService auth)
    {
        _service = service;
        _auth = auth;
    }

    private async Task<int> GetUserId() => (await _auth.GetUserFromToken(HttpContext))!.Id;

    [HttpGet]
    public async Task<ActionResult<List<ProjectDto>>> Get()
        => Ok(await _service.GetUserProjectsAsync(await GetUserId()));

    [HttpPost]
    public async Task<ActionResult<ProjectDto>> Create(CreateProjectDto dto)
        => Ok(await _service.CreateProjectAsync(await GetUserId(), dto));

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectDto>> Get(int id)
    {
        var proj = await _service.GetProjectWithTasksAsync(await GetUserId(), id);
        return proj == null ? NotFound() : Ok(proj);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteProjectAsync(await GetUserId(), id);
        return NoContent();
    }
}