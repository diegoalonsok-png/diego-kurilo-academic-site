# HELIOS — Scientific and visual release review
Date: 2026-12-14. Status: **NOT CLEARED FOR FINAL RELEASE**.

## Mandatory acceptance criteria

- No invented planet textures, spacecraft geometry, telemetry, images, or measurements presented as observations. An unavailable source must produce an explicit unavailable state, never a fabricated substitute.
- Photographic material: institution, instrument, acquisition date when available, wavelength/filter, source link, processing and licensing. Distinguish false colour, historical data, mosaics, models and current observations.
- 3D: observation-derived textures and defensible geometry; specify frame, time scale, orientation, reference radius and exaggeration. No block-model spacecraft as a substitute for authentic archival material.
- Scientific diagrams are permitted when informative, dimensioned or quantitatively derived, clearly labelled and aesthetically restrained. They must not masquerade as photographs.
- Numerical data: source, units, convention, epoch, precision, missing values and uncertainty where applicable. Distinguish measurements, derived quantities, and forecasts.
- Every interactive control, image, external source, data feed, language switch, responsive layout and error state must pass actual browser checks. No final release approval from static code review alone.

## Initial inspection (32 linked HTML pages; source only)

| Area | Pages inspected | Release checks required |
|---|---|---|
| Planetarium / planetary atlas | index, planets, stellarium | Actual map availability, all planet/lunar rendering, source attribution, rotation/rings geometry, astronomical epoch and numerical residuals; prevent generated surface substitutes. |
| Lunar / events | lunar, lunar-2027, events, cycles | Verify phase, eclipse and rise/set calculations against independent ephemerides; label technical phase diagrams. |
| Spaceflight | spaceflight, satellites, starman, cameras | Verify original media and soundtrack playback; check TLE age, orbit calculations, data provenance and compressed altitude. |
| Solar / magnetism | solar, magnetic | Verify NOAA/NASA feeds, freshness, actual versus forecast values, geomagnetic model validation and geographic base layer. |
| Earth | earth-dual, volcanoes, seismic, radiation, earth-live, weather, traffic | Verify actual maps and measurements, dataset coverage, timestamps, units, source failures and globe interaction. No imaginary geographic or radiation fields. |
| Historical / educational | historical, antikythera, sextant, labs | Distinguish reconstruction and pedagogical simulation from historical evidence; review scientific equations, figures, dates and accessibility. |
| Research / reference | observatories, methodology, science, deep-space, radio, research, academic-ai, guia | Validate source links, citations, query responses, tool limitations, documentation and navigation. |

## Changes confirmed in repository
- Starman: remove rudimentary block-model car, replace with original SpaceX media and preserve JPL references.
- Planetary atlas: prohibit procedural surface fallback for all objects, including moons without texture maps; retain numeric records. Original global spectral maps only; explicitly label missing coverage and reconstructed colours.
- Ring model: proportional geometry and reference table; radiometric accuracy and geometry still require independent validation.

## Unresolved
- This is a static first-pass review, not a visual acceptance test. External scripts, data catalogues, all interactions, external media, workflow execution and image downloads have not been fully verified.
- Check deployed site in a real browser (desktop/mobile), capture screenshots of every interactive state, validate numerical examples against authoritative datasets, and record actual errors.
- Independently verify Cassini MT3 cartographic crop and map coordinates, all texture licences and origins, planetary rotation conventions, ring viewing geometry and data table values.
- No final release sign-off until these checks are complete. Existing publishing configuration was not changed.

## 2026-12-16 — Observational integrity and FITS
- Kepler Q1 TrES-2 b comparison (run 49894124511): 1,410 retained rows; HELIOS 2.469135802 d, Astropy 2.472952087 d, literature 2.470613377 d. Numeric tolerances passed, but FITS LIGHTCURVE and APERTURE checksum warnings were logged. Observational integrity is provisional; the revised report records CHECKSUM and DATASUM results per HDU and separates numerical acceptance from scientific validation. No attempt to rewrite or repair original archive bytes.
- FITS image viewer: local primary image only; synthetic fixtures establish decoding and scaling, not calibration or observational provenance. WCS, extensions, compression, photometry, and checksum verification are outside current viewer scope.
- New bilingual FITS URLs require synchronized sitemap and inventory, reciprocal hreflang, correct navigation and browser testing before release.
