// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Tests.Scores;

using FloppySchnauzer.Api.Scores;

public sealed class ScoreRulesTests
{
    [Fact]
    public void Trims_the_name()
    {
        Assert.True(ScoreRules.TryValidate("  Rex  ", 3, out string name, out _));
        Assert.Equal("Rex", name);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("ThirteenChars")]
    [InlineData("Tab\there")]
    public void Rejects_a_bad_name(string? name)
    {
        Assert.False(ScoreRules.TryValidate(name, 3, out _, out string error));
        Assert.NotEmpty(error);
    }

    [Theory]
    [InlineData(0, true)]
    [InlineData(9999, true)]
    [InlineData(-1, false)]
    [InlineData(10000, false)]
    [InlineData(null, false)]
    public void Accepts_a_score_from_0_to_9999(int? score, bool valid)
    {
        Assert.Equal(valid, ScoreRules.TryValidate("Rex", score, out _, out _));
    }

    [Fact]
    public void Accepts_a_twelve_character_name()
    {
        Assert.True(ScoreRules.TryValidate("TwelveChars!", 1, out _, out _));
    }
}
