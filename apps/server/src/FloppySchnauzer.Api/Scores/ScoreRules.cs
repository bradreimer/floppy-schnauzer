// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Scores;

/// <summary>What a submitted score must be before it's saved. See docs/specs/leaderboard.md.</summary>
public static class ScoreRules
{
    /// <summary>The longest name, in characters, after trimming.</summary>
    public const int MaxNameLength = 12;

    /// <summary>The highest score the server accepts.</summary>
    public const int MaxScore = 9999;

    /// <summary>
    /// Trims the name and checks both values. A name must be 1 to <see cref="MaxNameLength"/>
    /// characters with no control characters, and a score a whole number from 0 to
    /// <see cref="MaxScore"/>.
    /// </summary>
    /// <param name="name">The name as the player typed it.</param>
    /// <param name="score">The score.</param>
    /// <param name="cleanName">The trimmed name, when valid.</param>
    /// <param name="error">Why the values were rejected, when not valid.</param>
    /// <returns>True when the score can be saved.</returns>
    public static bool TryValidate(string? name, int? score, out string cleanName, out string error)
    {
        cleanName = name?.Trim() ?? string.Empty;
        if (cleanName.Length is 0 or > MaxNameLength)
        {
            error = $"The name must be 1 to {MaxNameLength} characters.";
            return false;
        }

        if (cleanName.Any(char.IsControl))
        {
            error = "The name can't hold control characters.";
            return false;
        }

        if (score is null or < 0 or > MaxScore)
        {
            error = $"The score must be a whole number from 0 to {MaxScore}.";
            return false;
        }

        error = string.Empty;
        return true;
    }
}
