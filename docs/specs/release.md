# Release

Tracking issue: [#40](https://github.com/bradreimer/floppy-schnauzer/issues/40).

[#54](https://github.com/bradreimer/floppy-schnauzer/issues/54) added the `MAJOR.MINOR` tag, fixed
versions, and the GitHub release.

## Purpose

This spec defines how a version of the game is published as a Docker image, and which image tags
mean what. Before it, every merge to `main` moved `latest`, so there was no way to pin a version or
roll back.

Think of the tags as shelves. `edge` is the workbench: whatever was merged last. A version such as
`0.6.0` is a labeled box on the shelf that never changes. `0.6` points at the newest box of that
line, and `latest` points at the newest box of all.

```text
merge to main ──▶ publish-image.yml ──▶ :edge, :sha-<commit>       (version edge-<commit>)
push tag v0.6.0 ─▶ release.yml ───────▶ :0.6.0, :0.6, :latest      (version 0.6.0)
                                       and the GitHub release v0.6.0
pull request ───▶ publish-image.yml ──▶ build only, nothing pushed
```

## User story

As someone hosting the game, I want versioned images such as `0.6.0`, so that I can pin a version
and roll back.

## Goals

- `latest` moves only when the maintainer tags a release, and never backwards.
- A published version never changes.
- A release can only come from a commit on `main` that passed CI.
- The running server says which version it is.
- Every pull request still proves the image builds.

## Non-goals

- Images for more than one CPU architecture. The image is built for amd64 only.
- Hand-written release notes. GitHub generates them from the merged pull requests, and the
  maintainer can edit them.
- A `MAJOR` tag, such as `0`. Before 1.0 a minor version can break things, so `0` would promise too
  much. Reconsider it at 1.0.

## Requirements

### Publish on main

- `.github/workflows/publish-image.yml` runs on every push to `main`, every pull request to `main`,
  and by hand.
- On a pull request, or a manual run on a branch other than `main`, it builds `docker/Dockerfile`
  and pushes nothing.
- On `main` it pushes `ghcr.io/bradreimer/floppy-schnauzer:edge` and `:sha-<commit>`, with the
  version `edge-` and the first 7 characters of the commit. It never pushes `latest`.

### Release from a tag

- `.github/workflows/release.yml` runs only for tags that match `v*.*.*`.
- It fails, and pushes nothing, when the tag isn't `vMAJOR.MINOR.PATCH`, when the tagged commit
  isn't on `main`, when the CI workflow hasn't passed on that commit, or when that version is
  already published.
- Otherwise it pushes `:MAJOR.MINOR.PATCH` (the tag without the `v`). It also moves:
  - `:MAJOR.MINOR`, when this is the newest release of that minor version.
  - `:latest`, when this is the newest release of all. So `v0.6.1` pushed after `v0.7.0` moves `:0.6`
    and leaves `:latest` alone.
- It then creates the GitHub release for the tag, with generated notes, unless one exists. This is a
  separate job, so if it fails it can run again without the image.
- "Newest" compares the version numbers of the Git tags. Delete a tag whose release failed, because
  it counts too.

### Labels

- Both workflows add the standard OCI labels to the image: title, description, source, license,
  commit (`revision`), build date (`created`), and version.

### The version in the image

- Both workflows pass the version to the build as `VERSION`. The Dockerfile sets
  `FLOPPY_SCHNAUZER_VERSION` from it, `dev` when it isn't passed.
- `GET /api/health` answers `{"status":"ok","version":"<version>"}`.

### How to release

1. Make sure the change is merged to `main` and CI passed on it.
2. Update [status.md](../status.md) with what the release holds.
3. Tag the merge commit and push the tag, for example `git tag v0.6.0` and `git push origin v0.6.0`.
4. Check that the Release workflow passed, that the GitHub release exists, and that `/api/health` on the
   new image reports the version.

## Acceptance criteria

- Organization tests fail if `release.yml` loses a safeguard (the tag pattern, the `main` check,
  the CI check, the published-version check, the newest-release checks, or the version), runs for
  branches, or stops creating the GitHub release.
- Organization tests fail if `publish-image.yml` pushes `latest`, stops pushing `edge` or the commit
  tag, or pushes from anywhere but `main`.
- `/api/health` reports the version, `dev` outside the image (an xUnit test).

## Open questions

- Answered on 2026-11-29: the first tag is `v0.7.0`, pushed at the maintainer's request.
  Version 0.6 was never tagged on its own.
