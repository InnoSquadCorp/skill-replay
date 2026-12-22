# Reporting a security issue

Use GitHub's **Security → Report a vulnerability** on this repository when available. If private reporting is unavailable, contact the repository owner privately through the organization profile. Keep sensitive details, files and recordings out of public issues.

## Running a comparison

- Review both HTML builds before running them. They can contain executable JavaScript. Use a disposable environment for unfamiliar content. Keep credentials, personal browser profiles and private network services out of that environment.
- Give the CLI a dedicated directory containing only the files needed by the page. Passing an HTML file makes its parent the local serving root. The server binds to loopback and checks paths against the selected roots. This is a development server with no authentication.
- The CLI requests local-only browser access. Treat that as a precaution. It does not provide OS isolation. Rendering dependencies and browser installers may require downloads.
- Reports can include entered text, task prompts, filenames, CSV contents, screenshots, video and copies of generated pages. Use synthetic data and inspect every file before sharing. The local out directory is ignored by Git.
- The static blind test shows screenshots. It does not execute the submitted pages, record votes on a server or require a model key. External references open only when selected.
- The optional design-generation experiment sends text to the configured model provider, uses the operator's own quota, and saves local logs. Keep logs private. Review upstream text and model output before use. Never execute a downloaded skill as part of this comparison.
