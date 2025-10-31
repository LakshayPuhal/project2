namespace DTOs;

public record ScheduleTaskInput(string Title, int EstimatedHours, string? DueDate, string[] Dependencies);
public record ScheduleInput(List<ScheduleTaskInput> Tasks);

public record ScheduleResult(
    string[] RecommendedOrder,
    Dictionary<string, string> SuggestedStartDates,
    string[] Conflicts
);