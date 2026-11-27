# Contributing to Vireo Playground

Thanks for taking the time to help. This project is small on purpose, so most changes are quick to review.

## Getting set up

```bash
git clone https://github.com/Usevireo/vireo-playground.git
cd vireo-playground
npm test
```

There are no dependencies to install. Node 18 or newer is all you need.

## Ways to help

- **Report a bug.** Open an [issue](https://github.com/Usevireo/vireo-playground/issues) with the message you tried, the template or fields you used, what you expected and what you got.
- **Improve a template.** Better keywords are the easiest way to make the playground more accurate. Include a message that was decided wrongly before your change and correctly after it.
- **Suggest a feature.** Open an issue describing the problem first, before writing code.

## Making a change

1. Fork the repository and create a branch from `main`.
2. Keep the change focused. One fix or feature per pull request.
3. Add or update tests in `test/` for anything that changes behavior.
4. Run `npm test` and make sure everything passes.
5. If you change a built-in example's expected answer, update `test/presets.test.js` and explain why in the pull request.
6. Open a pull request with a short description of what changed and why.

## Code style

- Plain JavaScript that runs in Node 18+ and in modern browsers without a build step.
- No runtime dependencies.
- Functions in `src/` stay pure: no network, no file system, no global state.
- Two-space indentation and single quotes, matching the existing files.

## Reporting security issues

Please do not open a public issue for security problems. See [SECURITY.md](SECURITY.md).
