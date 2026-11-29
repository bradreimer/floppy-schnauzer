// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Tests.Scores;

using System.Net;
using System.Net.Http.Json;
using FloppySchnauzer.Api.Scores;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

/// <summary>Runs the score API against a temporary file and a clock the test sets.</summary>
public sealed class ScoreEndpointsTests : IClassFixture<WebApplicationFactory<Program>>, IDisposable
{
    private readonly string folder = Directory.CreateTempSubdirectory("floppy-scores-api-").FullName;
    private readonly FixedClock clock = new(new DateTimeOffset(2026, 11, 25, 12, 0, 0, TimeSpan.Zero));
    private readonly WebApplicationFactory<Program> factory;

    public ScoreEndpointsTests(WebApplicationFactory<Program> factory)
    {
        ArgumentNullException.ThrowIfNull(factory);
        string path = Path.Combine(this.folder, "scores.jsonl");
        this.factory = factory.WithWebHostBuilder(host =>
        {
            host.UseSetting(ScoreEndpoints.PathSetting, path);
            host.ConfigureServices(services => services.AddSingleton<TimeProvider>(this.clock));
        });
    }

    [Fact]
    public async Task Top_is_three_empty_lists_with_no_scores()
    {
        using HttpClient client = this.factory.CreateClient();

        TopBody? top = await client.GetFromJsonAsync<TopBody>(new Uri("/api/scores/top", UriKind.Relative));

        Assert.NotNull(top);
        Assert.Empty(top.Week);
        Assert.Empty(top.Year);
        Assert.Empty(top.AllTime);
    }

    [Fact]
    public async Task A_posted_score_is_saved_with_the_server_time_and_ranked()
    {
        using HttpClient client = this.factory.CreateClient();

        using HttpResponseMessage response = await client.PostAsJsonAsync(
            new Uri("/api/scores", UriKind.Relative), new { name = " Rex ", score = 12 });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        TopBody? posted = await response.Content.ReadFromJsonAsync<TopBody>();
        EntryBody expected = new("Rex", 12, this.clock.GetUtcNow());
        Assert.Equal([expected], posted?.Week);

        TopBody? top = await client.GetFromJsonAsync<TopBody>(new Uri("/api/scores/top", UriKind.Relative));
        Assert.Equal([expected], top?.Week);
        Assert.Equal([expected], top?.Year);
        Assert.Equal([expected], top?.AllTime);
    }

    [Fact]
    public async Task A_score_from_last_week_leaves_the_week_list()
    {
        using HttpClient client = this.factory.CreateClient();
        using HttpResponseMessage response = await client.PostAsJsonAsync(
            new Uri("/api/scores", UriKind.Relative), new { name = "Rex", score = 5 });
        response.EnsureSuccessStatusCode();

        this.clock.Now = this.clock.Now.AddDays(7);
        TopBody? top = await client.GetFromJsonAsync<TopBody>(new Uri("/api/scores/top", UriKind.Relative));

        Assert.Empty(top!.Week);
        Assert.Single(top.Year);
        Assert.Single(top.AllTime);
    }

    [Theory]
    [InlineData("{\"name\":\"\",\"score\":3}")]
    [InlineData("{\"name\":\"ThirteenChars\",\"score\":3}")]
    [InlineData("{\"name\":\"Rex\",\"score\":-1}")]
    [InlineData("{\"name\":\"Rex\",\"score\":10000}")]
    [InlineData("{\"name\":\"Rex\"}")]
    public async Task A_bad_score_is_rejected_with_400(string json)
    {
        using HttpClient client = this.factory.CreateClient();
        using StringContent content = new(json, System.Text.Encoding.UTF8, "application/json");

        using HttpResponseMessage response = await client.PostAsync(new Uri("/api/scores", UriKind.Relative), content);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    public void Dispose()
    {
        this.factory.Dispose();
        Directory.Delete(this.folder, recursive: true);
    }

    private sealed record EntryBody(string Name, int Score, DateTimeOffset AchievedAt);

    private sealed record TopBody(List<EntryBody> Week, List<EntryBody> Year, List<EntryBody> AllTime);

    private sealed class FixedClock(DateTimeOffset now) : TimeProvider
    {
        public DateTimeOffset Now { get; set; } = now;

        public override DateTimeOffset GetUtcNow() => this.Now;
    }
}
