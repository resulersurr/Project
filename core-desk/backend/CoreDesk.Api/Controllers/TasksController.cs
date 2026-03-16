using CoreDesk.Api.Extensions;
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
public class TasksController : ControllerBase
{
    private readonly CoreDeskDbContext _context;
    private readonly IActivityService _activityService;

    public TasksController(CoreDeskDbContext context, IActivityService activityService)
    {
        _context = context;
        _activityService = activityService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var companyId = User.GetCompanyId();

        var tasks = await _context.Tasks
            .Where(x => x.CompanyId == companyId)
            .Select(t => new {
                t.Id,
                t.Title,
                t.Description,
                t.Status,
                t.Priority,
                t.DueDate,
                t.ProjectId,
                t.CreatedAt,
                t.AssignedUserId,
                AssignedUserFullName = _context.Users
                    .Where(u => u.Id == t.AssignedUserId)
                    .Select(u => u.FullName)
                    .FirstOrDefault()
            })
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return Ok(tasks);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var companyId = User.GetCompanyId();

        var task = await _context.Tasks
            .FirstOrDefaultAsync(x => x.Id == id && x.CompanyId == companyId);

        if (task == null)
            return NotFound();

        return Ok(task);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTaskRequest request)
    {
        var companyId = User.GetCompanyId();
        var userId = User.GetUserId();

        var task = new TaskItem
        {
            Title = request.Title,
            Description = request.Description,
            Status = request.Status,
            Priority = request.Priority,
            DueDate = request.DueDate,
            ProjectId = request.ProjectId,
            CreatedByUserId = userId,
            CompanyId = companyId
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        await _activityService.LogActivityAsync(
            "TaskCreated",
            $"{User.GetFullName()} created task '{task.Title}'",
            "Task",
            task.Id,
            userId,
            companyId);

        return CreatedAtAction(nameof(GetById), new { id = task.Id }, task);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTaskRequest request)
    {
        var companyId = User.GetCompanyId();
        var userId = User.GetUserId();

        var task = await _context.Tasks
            .FirstOrDefaultAsync(x => x.Id == id && x.CompanyId == companyId);

        if (task == null)
            return NotFound();

        var oldStatus = task.Status;
        task.Title = request.Title;
        task.Description = request.Description;
        task.Status = request.Status;
        task.Priority = request.Priority;
        task.DueDate = request.DueDate;

        await _context.SaveChangesAsync();

        if (oldStatus != request.Status)
        {
            await _activityService.LogActivityAsync(
                "TaskMoved",
                $"{User.GetFullName()} moved task '{task.Title}' to {request.Status}",
                "Task",
                task.Id,
                userId,
                companyId);
        }
        else
        {
            await _activityService.LogActivityAsync(
                "TaskUpdated",
                $"{User.GetFullName()} updated task '{task.Title}'",
                "Task",
                task.Id,
                userId,
                companyId);
        }

        return Ok(task);
    }

    [HttpPatch("{id:guid}/assign")]
    public async Task<IActionResult> Assign(Guid id, [FromBody] AssignTaskRequest request)
    {
        var companyId = User.GetCompanyId();
        var userId = User.GetUserId();

        var task = await _context.Tasks
            .FirstOrDefaultAsync(x => x.Id == id && x.CompanyId == companyId);

        if (task == null)
            return NotFound();

        User? assignedUser = null;
        if (request.UserId.HasValue)
        {
            assignedUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == request.UserId.Value && u.CompanyId == companyId);
            
            if (assignedUser == null)
                return BadRequest("User not found");
        }

        task.AssignedUserId = request.UserId;
        await _context.SaveChangesAsync();

        var assignedUserName = assignedUser?.FullName ?? "Unassigned";
        
        await _activityService.LogActivityAsync(
            "TaskAssigned",
            $"{User.GetFullName()} assigned task '{task.Title}' to {assignedUserName}",
            "Task",
            task.Id,
            userId,
            companyId);

        return Ok(task);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var companyId = User.GetCompanyId();

        var task = await _context.Tasks
            .FirstOrDefaultAsync(x => x.Id == id && x.CompanyId == companyId);

        if (task == null)
            return NotFound();

        var taskTitle = task.Title;
        var taskId = task.Id;

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();

        await _activityService.LogActivityAsync(
            "TaskDeleted",
            $"{User.GetFullName()} deleted task '{taskTitle}'",
            "Task",
            taskId,
            User.GetUserId(),
            companyId);

        return NoContent();
    }
}

public class AssignTaskRequest
{
    public Guid? UserId { get; set; }
}