// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Tests.Scores;

using FloppySchnauzer.Api.Scores;

public sealed class LeaderboardTests
{
    // Wednesday 25 November 2026, 12:00 UTC. That week starts on Monday 23 November.
    private static readonly DateTimeOffset Now = new(2026, 11, 25, 12, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Week_starts_on_Monday_at_midnight_utc()
    {
        Assert.Equal(new DateTimeOffset(2026, 11, 23, 0, 0, 0, TimeSpan.Zero), Leaderboard.WeekStart(Now));

        // A Monday is its own week start, and a Sunday belongs to the week before.
        DateTimeOffset monday = new(2026, 11, 23, 0, 0, 0, TimeSpan.Zero);
        Assert.Equal(monday, Leaderboard.WeekStart(monday));
        Assert.Equal(monday, Leaderboard.WeekStart(new DateTimeOffset(2026, 11, 29, 23, 59, 59, TimeSpan.Zero)));
    }

    [Fact]
    public void Week_start_uses_utc_whatever_the_offset()
    {
        // 23:30 on Sunday in UTC-5 is 04:30 on Monday in UTC.
        DateTimeOffset local = new(2026, 11, 29, 23, 30, 0, TimeSpan.FromHours(-5));
        Assert.Equal(new DateTimeOffset(2026, 11, 30, 0, 0, 0, TimeSpan.Zero), Leaderboard.WeekStart(local));
    }

    [Fact]
    public void Year_starts_on_1_January_at_midnight_utc()
    {
        Assert.Equal(new DateTimeOffset(2026, 1, 1, 0, 0, 0, TimeSpan.Zero), Leaderboard.YearStart(Now));
    }

    [Fact]
    public void Each_list_holds_the_three_highest_scores_of_its_period()
    {
        ScoreEntry[] entries =
        [
            Entry("Old", 50, new DateTimeOffset(2025, 6, 1, 0, 0, 0, TimeSpan.Zero)),
            Entry("Spring", 40, new DateTimeOffset(2026, 3, 1, 0, 0, 0, TimeSpan.Zero)),
            Entry("LastWeek", 30, new DateTimeOffset(2026, 11, 22, 23, 59, 59, TimeSpan.Zero)),
            Entry("Monday", 5, new DateTimeOffset(2026, 11, 23, 0, 0, 0, TimeSpan.Zero)),
            Entry("Today", 7, Now),
            Entry("Low", 1, Now),
            Entry("Lower", 0, Now),
        ];

        TopScores top = Leaderboard.Top(entries, Now);

        Assert.Equal(["Today", "Monday", "Low"], top.Week.Select(e => e.Name));
        Assert.Equal(["Spring", "LastWeek", "Today"], top.Year.Select(e => e.Name));
        Assert.Equal(["Old", "Spring", "LastWeek"], top.AllTime.Select(e => e.Name));
    }

    [Fact]
    public void Equal_scores_rank_the_earlier_one_first()
    {
        ScoreEntry[] entries =
        [
            Entry("Second", 9, Now.AddMinutes(-1)),
            Entry("First", 9, Now.AddMinutes(-2)),
        ];

        Assert.Equal(["First", "Second"], Leaderboard.Top(entries, Now).AllTime.Select(e => e.Name));
    }

    [Fact]
    public void No_scores_give_three_empty_lists()
    {
        TopScores top = Leaderboard.Top([], Now);

        Assert.Empty(top.Week);
        Assert.Empty(top.Year);
        Assert.Empty(top.AllTime);
    }

    private static ScoreEntry Entry(string name, int score, DateTimeOffset at) => new(name, score, at);
}
