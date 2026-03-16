using CoreDesk.Infrastructure.Persistence;
using CoreDesk.Infrastructure.Security;
using CoreDesk.Infrastructure.Services;
using CoreDesk.Application.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CoreDesk.Infrastructure.DependencyInjection;

public static class ServiceRegistration
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddDbContext<CoreDeskDbContext>(options =>
            options.UseNpgsql(configuration.GetConnectionString("DefaultConnection")));

        services.AddScoped<JwtTokenGenerator>();
        services.AddScoped<IActivityService, ActivityService>();

        return services;
    }
}