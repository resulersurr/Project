using CoreDesk.Application.Interfaces;
using CoreDesk.Domain.Entities;
using CoreDesk.Infrastructure.Persistence;
using System;
using System.Threading.Tasks;

namespace CoreDesk.Infrastructure.Services;

public class ActivityService : IActivityService
{
    private readonly CoreDeskDbContext _context;

    public ActivityService(CoreDeskDbContext context)
    {
        _context = context;
    }

    public async Task LogActivityAsync(
        string type,
        string message,
        string entityType,
        Guid entityId,
        Guid userId,
        Guid companyId)
    {
        var activity = new Activity
        {
            Type = type,
            Message = message,
            EntityType = entityType,
            EntityId = entityId,
            UserId = userId,
            CompanyId = companyId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Activities.Add(activity);
        await _context.SaveChangesAsync();
    }
}
