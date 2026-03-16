using Microsoft.EntityFrameworkCore;
using CoreDesk.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;

var builder = new ConfigurationBuilder()
    .AddJsonFile("CoreDesk.Api/appsettings.json")
    .Build();

var services = new ServiceCollection();
services.AddDbContext<CoreDeskDbContext>(options =>
    options.UseNpgsql(builder.GetConnectionString("DefaultConnection")));

var serviceProvider = services.BuildServiceProvider();

using var scope = serviceProvider.CreateScope();
var context = scope.ServiceProvider.GetRequiredService<CoreDeskDbContext>();

var users = await context.Users.Include(u => u.Company).ToListAsync();
foreach (var user in users)
{
    Console.WriteLine($"User: {user.FullName}, Email: {user.Email}, Company: {user.Company?.Name}, CompanyId: {user.CompanyId}");
}

var projects = await context.Projects.ToListAsync();
Console.WriteLine($"Total Projects: {projects.Count}");

var tasks = await context.Tasks.ToListAsync();
Console.WriteLine($"Total Tasks: {tasks.Count}");
