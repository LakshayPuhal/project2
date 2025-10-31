// Controllers/ScheduleController.cs
using DTOs;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models;


namespace API.Controllers;

[Authorize]
[Route("api/v1/projects/{projectId}/schedule")]
[ApiController]
public class ScheduleController : ControllerBase
{
    private readonly SchedulerService _scheduler;
    private readonly IAuthService _auth;

    public ScheduleController(SchedulerService scheduler, IAuthService auth)
    {
        _scheduler = scheduler;
        _auth = auth;
    }

    [HttpPost]
    public async Task<ActionResult<ScheduleResult>> Post(int projectId, ScheduleInput input)
    {
        var userId = (await _auth.GetUserFromToken(HttpContext))!.Id;
        var result = await _scheduler.ScheduleAsync(userId, projectId, input);
        return Ok(result);
    }
}