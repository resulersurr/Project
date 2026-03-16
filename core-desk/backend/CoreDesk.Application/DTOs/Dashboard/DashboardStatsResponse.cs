namespace CoreDesk.Application.DTOs.Dashboard;

public class DashboardStatsResponse
{
    public int Projects { get; set; }
    public int Tasks { get; set; }
    public int CompletedTasks { get; set; }
    public int TeamMembers { get; set; }
}
