# Moera Node API generator

The generator uses [uv](https://docs.astral.sh/uv/) and Python 3.11 or newer.
The launcher creates or updates the project environment from `uv.lock` automatically.

With `moeraorg.github.io` checked out next to `typescript-moeralib`, run these
commands from the root of `typescript-moeralib` after installing the npm dependencies.

```sh
./nodejs-moera-api/nodejs-moera-api \
    ../moeraorg.github.io/_data/node_api.yml \
    ../moeraorg.github.io/_data/node_api_fingerprints.yml \
    src
node src/schemas-compile.mjs
```

The first command writes the generated files into the existing `node/` directory
under the output path. The second rebuilds the schema validators.

After changing Python dependencies in `pyproject.toml`, run `uv lock` and
`uv sync --locked` in `nodejs-moera-api/`. Commit `uv.lock` with the manifest.
