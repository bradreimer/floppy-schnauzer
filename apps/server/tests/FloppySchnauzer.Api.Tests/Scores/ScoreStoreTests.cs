// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Tests.Scores;

using FloppySchnauzer.Api.Scores;

public sealed class ScoreStoreTests : IDisposable
{
    private static readonly DateTimeOffset At = new(2026, 11, 25, 12, 0, 0, TimeSpan.Zero);
    private readonly string folder = Directory.CreateTempSubdirectory("floppy-scores-").FullName;

    private string FilePath => Path.Combine(this.folder, "nested", "scores.jsonl");

    [Fact]
    public async Task Starts_empty_when_the_file_is_missing()
    {
        using ScoreStore store = new(this.FilePath);

        Assert.Empty(await store.ListAsync());
    }

    [Fact]
    public async Task Keeps_scores_for_the_next_store_that_reads_the_file()
    {
        using (ScoreStore first = new(this.FilePath))
        {
            await first.AddAsync(new ScoreEntry("Rex", 12, At));
            await first.AddAsync(new ScoreEntry("Fido", 3, At.AddSeconds(1)));
        }

        using ScoreStore second = new(this.FilePath);
        IReadOnlyList<ScoreEntry> entries = await second.ListAsync();

        Assert.Equal([new ScoreEntry("Rex", 12, At), new ScoreEntry("Fido", 3, At.AddSeconds(1))], entries);
    }

    [Fact]
    public async Task Skips_lines_it_cannot_read()
    {
        Directory.CreateDirectory(Path.GetDirectoryName(this.FilePath)!);
        string line1 = "{\"name\":\"Rex\",\"score\":4,\"achievedAt\":\"2026-11-25T12:00:00+00:00\"}";
        string blankName = "{\"name\":\"\",\"score\":4,\"achievedAt\":\"2026-11-25T12:00:00+00:00\"}";
        await File.WriteAllTextAsync(this.FilePath, $"{line1}\nnot json\n{blankName}\n\n");
        using ScoreStore store = new(this.FilePath);

        Assert.Equal([new ScoreEntry("Rex", 4, At)], await store.ListAsync());
    }

    public void Dispose() => Directory.Delete(this.folder, recursive: true);
}
