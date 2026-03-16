using CoreDesk.Api.Extensions;
using CoreDesk.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CoreDesk.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class ActivitiesController : ControllerBase
{
    private readonly CoreDeskDbContext _context;

    public ActivitiesController(CoreDeskDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetRecent()
    {
        var companyId = User.GetCompanyId();

        var activities = await _context.Activities
            .Where(x => x.CompanyId == companyId)
            .OrderByDescending(x => x.CreatedAt)
            .Take(10)
            .Select(x => new
            {
                x.Message,
                x.CreatedAt,
                UserName = _context.Users
                    .Where(u => u.Id == x.UserId)
                    .Select(u => u.FullName)
                    .FirstOrDefault()
            })
            .ToListAsync();

        return Ok(activities);
    }
}
