# AYAB Valdi web development harness

The Bazel workspace exposes two web outputs:

- `//:ayab_valdi_app_web` is Valdi's standalone application bundle.
- `//:ayab_web` is the exported package used by this development and E2E harness.

The current Valdi renderer mounts its native view tree inside an open Shadow DOM. Compiled `.bin` and `.protodecl` module entries are loaded as byte assets, so custom webpack and browser-test changes must preserve those runtime contracts.

## Development server

Install the harness dependencies once, then start it:

```bash
cd src/web
npm ci
npm start
```

`npm start` fetches the pinned Valdi registry, builds `//:ayab_web` with web minification disabled, refreshes the local `.ayab_web_cache`, and starts the app at <http://localhost:3030/>. Later builds are incremental.

To build Valdi's standalone application bundle instead:

```bash
cd src
bazel build :ayab_valdi_app_web --define disable_minify_web=true
```

## Browser E2E tests

```bash
cd src/web
npm ci
npm run e2e
```

The E2E runner incrementally builds `//:ayab_web`, starts an isolated server on port 3199 by default, and runs every Puppeteer spec. To run a focused subset while iterating:

```bash
E2E_ONLY=load-image,progress-stitch npm run e2e
```

Failure screenshots are written to `e2e/artifacts/` and uploaded by CI.

## Build behavior and troubleshooting

The first build compiles the Valdi toolchain and can take several minutes. Warnings emitted by upstream Valdi, Swift, ICU, or Skia sources do not by themselves mean the build failed; check Bazel's final result and the E2E summary.

The webpack harness reads generated files from `.ayab_web_cache`, not directly from Bazel's symlink tree. `npm start`, `npm run build`, `npm run serve`, and `npm run e2e` refresh that cache automatically. To refresh it explicitly after a source change, run:

```bash
npm run ensure-ayab-web
```
