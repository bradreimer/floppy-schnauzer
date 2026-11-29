// Copyright (c) 2026 Brad Reimer. Licensed under the MIT License.

namespace FloppySchnauzer.Api.Scores;

using System.Text.Json;

/// <summary>
/// Keeps every saved score in memory and appends each new one to a file, one JSON object per line.
/// The file is read once, on first use. Lines that can't be read are skipped. See ADR-005.
/// </summary>
public sealed class ScoreStore : IDisposable
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private readonly string path;
    private readonly SemaphoreSlim gate = new(1, 1);
    private List<ScoreEntry>? entries;

    /// <summary>Initializes a new instance of the <see cref="ScoreStore"/> class.</summary>
    /// <param name="path">The file that holds the scores. It and its folder are created when needed.</param>
    public ScoreStore(string path)
    {
        this.path = path;
    }

    /// <summary>Saves a score: in memory, then as one line at the end of the file.</summary>
    /// <param name="entry">The score to save.</param>
    /// <returns>A task that completes when the line is written.</returns>
    public async Task AddAsync(ScoreEntry entry)
    {
        await this.gate.WaitAsync().ConfigureAwait(false);
        try
        {
            List<ScoreEntry> all = await this.LoadAsync().ConfigureAwait(false);
            string? folder = Path.GetDirectoryName(this.path);
            if (!string.IsNullOrEmpty(folder))
            {
                Directory.CreateDirectory(folder);
            }

            await File.AppendAllTextAsync(this.path, JsonSerializer.Serialize(entry, Json) + "\n").ConfigureAwait(false);
            all.Add(entry);
        }
        finally
        {
            this.gate.Release();
        }
    }

    /// <summary>Returns a copy of every saved score.</summary>
    /// <returns>The scores, in the order they were saved.</returns>
    public async Task<IReadOnlyList<ScoreEntry>> ListAsync()
    {
        await this.gate.WaitAsync().ConfigureAwait(false);
        try
        {
            List<ScoreEntry> all = await this.LoadAsync().ConfigureAwait(false);
            return all.GetRange(0, all.Count).AsReadOnly();
        }
        finally
        {
            this.gate.Release();
        }
    }

    /// <inheritdoc/>
    public void Dispose() => this.gate.Dispose();

    private static ScoreEntry? TryParse(string line)
    {
        if (string.IsNullOrWhiteSpace(line))
        {
            return null;
        }

        try
        {
            ScoreEntry? entry = JsonSerializer.Deserialize<ScoreEntry>(line, Json);
            return entry is not null && ScoreRules.TryValidate(entry.Name, entry.Score, out _, out _) ? entry : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private async Task<List<ScoreEntry>> LoadAsync()
    {
        if (this.entries is not null)
        {
            return this.entries;
        }

        List<ScoreEntry> loaded = new(16);
        if (File.Exists(this.path))
        {
            foreach (string line in await File.ReadAllLinesAsync(this.path).ConfigureAwait(false))
            {
                ScoreEntry? entry = TryParse(line);
                if (entry is not null)
                {
                    loaded.Add(entry);
                }
            }
        }

        this.entries = loaded;
        return loaded;
    }
}
