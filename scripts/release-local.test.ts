import { afterEach, expect, test } from "bun:test";
import { cp, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { $ } from "bun";

const NAME = "strapi-plugin-xquik";
const VERSION = "1.2.3";
const BUILT = "sha512-built";
const ENTRY = {
  name: NAME,
  version: VERSION,
  filename: `${NAME}-${VERSION}.tgz`,
  integrity: BUILT,
};
const SHAPES = [
  { npm: "npm 11", packed: [ENTRY] },
  { npm: "npm 12", packed: { [NAME]: ENTRY } },
];

// Bash functions replace the tools, so the tests also pass where the temporary folder is mounted noexec.
const STUBS = String.raw`
npm() {
  echo "npm $*" >>"$EVENTS"
  case "$1" in
    run) echo "vite building for production..." ;;
    pack)
      [[ " $* " == *" --ignore-scripts "* ]] || echo "vite building for production..."
      while [[ "$1" != --pack-destination ]]; do shift; done
      tar -czf "$2/$ARCHIVE" package.json
      echo "$PACKED"
      ;;
    view)
      [[ -n "$SERVED" ]] || return 1
      echo "$SERVED"
      ;;
    publish)
      [[ -z "$SERVED" ]] || {
        echo "npm error You cannot publish over the previously published versions." >&2
        return 1
      }
      ;;
  esac
}
npx() { :; }
security() { echo test-token; }
gh() {
  echo "gh $*" >>"$EVENTS"
  [[ "$1 $2" != "release view" ]]
}
`;

const folders: string[] = [];

afterEach(async () => {
  await Promise.all(
    folders.splice(0).map((folder) => rm(folder, { recursive: true })),
  );
});

const createProject = async () => {
  const folder = await mkdtemp(path.join(tmpdir(), "strapi-xquik-release-"));
  folders.push(folder);
  const project = path.join(folder, "project");
  const origin = path.join(folder, "origin.git");
  const stubs = path.join(folder, "stubs.sh");
  await mkdir(path.join(project, "bin"), { recursive: true });
  await Promise.all([
    cp(
      path.join(import.meta.dir, "../bin/release-local"),
      path.join(project, "bin/release-local"),
    ),
    Bun.write(path.join(project, "bin/check-local"), "exit 0\n"),
    Bun.write(
      path.join(project, "package.json"),
      JSON.stringify({ name: NAME, version: VERSION }),
    ),
    Bun.write(stubs, STUBS),
  ]);
  const env = {
    PATH: process.env["PATH"],
    HOME: folder,
    TMPDIR: folder,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_AUTHOR_NAME: "Test",
    GIT_AUTHOR_EMAIL: "test@example.com",
    GIT_COMMITTER_NAME: "Test",
    GIT_COMMITTER_EMAIL: "test@example.com",
  };
  await $`git init -q --bare -b main ${origin}
git init -q -b main
git add .
git commit -q -m Test
git remote add origin ${origin}
git push -q origin main`
    .cwd(project)
    .env(env)
    .quiet();
  return { env, events: path.join(folder, "events"), origin, project, stubs };
};

const release = async (packed: unknown, served: string, args: string[]) => {
  const { env, events, origin, project, stubs } = await createProject();
  const result = await $`bash bin/release-local ${args}`
    .cwd(project)
    .env({
      ...env,
      BASH_ENV: stubs,
      EVENTS: events,
      ARCHIVE: ENTRY.filename,
      PACKED: JSON.stringify(packed),
      SERVED: served,
      NPM_KEYCHAIN_SERVICE: "test-service",
      NPM_KEYCHAIN_ACCOUNT: "test-account",
    })
    .nothrow()
    .quiet();
  const calls = await Bun.file(events).text();
  const uploads: string[] = calls
    .split("\n")
    .filter((call) => call.startsWith("npm publish "))
    .map((call) => (call.includes(" --dry-run ") ? "dry run" : "real"));
  const tags = await $`git tag`.cwd(origin).env(env).text();
  return {
    exitCode: result.exitCode,
    output: `${result.stdout.toString()}${result.stderr.toString()}`,
    uploads,
    released: calls.includes(`gh release create v${VERSION} `),
    tags: tags.trim(),
  };
};

for (const { npm, packed } of SHAPES) {
  for (const { state, served, uploads, message } of [
    {
      state: "a new version",
      served: "",
      uploads: ["dry run"],
      message: "Dry run finished.",
    },
    {
      state: "a version npm serves from the same tarball",
      served: BUILT,
      uploads: [],
      message: "so a release would skip the upload.",
    },
    {
      state: "a version npm serves from another tarball",
      served: "sha512-other",
      uploads: [],
      message: "so a release would stop here.",
    },
  ]) {
    test(`${npm}: a dry run of ${state} exits 0 and releases nothing`, async () => {
      const result = await release(packed, served, ["--dry-run"]);
      expect(result).toEqual({
        exitCode: 0,
        output: expect.stringContaining(message),
        uploads,
        released: false,
        tags: "",
      });
    });
  }

  test(`${npm}: a release publishes, tags and creates the GitHub release`, async () => {
    expect(await release(packed, "", [])).toEqual({
      exitCode: 0,
      output: expect.stringContaining(`Released ${NAME}@${VERSION}`),
      uploads: ["real"],
      released: true,
      tags: `v${VERSION}`,
    });
  });

  test(`${npm}: a release stops when npm serves another tarball`, async () => {
    expect(await release(packed, "sha512-other", [])).toEqual({
      exitCode: 1,
      output: expect.stringContaining(`npm serves a different ${NAME}`),
      uploads: [],
      released: false,
      tags: "",
    });
  });
}
