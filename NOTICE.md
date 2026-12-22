# Sources and credits

Skill Replay uses [Agent Browser](https://github.com/vercel-labs/agent-browser) for CLI recording, [HyperFrames](https://github.com/heygen-com/hyperframes) for compositions, [CSV Parse](https://csv.js.org/parse/) to compare files, [Playwright](https://playwright.dev/) for browser checks and FFmpeg for video encoding. Dependency versions and package license fields are recorded in package-lock.json. The checkout does not include their installed runtimes.

The existing offline validator contains Ajv and supporting libraries. Keep the [bundled notices](skills/agent-schema-check/assets/THIRD-PARTY-NOTICES.txt) with that resource. The application and its examples are covered by [LICENSE](LICENSE) subject to the notices for third-party components.

The design study links to the exact upstream files in [skills.lock.json](experiments/design-10/skills.lock.json). The upstream skill instructions, scripts and repository contents are not redistributed. The pages are generated samples, with screenshots captured by Skill Replay. The example video, test data and captures use synthetic inputs. The names of projects and their authors identify the inputs. No endorsement is implied.

The design page copy refers to a separate offline [schema experiment](examples/schema/README.md). The measured validation times describe that sample alone.
