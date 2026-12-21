# Release the Strapi plugin

Before you enable GitHub Actions for releases, create the `npm` environment. Set `kriptoburak` as its only required reviewer. Turn off the option that lets administrators bypass review. Allow deployments only from tags that match `v*`.

Set up the npm trusted publisher for `strapi-plugin-xquik`. Use `Xquik-dev/strapi-plugin-xquik`, `release.yml` and the `npm` environment. Allow direct publishing with `npm publish`.

Raise the version in `package.json` and `package-lock.json`. Merge the change to `main` and push the matching `vMAJOR.MINOR.PATCH` tag. The tag starts the build. Publishing waits for approval in `npm`.

For a manual run, select the version tag in `workflow_dispatch`. Leave `dry_run` on to check the build without publishing. To publish from that tag, clear `dry_run` and approve the deployment.
