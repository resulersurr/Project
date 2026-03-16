using CoreDesk.Api.Extensions;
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
public class TaskCommentsController : ControllerBase
{
    private readonly CoreDeskDbContext _context;
    private readonly IActivityService _activityService;

    public TaskCommentsController(CoreDeskDbContext context, IActivityService activityService)
    {
        _context = context;
        _activityService = activityService;
    }

    [HttpGet("/api/tasks/{taskId:guid}/comments")]
    public async Task<IActionResult> GetByTaskId(Guid taskId)
    {
        var companyId = User.GetCompanyId();

        var comments = await _context.TaskComments
            .Where(c => c.TaskId == taskId && c.CompanyId == companyId)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new
            {
                c.Id,
                c.Message,
                c.CreatedAt,
                UserName = _context.Users
                    .Where(u => u.Id == c.UserId)
                    .Select(u => u.FullName)
                    .FirstOrDefault()
            })
            .ToListAsync();

        return Ok(comments);
    }

    [HttpPost("/api/tasks/{taskId:guid}/comments")]
    public async Task<IActionResult> Create(Guid taskId, [FromBody] CreateCommentRequest request)
    {
        var companyId = User.GetCompanyId();
        var userId = User.GetUserId();

        var task = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == taskId && t.CompanyId == companyId);
        if (task == null) return NotFound("Task not found");

        var comment = new TaskComment
        {
            TaskId = taskId,
            UserId = userId,
            Message = request.Message,
            CompanyId = companyId,
            CreatedAt = DateTime.UtcNow
        };

        _context.TaskComments.Add(comment);
        await _context.SaveChangesAsync();

        await _activityService.LogActivityAsync(
            "TaskCommentCreated",
            $"{User.GetFullName()} commented on task '{task.Title}'",
            "Task",
            taskId,
            userId,
            companyId);

        return Ok(new
        {
            comment.Id,
            comment.Message,
            comment.CreatedAt,
            UserName = User.GetFullName()
        });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var companyId = User.GetCompanyId();
        var userId = User.GetUserId();

        var comment = await _context.TaskComments
            .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == companyId);

        if (comment == null) return NotFound();

        // Only the author can delete their comment (simplification)
        if (comment.UserId != userId) return Forbid();

        _context.TaskComments.Remove(comment);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}

public class CreateCommentRequest
{
    public string Message { get; set; } = string.Empty;
}
