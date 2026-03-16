using CoreDesk.Api.Extensions;
using CoreDesk.Application.DTOs.Projects;
using CoreDesk.Application.DTOs.Tasks;
using CoreDesk.Application.Interfaces;
using CoreDesk.Domain.Entities;
using CoreDesk.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CoreDesk.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly CoreDeskDbContext _context;
    private readonly IActivityService _activityService;

    public ProjectsController(CoreDeskDbContext context, IActivityService activityService)
    {
        _context = context;
        _activityService = activityService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var companyId = User.GetCompanyId();

        var projects = await _context.Projects
            .Where(x => x.CompanyId == companyId)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return Ok(projects);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var companyId = User.GetCompanyId();

        var project = await _context.Projects
            .FirstOrDefaultAsync(x => x.Id == id && x.CompanyId == companyId);

        if (project == null)
            return NotFound();

        return Ok(project);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProjectRequest request)
    {
        var companyId = User.GetCompanyId();
        var userId = User.GetUserId();

        var project = new Project
        {
            Name = request.Name,
            Description = request.Description,
            CreatedByUserId = userId,
            CompanyId = companyId
        };

        _context.Projects.Add(project);
        await _context.SaveChangesAsync();

        await _activityService.LogActivityAsync(
            "ProjectCreated",
            $"{User.GetFullName()} created project '{project.Name}'",
            "Project",
            project.Id,
            userId,
            companyId);

        return CreatedAtAction(nameof(GetById), new { id = project.Id }, project);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProjectRequest request)
    {
        var companyId = User.GetCompanyId();

        var project = await _context.Projects
            .FirstOrDefaultAsync(x => x.Id == id && x.CompanyId == companyId);

        if (project == null)
            return NotFound();

        project.Name = request.Name;
        project.Description = request.Description;

        await _context.SaveChangesAsync();

        await _activityService.LogActivityAsync(
            "ProjectUpdated",
            $"{User.GetFullName()} updated project '{project.Name}'",
            "Project",
            project.Id,
            User.GetUserId(),
            companyId);

        return Ok(project);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var companyId = User.GetCompanyId();

        var project = await _context.Projects
            .FirstOrDefaultAsync(x => x.Id == id && x.CompanyId == companyId);

        if (project == null)
            return NotFound();

        _context.Projects.Remove(project);
        await _context.SaveChangesAsync();

        await _activityService.LogActivityAsync(
            "ProjectDeleted",
            $"{User.GetFullName()} deleted project '{project.Name}'",
            "Project",
            project.Id,
            User.GetUserId(),
            companyId);

        return NoContent();
    }

    // Task Endpoints
    [HttpGet("{projectId:guid}/tasks")]
    public async Task<IActionResult> GetTasks(Guid projectId)
    {
        var companyId = User.GetCompanyId();

        var tasks = await _context.Tasks
            .Where(x => x.ProjectId == projectId && x.CompanyId == companyId)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return Ok(tasks);
    }

    [HttpPost("{projectId:guid}/tasks")]
    public async Task<IActionResult> CreateTask(Guid projectId, [FromBody] CreateTaskRequest request)
    {
        var companyId = User.GetCompanyId();
        var userId = User.GetUserId();

        var projectExists = await _context.Projects.AnyAsync(p => p.Id == projectId && p.CompanyId == companyId);
        if (!projectExists)
            return NotFound("Project not found");

        var task = new TaskItem
        {
            Title = request.Title,
            Description = request.Description,
            Status = request.Status,
            Priority = request.Priority,
            DueDate = request.DueDate,
            ProjectId = projectId,
            CreatedByUserId = userId,
            CompanyId = companyId
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        await _activityService.LogActivityAsync(
            "TaskCreated",
            $"{User.GetFullName()} created task '{task.Title}' in project",
            "Task",
            task.Id,
            userId,
            companyId);

        return Ok(task);
    }
}