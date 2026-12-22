# Measure launch activity

## Public repository counts

[Repository activity](https://github.com/InnoSquadCorp/skill-replay/actions/workflows/monitor.yml) runs daily at 00:23 UTC and can also run on demand from main. Open the run summary to see the current stars, forks and comment totals alongside the change since the previous successful run. Each artifact keeps up to 90 observations and expires after 30 days. If the previous artifact has expired, the next report starts a new baseline.

The three comment counts cover issue and PR conversations, inline PR review comments and commit comments. They include GitHub user accounts, including maintainers, and exclude bot accounts. Counts are net changes. Edits do not increment them and deletions can reduce them. Review summaries and third-party site comments are outside these counts.

## Private traffic on your machine

Use Node.js 22.12+ and a GitHub CLI session that already has [access to GitHub traffic](https://docs.github.com/en/rest/metrics/traffic). Run from the repository root.

```sh
gh auth status
npm run monitor
```

The script writes `out/monitor/latest.md` and `out/monitor/history.json` locally. It adds rolling 14-day repository views, unique visitors, clones, unique cloners and top referring hosts. The day table uses UTC, and the current day can be incomplete. The rolling totals cannot be summed to calculate new visitors. These numbers cannot establish how many people played on GitHub Pages or which channel led to a star.

For a public-only snapshot without traffic permissions, run `npm run monitor -- --public-only`. To monitor a different repository use `--repo owner/name --out out/another-project`. The program refuses to mix public and private histories, or histories from different repositories. A failed API request stops the collection instead of recording a zero.

The scheduled GitHub workflow uses the built-in read-only token. Its artifacts contain only public totals and timestamps. Do not upload your local traffic reports, authentication tokens, comment text or individual browsing histories. The comparison site has no analytics script.
