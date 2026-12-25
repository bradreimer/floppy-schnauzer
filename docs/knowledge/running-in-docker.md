# Running in Docker

This document describes how to run Floppy Schnauzer in Docker: from a published image, or built
from source with Docker Compose. It was moved out of the README for
[#48](https://github.com/bradreimer/floppy-schnauzer/issues/48) on 2026-11-29. Why the server and
the game ship as one image is in
[ADR-002](../adr/ADR-002-one-container-serves-the-built-game.md), and how images are published is
in the [release spec](../specs/release.md).

## Run a published image

```bash
docker run -d --name floppy-schnauzer -p 8080:8080 -v floppy-schnauzer-scores:/data ghcr.io/bradreimer/floppy-schnauzer:latest
```

Then open `http://localhost:8080`. Inside the container, the server listens on port 8080. To use
another port on your machine, change the first number, for example `-p 3000:8080`.

Images are at `ghcr.io/bradreimer/floppy-schnauzer`, with these tags:

| Tag | What it is |
| --- | --- |
| A version, such as `0.7.1` | That release. It never changes, so use one to pin a version |
| A minor version, such as `0.7` | The newest patch of that version |
| `latest` | The newest release |
| `edge` | The latest merge to `main`, for testing |
| `sha-<commit>` | The build of one merge to `main`, by its full commit ID |

## Build and run from source

From the repository root:

```bash
cp .env.example .env
docker compose -f docker/compose.yml --env-file .env up --build
```

Then open `http://localhost:8080`. The Dockerfile and the compose file are in `docker/`.

## Configuration

Docker Compose reads these variables from `.env`. `.env.example` lists them with their defaults.

| Variable | Default | What it does |
| --- | --- | --- |
| `PORT_API` | `8080` | The port on your machine that maps to the server's port 8080 |
| `ASPNETCORE_ENVIRONMENT` | `Production` | The ASP.NET Core environment name: `Development` or `Production` |

With `docker run`, pass a variable with `-e`, for example `-e ASPNETCORE_ENVIRONMENT=Development`.

## Saved scores

The server saves named scores to `/data/scores.jsonl` in the container
([ADR-005](../adr/ADR-005-scores-in-a-file-on-a-volume.md)). The `-v floppy-schnauzer-scores:/data`
option above keeps them in a named volume, so they survive a new container or a new image. Without
it, Docker creates an anonymous volume, and the scores are lost when the container is removed. The
compose file mounts a volume named `scores`.

To set another path, pass `-e Scores__Path=/somewhere/scores.jsonl`.

## Health check

The server answers `GET /api/health` with its status and version, such as
`{"status":"ok","version":"dev"}`. Docker checks that endpoint every 30 s, so `docker ps` shows the
container as `healthy` or `unhealthy`.
