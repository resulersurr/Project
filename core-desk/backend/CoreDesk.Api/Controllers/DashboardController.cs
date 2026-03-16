using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CoreDesk.Infrastructure.Persistence;
using CoreDesk.Api.Extensions;

namespace CoreDesk.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly CoreDeskDbContext _context;

    public DashboardController(CoreDeskDbContext context)
    {
        _context = context;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var companyId = User.GetCompanyId();

        var totalTasks = await _context.Tasks
            .Where(t => t.CompanyId == companyId)
            .CountAsync();

        var completedTasks = await _context.Tasks
            .Where(t => t.CompanyId == companyId && t.Status == "Done")
            .CountAsync();

        var inProgressTasks = await _context.Tasks
            .Where(t => t.CompanyId == companyId && t.Status == "InProgress")
            .CountAsync();

        var activeProjects = await _context.Projects
            .Where(p => p.CompanyId == companyId)
            .CountAsync();

        var overdueTasks = await _context.Tasks
            .Where(t => t.CompanyId == companyId && t.Status != "Done" && t.DueDate < DateTime.UtcNow)
            .CountAsync();

        return Ok(new
        {
            totalTasks,
            completedTasks,
            inProgressTasks,
            activeProjects,
            overdueTasks
        });
    }
}
