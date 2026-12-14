# HELIOS / Stellarium Web Engine integration

The independent HELIOS integration uses the original upstream engine, pinned to
[`e7ed3c82f3deefc22fc9ad830c0b03f18cfb7c10`](https://github.com/Stellarium/stellarium-web-engine/tree/e7ed3c82f3deefc22fc9ad830c0b03f18cfb7c10).
It is not the official Stellarium website or a claim of affiliation.

## Build status

The page `stellarium.html` loads the local engine only if a build manifest exists.
Otherwise it displays a clear error and links to the original public planetarium.
The independently implemented HELIOS atlas remains available.

## Reproduce locally

Requires Git, Docker and Python 3. Run from the repository root:

```sh
bash helios/tools/build-stellarium.sh
python3 -m http.server 8000
```

Open `http://localhost:8000/helios/stellarium.html`.
The script uses upstream's Dockerfile and copies the WASM, JS, source archive,
license, original notices in the test data, fonts and test catalogues to
`helios/stellarium-engine/`. The build is deliberately limited to upstream
test data; it is not the entire Gaia catalogue or the official site's live services.
Review the individual dataset and font licenses before redistribution; the engine
is AGPL-3.0 (or commercial license from the copyright holder).
The corresponding upstream source is linked above and included in the build.
The integration and build scripts are available under AGPL-3.0-or-later;
other HELIOS modules are independent and unchanged.

## Scientific limits

Historical presets are illustrative, not documented observations. UTC prior to
its establishment is an approximate UT convention. The engine's historical
range, time scales, precession and catalogue coverage must be validated separately.
The official website is a separate service; deep-link support may differ from
the upstream source version.
