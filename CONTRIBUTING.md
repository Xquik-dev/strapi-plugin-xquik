# Contribute and release

## Local verification

Run all checks from the repository root before you open a pull request.

```sh
bin/check-local
```

`bin/check-local` checks escape hatches, dependencies, formatting, lint, types at 100% coverage, unit tests, packaging, `strapi-plugin verify`, dependency audit, registry signatures, and the Strapi 5 smoke test.

## Release with GitHub Actions

Before you enable GitHub Actions for releases, create the `npm` environment. Set `burak-bayir` as its only required reviewer. Turn off the option that lets administrators bypass review. Allow deployments only from tags that match `v*`.

Set up the npm trusted publisher for `strapi-plugin-xquik`. Use `Xquik-dev/strapi-plugin-xquik`, `release.yml` and the `npm` environment. Allow direct publishing with `npm publish`.

Raise the version in `package.json` and `package-lock.json`. Merge the change to `main` and push the matching `vMAJOR.MINOR.PATCH` tag. The tag starts the build. Publishing waits for approval in `npm`.

For a manual run, select the version tag in `workflow_dispatch`. Leave `dry_run` on to check the build without publishing. To publish from that tag, clear `dry_run` and approve the deployment.

## Release locally

Run a dry run without publishing, tagging, or creating a GitHub release:

```sh
bin/release-local --dry-run
```

Run a local npm release from a clean `main` branch that matches `origin/main`:

```sh
NPM_KEYCHAIN_SERVICE=<service> NPM_KEYCHAIN_ACCOUNT=<account> bin/release-local
```

`bin/release-local` runs `bin/check-local`, packs and verifies the tarball, publishes to npm using the Keychain token, pushes the annotated tag, and creates the GitHub release.
