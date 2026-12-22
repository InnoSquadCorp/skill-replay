# Record a pull request

[Explore an actual PR](https://innosquadcorp.github.io/skill-replay/pr/) with a slider, navigation close-ups, a 12-second MP4 and the original JSON. The media comes from [the PR #1 comparison run](https://github.com/InnoSquadCorp/skill-replay/actions/runs/50987893785). This example is deliberately public. Workflows do not automatically publish other reports to Pages.

Use two **already built** directories with an `index.html`, or two HTML files in separate asset directories. For a static site in `docs/`, save this as `.github/workflows/visual.yml`.

```yaml
name: Compare pages
on: pull_request
permissions:
  contents: read
jobs:
  replay:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          ref: ${{ github.event.pull_request.base.sha }}
          path: base
          persist-credentials: false
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          ref: ${{ github.event.pull_request.head.sha }}
          path: proposed
          persist-credentials: false
      - uses: InnoSquadCorp/skill-replay@v1
        with:
          before: base/docs
          after: proposed/docs
          action-selector: 'main button'
```

The `v1` tag identifies the Action. For an immutable reference, use the full commit SHA of that tag. The CLI has its own version numbers.

## What reviewers get

The Actions run summary compares screenshots, horizontal overflow and action visibility at 1280 × 800 and 390 × 844. Extract the whole artifact before opening `index.html`. Drag the slider or switch sizes. The ZIP also includes `before-after.mp4`, four PNGs and `evidence.json`. Retention is 14 days. Success means the capture and render finished. A visual difference alone does not fail a build.

| Input | Meaning |
| --- | --- |
| `before`, `after` | Required paths under the workspace. Keep only public static assets in each folder. |
| `action-selector` | First matching element to measure. Defaults to the first button, button role or link. |
| `start-hash` | Optional URL fragment such as `#2801345679a` to reproduce the same draw. |
| `artifact-name` | Default `skill-replay`. Use distinct names for matrix jobs. |

Outputs are `artifact-url` and `directory`. This repository's [workflow](.github/workflows/replay.yml) loads the recorder from the base commit and accepts a manual pair of refs.

## Boundaries

Use a disposable GitHub-hosted Ubuntu runner with read-only permissions and no secrets. Do not switch to `pull_request_target`. The action installs its own dependencies in a temporary directory and never runs the proposed build's package scripts. Browser code still runs. Playwright serves local assets and blocks external page requests and service workers. This is not a security sandbox. Sites relying on external content or authentication may look different. Hidden files, symbolic links and files over 32 MiB are excluded. Keep sensitive content out of public artifacts.
