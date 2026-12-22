# Sources and credits

The [three-agent study](experiments/agents-3/README.md) reuses the Codex pages and adds text-only Claude Code and Gemini samples. Gemini ran in Antigravity CLI. Each result uses the same pinned references and synthetic local media as the original design study. Product names identify the tools used. No upstream authors or model providers sponsored or endorsed the comparison.

The public PR demo uses four unmodified screenshots, the original MP4 and measurements from [the comparison of Skill Replay PR #1](https://github.com/InnoSquadCorp/skill-replay/actions/runs/50987893785). The base is `e7203bc` and the head is `a2e78be`. Both captures use the same initial draw. The close-ups show the navigation region of those screenshots. The WebM fallback is a VP9 transcode of the original MP4.

Skill Replay uses [Agent Browser](https://github.com/vercel-labs/agent-browser) for CLI recording, [HyperFrames](https://github.com/heygen-com/hyperframes) for compositions, [CSV Parse](https://csv.js.org/parse/) to compare files, [Playwright](https://playwright.dev/) for browser checks and FFmpeg for video encoding. Dependency versions and package license fields are recorded in package-lock.json. The checkout does not include their installed runtimes.

The existing offline validator contains Ajv and supporting libraries. Keep the [bundled notices](skills/agent-schema-check/assets/THIRD-PARTY-NOTICES.txt) with that resource. The application and its examples are covered by [LICENSE](LICENSE) subject to the notices for third-party components.

The design study links to the exact upstream files in [skills.lock.json](experiments/design-10/skills.lock.json). The upstream skill instructions, scripts and repository contents are not redistributed. The pages are generated samples, with screenshots captured by Skill Replay. The example video, test data and captures use synthetic inputs. The names of projects and their authors identify the inputs. No endorsement is implied.

The design page copy refers to a separate offline [schema experiment](examples/schema/README.md). The measured validation times describe that sample alone.
