// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Scores;

using System.Collections.ObjectModel;

/// <summary>
/// Ranks saved scores into the week, year, and all-time lists. Pure: the same scores and the same
/// time give the same lists. See docs/specs/leaderboard.md.
/// </summary>
public static class Leaderboard
{
    /// <summary>The number of entries in each list.</summary>
    public const int Size = 3;

    /// <summary>Builds the three lists, ranked by score, high to low, then by the earlier time.</summary>
    /// <param name="entries">Every saved score.</param>
    /// <param name="now">The current time.</param>
    /// <returns>Up to <see cref="Size"/> entries for each period.</returns>
    public static TopScores Top(IReadOnlyCollection<ScoreEntry> entries, DateTimeOffset now)
    {
        ArgumentNullException.ThrowIfNull(entries);
        DateTimeOffset week = WeekStart(now);
        DateTimeOffset year = YearStart(now);
        return new TopScores(
            Rank(entries.Where(e => e.AchievedAt >= week)),
            Rank(entries.Where(e => e.AchievedAt >= year)),
            Rank(entries));
    }

    /// <summary>Monday 00:00 UTC of the week that holds <paramref name="now"/>.</summary>
    /// <param name="now">Any time.</param>
    /// <returns>The start of its week, in UTC.</returns>
    public static DateTimeOffset WeekStart(DateTimeOffset now)
    {
        DateTime day = now.UtcDateTime.Date;
        int daysSinceMonday = ((int)day.DayOfWeek + 6) % 7;
        return new DateTimeOffset(day.AddDays(-daysSinceMonday), TimeSpan.Zero);
    }

    /// <summary>1 January 00:00 UTC of the year that holds <paramref name="now"/>.</summary>
    /// <param name="now">Any time.</param>
    /// <returns>The start of its year, in UTC.</returns>
    public static DateTimeOffset YearStart(DateTimeOffset now) =>
        new(now.UtcDateTime.Year, 1, 1, 0, 0, 0, TimeSpan.Zero);

    private static ReadOnlyCollection<ScoreEntry> Rank(IEnumerable<ScoreEntry> entries) =>
        entries.OrderByDescending(e => e.Score).ThenBy(e => e.AchievedAt).Take(Size).ToList().AsReadOnly();
}
