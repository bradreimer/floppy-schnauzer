// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Scores;

/// <summary>The score API: <c>GET /api/scores/top</c> and <c>POST /api/scores</c>.</summary>
public static class ScoreEndpoints
{
    /// <summary>The configuration key for the scores file. In the image it's /data/scores.jsonl.</summary>
    public const string PathSetting = "Scores:Path";

    /// <summary>Registers the store, at the configured path or data/scores.jsonl under the content root.</summary>
    /// <param name="builder">The application builder.</param>
    public static void AddScores(this WebApplicationBuilder builder)
    {
        ArgumentNullException.ThrowIfNull(builder);
        string path = builder.Configuration[PathSetting]
            ?? Path.Combine(builder.Environment.ContentRootPath, "data", "scores.jsonl");
        builder.Services.AddSingleton(new ScoreStore(path));
        builder.Services.AddSingleton(TimeProvider.System);
    }

    /// <summary>Maps the two endpoints.</summary>
    /// <param name="app">The application.</param>
    public static void MapScores(this WebApplication app)
    {
        app.MapGet("/api/scores/top", async (ScoreStore store, TimeProvider clock) =>
            Results.Ok(Leaderboard.Top(await store.ListAsync().ConfigureAwait(false), clock.GetUtcNow())));

        app.MapPost("/api/scores", async (ScoreSubmission? body, ScoreStore store, TimeProvider clock) =>
        {
            if (!ScoreRules.TryValidate(body?.Name, body?.Score, out string name, out string error))
            {
                return Results.BadRequest(new { error });
            }

            DateTimeOffset now = clock.GetUtcNow();
            await store.AddAsync(new ScoreEntry(name, body!.Score!.Value, now)).ConfigureAwait(false);
            return Results.Created("/api/scores/top", Leaderboard.Top(await store.ListAsync().ConfigureAwait(false), now));
        });
    }

    /// <summary>The body of <c>POST /api/scores</c>.</summary>
    /// <param name="Name">The name the player typed.</param>
    /// <param name="Score">The round's score.</param>
    public sealed record ScoreSubmission(string? Name, int? Score);
}
