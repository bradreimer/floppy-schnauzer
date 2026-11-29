// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Scores;

/// <summary>One saved score: who set it, how many points, and when the server received it, in UTC.</summary>
/// <param name="Name">The player's name, already checked by <see cref="ScoreRules"/>.</param>
/// <param name="Score">The points scored in the round.</param>
/// <param name="AchievedAt">When the server received the score.</param>
public sealed record ScoreEntry(string Name, int Score, DateTimeOffset AchievedAt);
