// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Scores;

/// <summary>The three top-3 lists that <c>GET /api/scores/top</c> returns.</summary>
/// <param name="Week">The best scores since Monday 00:00 UTC of this week.</param>
/// <param name="Year">The best scores since 1 January 00:00 UTC of this year.</param>
/// <param name="AllTime">The best scores ever saved.</param>
public sealed record TopScores(
    IReadOnlyList<ScoreEntry> Week,
    IReadOnlyList<ScoreEntry> Year,
    IReadOnlyList<ScoreEntry> AllTime);
