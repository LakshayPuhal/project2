// Services/SchedulerService.cs
using DTOs;
using Models;
using Microsoft.EntityFrameworkCore;
using API.Data; // <- this is where AppDbContext is defined
using Models;


namespace API.Services;

public class SchedulerService
{
    private readonly AppDbContext _db;

    public SchedulerService(AppDbContext db) => _db = db;

    public async Task<ScheduleResult> ScheduleAsync(int userId, int projectId, ScheduleInput input)
    {
        // 1. Verify project belongs to user
        var project = await _db.Projects.FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId);
        if (project == null) throw new UnauthorizedAccessException("Project not accessible.");

        // 2. Build graph
        var titleToTask = input.Tasks.ToDictionary(t => t.Title, t => t);
        var graph = new Dictionary<string, List<string>>();   // node → children
        var indegree = new Dictionary<string, int>();
        var dueDates = new Dictionary<string, DateTime>();
        var estHours = new Dictionary<string, int>();

        foreach (var t in input.Tasks)
        {
            graph[t.Title] = new List<string>();
            indegree[t.Title] = 0;
            estHours[t.Title] = t.EstimatedHours;

            if (!string.IsNullOrEmpty(t.DueDate) && DateTime.TryParse(t.DueDate, out var due))
                dueDates[t.Title] = due.Date;
        }

        foreach (var t in input.Tasks)
        {
            foreach (var dep in t.Dependencies)
            {
                if (!titleToTask.ContainsKey(dep))
                    throw new ArgumentException($"Dependency '{dep}' not found in task list.");

                graph[dep].Add(t.Title);
                indegree[t.Title]++;
            }
        }

        // 3. Kahn's algorithm – topological order
        var queue = new Queue<string>();
        foreach (var kv in indegree.Where(k => k.Value == 0)) queue.Enqueue(kv.Key);

        var order = new List<string>();
        var conflicts = new List<string>();

        while (queue.Count > 0)
        {
            var node = queue.Dequeue();
            order.Add(node);

            foreach (var child in graph[node])
            {
                indegree[child]--;
                if (indegree[child] == 0) queue.Enqueue(child);
            }
        }

        if (order.Count != input.Tasks.Count)
            conflicts.Add("Circular dependency detected.");

        // 4. Suggest start dates (backward from due date, 8h/day)
        var startDates = new Dictionary<string, string>();
        var workDays = 8; // hours per day

        foreach (var taskTitle in order)
        {
            if (!dueDates.ContainsKey(taskTitle))
            {
                startDates[taskTitle] = "No due date";
                continue;
            }

            var due = dueDates[taskTitle];
            var hours = estHours[taskTitle];
            var daysNeeded = (int)Math.Ceiling(hours / (double)workDays);
            var start = due.AddDays(-daysNeeded);
            startDates[taskTitle] = start.ToString("yyyy-MM-dd");
        }

        return new ScheduleResult(
            order.ToArray(),
            startDates,
            conflicts.ToArray()
        );
    }
}