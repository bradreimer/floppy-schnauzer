# Floppy Schnauzer

A caped, goofy schnauzer flaps between pipes. Tap to flap, and score a point for every pipe you
pass. It runs in your browser, and it's a tribute to
[Flappy Bird](https://en.wikipedia.org/wiki/Flappy_Bird).

<p align="center">
  <img src="docs/knowledge/images/screenshot-ready.webp" alt="The start screen, with the logo and the schnauzer in its cape" width="240">
  <img src="docs/knowledge/images/screenshot-playing.webp" alt="The schnauzer flying between two green pipes, with a score of 6" width="240">
  <img src="docs/knowledge/images/screenshot-game-over.webp" alt="The game-over panel, with a score of 11 and a new best" width="240">
</p>

- **One tap to play.** Tap, click, or press Space. No sign-in, no ads.
- **Fair on every screen.** The game plays the same on a phone or a wide monitor, at 60 Hz or
  120 Hz.
- **Your best score stays.** It's saved in your browser.
- **Top scores, with your name.** Make the top 3 this week, this year, or all time, and type your
  name to put it on the board for everyone who plays on your server.

## Install

You need [Docker](https://docs.docker.com/get-started/get-docker/). Run:

```bash
docker run -d --name floppy-schnauzer -p 8080:8080 -v floppy-schnauzer-scores:/data ghcr.io/bradreimer/floppy-schnauzer:latest
```

Then open [http://localhost:8080](http://localhost:8080).

To stop the game, run `docker stop floppy-schnauzer`. To start it again, run
`docker start floppy-schnauzer`.

## Play

| To | Do this |
| --- | --- |
| Start a round | Tap or click the game, or press Space |
| Flap | Tap, click, or press Space again |
| Play again | Wait half a second after the round ends, then tap or press Space |

A round ends when the schnauzer hits a pipe, the ceiling, or the ground.

The game needs a browser with WebGPU, such as a current Chrome, Edge, or Safari. If yours doesn't
have it, the game says "WebGPU not supported on this device/browser."

## Documentation

| If you want to | Read |
| --- | --- |
| Change the port, pin a version, or build the image yourself | [Running in Docker](docs/knowledge/running-in-docker.md) |
| Set up a development environment and run the game locally | [Web app development](docs/knowledge/web-app-development.md) |
| Contribute a change | [Contributing](CONTRIBUTING.md) |
| Learn how a frame is drawn with WebGPU | [Rendering pipeline](docs/knowledge/rendering-pipeline.md) |
| Read the rules and tuning numbers | [Gameplay spec](docs/specs/gameplay.md) |
| See what's planned | [Roadmap](docs/roadmap.md) and [status](docs/status.md) |
| Browse everything else | [Documentation map](docs/README.md) |

## Credits

Floppy Schnauzer is inspired by Flappy Bird, created by Dong Nguyen and released by .GEARS in
2013. Its tap-to-flap play and its pipes come from that game. Floppy Schnauzer isn't affiliated
with or endorsed by Dong Nguyen or .GEARS.

## License

Floppy Schnauzer is under the [MIT License](LICENSE).
