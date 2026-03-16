using System;
using System.Threading.Tasks;

namespace CoreDesk.Application.Interfaces;

public interface IActivityService
{
    Task LogActivityAsync(
        string type,
        string message,
        string entityType,
        Guid entityId,
        Guid userId,
        Guid companyId);
}
