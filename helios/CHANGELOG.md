# HELIOS — Scientific change log

## 2026-12-29 · Greek calendars and the Antikythera calendar ring, following comments by Paul A. Iversen (CWRU)

- Greek calendars (EN and ES), erratum. The Mechanism month comparison placed Phoinikaios against Athenian Metageitnion, after the schematic Table 1 of Hannah (2015). It now follows the usual correspondence of Iversen (2017, *Hesperia* 86, Table 6): Phoinikaios against Boedromion (17 of 19 years of the cycle) and one month earlier, against Metageitnion, in years 1 and 9; the other months follow in the order inscribed on the Metonic spiral (Panamos and Apellaios against Hekatombaion and Metageitnion). Column heading, summary and note relabelled; Hannah (2015) is cited as the earlier scheme. The unused Antikythera column of the `months` array in the page script was realigned the same way. Same table, same markup.
- Antikythera (EN and ES). The 365-day reading of the calendar ring is kept as the traditional and best-supported reading. The note and commentary now state that Woan and Bayley (2024) rest entirely on the hole positions measured by Budiselic et al. (2020) (*Horological Journal*, July 2024, p. 282); that Carman and Evans, with the same measurements and slightly different assumptions, obtained about 363 (reported by P. A. Iversen, personal communication, 2026; no published source traced); that extrapolating from less than a quarter of the arc is sensitive to wider spacing in the surviving fragment, to corrosion and bending of the bronze and to the plane of the CT slices; and the calendrical objections (the Egyptian civil year was used because it was fixed at 365 days, the back already carries a lunisolar calendar, and a 354-day ring cannot follow 384-day intercalary years without realigning the front). The 354 option of the ring selector is relabelled «minority hole-count hypothesis» / «hipótesis minoritaria de perforaciones»; the control is unchanged. Budiselic et al. (2020) and Woan and Bayley (2024) added to the bibliography. Browser test expectation updated for the new label.
- Errata entry on the author page (EN and ES). Service-worker cache bumped to `helios-3.0.39`.

## 2026-12-29 · Corrections after an academic review

- Methodology, errata (EN and ES). Sections 2 (time scales), 3 (catalogues) and 7 (historical atlas) still described the pre-3.0 pipeline: J2000 stars precessed without individual proper motion and the engine’s own ΔT model. They now describe the version 3.0 chain (Gaia DR3 / Hipparcos 2007 propagation, Vondrák et al. 2011 precession, IAU 2000B nutation, ΔT after Morrison et al. 2021 since 22 December 2026) and state where each part applies. Scoped to the code: the planetarium and its 100-figure atlas compute the Sun, Moon and planets with Astronomy Engine only (no DE441), with the engine’s IAU 2006 precession and truncated nutation, and propagate stars with `catalogPlace` (space motion, no annual parallax or aberration); the 360° sky still draws J2000 d3-celestial stars without proper motion (`Rotation_EQJ_HOR`). The limits paragraph now quantifies the Astronomy Engine Moon at ancient dates (up to 2.0° against DE441, `data/de441-ancient.json`) instead of “arc minutes”. Sections 1–8 and the remaining Spanish captions of the English page were translated into English; the hidden Spanish copy of the astrometric chain (language switch) was kept, with the same correction to its limits paragraph. No markup, styling or section was removed.
- Thales case study. `historical-check.js` now computes the global maximum of NASA 03379 (28 May 585 BCE Julian) with the compact DE441 files, as the minimum distance of the shadow axis from the Earth’s centre: 19:29:57 TT, γ 0.3198, against 19:28:50 TD, γ 0.3201 (HELIOS − NASA = +67 s, in line with the 13 lunar maxima). The procedure reproduces NASA 09561 (8 April 2024) to +0.4 s. The Astronomy Engine maximum (18:43:55 TT, −2695 s) is kept only to illustrate why the analytic engine is unsuitable at this date. New test in `tests/validation.cjs`; the browser smoke test expects the new output.
- Academic standards register, erratum: “four lunar maxima” corrected to 13 (+45 to +101 s, median +72 s) in `data/academic-register.json` and both register tables; `eclipse-epochs.json` added to the files of that row.
- Home page: a note under “What has been tested?” states that the Gaia → ERFA row tests agreement between two implementations of the same algorithm on the same data, not accuracy.
- Planetarium source note (EN/ES): no longer states that stars lack proper motion; it now says that Sun, Moon and planets come from Astronomy Engine without DE441.

## 2026-12-22 · Records of the temples

- Each of the 36 axes now carries coordinates, relation to the Nile (angle Δ of Shaltout and Belmonte 2005), period, builders, type, deities, condition and later use, also in the CSV export. The two temples of the Aten join the list.

## 2026-12-22 · Akhetaten: the hypotheses on the axis weighed

- Nine explanations of the axis of the Aten temples are tabulated with the computed figures (`tests/amarna.test.cjs`). Solstice, season openings, Sirius and Thuban are ruled out; the foundation day, the opening of the Royal Wadi and the perpendicular to the Nile hold; Orion's belt is geometrically possible at an altitude of about 4° and has no textual support.

## 2026-12-22 · Karnak, Amarna and Abu Simbel compared

- The temples page compares the three axes by one criterion. Only Karnak agrees with winter solstice sunrise; latitude moves that sunrise by 0.4° between Karnak and Amarna and cannot account for the 14° between their axes.

## 2026-12-22 · Academic review of the whole site

- Errata. The historical sky page stated that stellar proper motion was not included, although the method applies it; its description gave a range to +3000, while the page accepts years to 2500. The eclipse calculator placed the start of the ΔT extrapolation at 500 BCE instead of 720 BCE. The observatories page described its approximate coordinates as published and exact. The teaching page has twelve exercises, not ten.
- The modern test cases of the eclipse calculator were recomputed with the new ΔT. For Dallas (8 April 2024) the second and third contacts differ from NASA by 3 s and 1 s; the earlier differences of 8 s and 7 s came from the 2006 polynomial, which overstated ΔT by 5 s in 2024.
- New section on Abu Simbel. The accession date of Ramesses II (III Shemu 27) fell when the Sun rose 32° from the axis, so the illumination does not mark his coronation; no birth date is attested in the sources consulted. The agreement with I Peret 1 and I Shemu 1 proposed by Shaltout and Belmonte is reproduced (`tests/abu-simbel.test.cjs`).
- The Akhetaten page explains why the angle of 13.4° measured by Sparavigna (2012) is not winter solstice sunrise at Amarna (26.8° south of east): it equals the hour angle, not the azimuth.
- Wording revised throughout to a neutral academic register. Labels added to two controls; a wide table on the stellar chronology page now scrolls on phones.

## 2026-12-22 · ΔT of Morrison and others (2021) and the books on Akhenaten

- HELIOS now uses Table S15.2020 of Morrison, Stephenson, Hohenkerk and Zawilski (2021), the revision of Stephenson, Morrison and Hohenkerk (2016), in every page (`helios-deltat.js`). It replaces the polynomials of Espenak and Meeus (2006). Agreement with Skyfield 1.55 is better than 0.001 s from −3000 to 1972. The joins outside the published interval are stated in the file and in the methodology.
- The historical eclipses, the Egyptian events and their JSON files were recalculated, with the 2006 ΔT kept as a comparison. At Thasos in 648 BCE the nominal eclipse is now total (it was 0.996). The comparison with the NASA lunar catalogue, made in Terrestrial Time, does not change. `tools/eclipse-archive.cjs` regenerates the archive and reproduces the previous edition as a control.
- The Akhetaten module offers the four editions of the author’s book (Spanish, English, French and German) to read and download, with full reference, ISBN and, for the first two, DOI.

## 2026-12-22 · The Great Hymn to the Aten

- The Akhetaten module now carries the complete Great Hymn from the tomb of Ay: facsimile of the thirteen columns (Davies 1908, VI, pl. XXVII), transliteration (University College London, five verses corrected from the facsimile) and translation.
- Added a statement of the sources consulted directly and of the standard editions that could not be consulted. Errata: two spellings and one omitted word (ḥb) in the transliteration of the second proclamation.

## 2026-12-22 · Akhetaten: temples of the Aten and boundary stelae

- New bilingual module on the city of Akhenaten. An interactive eastern horizon compares the axes of the two Aten temples (Shaltout, Belmonte and Fekri 2007) with sunrise on any day, solstices, equinoxes and Sirius; Thuban is shown to be circumpolar. IV Peret 13, the date of the stelae, is converted for the absolute years proposed.
- The hieroglyphic text of the second proclamation accompanies each passage (facsimile of stela S, Davies 1908, pls. XXVII–XXVIII), with the complete facsimiles of stelae S and K and the closing lines of A and B. Critical apparatus, formal model and error budget.
- The second proclamation (year 6) with the renewal of year 8 is given complete, with transliteration, and the first proclamation (year 5) and the oath of stelae A and B after Davies and Griffith (1908). Working versions, not a critical edition. Two slips in the online transcription were corrected after Davies.
- The compact DE441 files were rebuilt with the rounding remainders. The largest separation from JPL Horizons falls from 0.022″ to 0.012″.

## 2026-12-22 · Ephemerides, frames and ΔT stated explicitly

- The methodology page now separates the two planetary theories in use, with the frame, time scale, reference and residual of each. Remarks by J. D. Giorgini (JPL) prompted the change; no review or endorsement is implied.
- Errata. The 0.022″ residual of the compact DE441 files came from storing Chebyshev coefficients as float32. The leading coefficients now carry their rounding remainder. The evaluator still reads the earlier files.
- Added a comparison of the ΔT model in use with the Stephenson, Morrison and Hohenkerk analysis (2016, revised 2021).

## 2026-12-22 · Temple axes, and a site-wide check

- New bilingual module: 34 axes of Egyptian temples (Karnak, Luxor, Heliopolis, Dendera, Abu Simbel and others) compared with solstices, equinoxes and the rising of Sirius at the epoch of construction. Twelve axes are drawn on historical plans (Lepsius, Mariette, Irby and Mangles, Baedeker; public domain) turned to the measured azimuth. Azimuths come from Shaltout and Belmonte (2005) and Gabolde and Laisney (2024). CSV export.
- Checks: obliquity and the declination of Sirius against ERFA at four dates (better than 0.001°); ten published declinations of the survey reproduced within 0.2°; the two foundation sunrises proposed for Heliopolis reproduced within 0.05°, with the same Egyptian civil day.
- Errata. In the Spanish edition, 304 names in the king lists linked to the home page instead of the record. The methodological register omitted the Dendera module; it now covers 58 pages. Text and form fields that overflowed on phones were corrected in the Bayesian, gnomonics, Greek calendar, radiation and stellar chronology pages. Several controls lacked an accessible name. Three font files referenced by Cosmic Nucleogenesis were missing. Colloquial Spanish forms were replaced.

## 2026-12-22 · Dendera zodiac and an external check of the ancient sky

- New bilingual module: the circular zodiac of Dendera over the engraving of the Description de l’Égypte (public domain), with published identifications, a civil-calendar dial of 36 decades and five epagomenal days, and computed planets for 55–47 BCE. The planets’ places are compared with the relief; the astronomical date (Aubourg 1995) and the exaltation reading are both stated.
- The historical sky was compared at ten dates between 2560 and 50 BCE with Swiss Ephemeris (Moshier), ERFA long-term precession and an independently integrated sidereal time: median 0.005° for 177 stars, and at most 0.07° for the Sun and planets. Four planetary observations in the Almagest are reproduced within 1°. The results are on the Dendera page.

## 2026-12-22 · Royal names, king lists and calendars

- Royal names are drawn as vector cartouches and serekhs with grouped signs, so they no longer depend on a hieroglyphic font. 285 of the 344 entries carry at least one collated writing; the others say that none was collated. Sources: titularies in the English Wikipedia (after von Beckerath and Leprohon) and pharaoh.se, consulted 22 December 2026.
- Errata. Corrected the writings of Taharqa, Necho I and II, Shabaka, Sheshonq I, Ramesses III and others. The Abydos list had lost repeated signs (Teti, Den, Kakai, Pepiseneb and others); its 76 cartouches were rebuilt from the published transcription.
- Errata. In the Turin Canon, rows 7.15 and 7.19 pointed to the wrong Sobekhotep under Ryholt’s numbering. Thirteen further rows now link to their king.
- Every entry has a table with modern, Egyptian civil (Heliopolis) and Julian dates. Achaemenid kings add 1 Nisannu of year 1, calculated from the first crescent at Babylon within one day. Undated kings show an individual estimate or the range of their dynasty, labelled as such. 1 Thoth marks the civil New Year, not an accession.
- Roman Egypt grows from 12 to 30 emperors, down to Maximinus Daza, with accession and end of reign.

## 2026-12-20 · Royal death dates in Egyptian civil notation

- Added the literary date of Amenemhat I in the Tale of Sinuhe. The index now has 49 names with biographical or literary evidence, including 28 births and one literary death for which the final regnal year is used only as the sky scenario.
- Replaced generic July examples with separate civil and absolute references for Thutmose III and Ramesses III. The succession of Ramesses II has eleven possible civil days under the Peden hypothesis. Each has a distinct sky, and the central day is only a sample.
- Displayed the historical context at the sky map and added the Egyptian reference URL to the CSV and JSON. Clearly split XXVIII and XXXI by rival claimants. Linked Roman dates to their individual comparison day.

## 2026-12-20 · Olympia register and calendar comparison

- Added 293 conventional four-year cycle starts, 274 from 700 BCE, filtered CSV and synchronized links to Greek, Roman and sky views. The calendar comparison uses an illustrative 15 July Julian.
- The 65 CE cycle retains its number when the celebration is moved to 67. The late cutoff is conventional. The 293 calculated starts do not represent 293 attested celebrations.
- Preserved the Egyptian sky provenance panel. Test the two historical links together on mobile and desktop.

## 2026-12-20 · Royal chronologies and historical skies

- The bilingual register shows 342 distinct group/name keys across 344 entries in 33 groups. Repeated reigns, disputed powers, combined dynasties and regional claimants remain visible. The counts describe the register and do not settle disputed historical totals.
- Added a sourced life-date index for 48 names (28 births and 48 deaths, including approximate dates and limits). Never substitute a reign boundary for a life date. The CSV includes dates, links and full group counts.
- Added the civil year at Heliopolis with a 40-year comparison. Fifteen dual-dated Aramaic records at Elephantine show Babylonian months, ordinal Old Persian parallels, restoration flags and the offset from Horn and Wood. DB I §13 supplies a separate Old Persian date.
- Included 12 Roman rulers from the Canon, inclusive Roman dates, nominal early dates and Alexandrian months. Roman entries stay separate from the dynastic counts.
- The event selector includes the camp at Kadesh, the first Persian invasion at Pelusium, Behistun and the reconquest of Egypt. The sky record checks the selected witness against the local day and, where required, the site. The simulated hour and the chosen viewpoint are independent of ancient testimony.
- Added offline support, mobile checks, calendar tests and a negative test for a changed date.

## 2026-12-20 · Ancient eclipse comparisons and planetary atlas

- Compared 22 eclipse epochs (including paired sites) with compact DE441 for seven bodies. The 154 geometric geocentric comparisons use TT as an approximation to TDB. The sampled differences cannot be extrapolated to the full ephemeris.
- Nine further Almagest records complete the ten Babylonian cases in this selection. The 13 lunar maxima include the four previous controls. HELIOS TT minus NASA TD is +45 to +101 s, median +72 s, with no fitted correction. The cause is open. The 383 BCE entry explicitly separates local moonset from global maximum.
- Reproduce offline with `node tools/eclipse-epochs.cjs`, `node tools/eclipse-pages.cjs` and `node tools/lunar-benchmark.cjs` inside helios. The first two commands compare the published files by default. Use `--write` in that order only to regenerate after review. The compact blocks are verified against the DE441 manifest.
- The two editions share one deferred planetary viewer. On small screens the 36-body selector collapses, rotation starts paused and the atlas keeps at most two 1024 × 512 RGBA maps. Distances are loaded near their panel. Globe animation pauses off screen.
- Errata. Replaced the stale historical-eclipses.json checksum prefix c9155394b256ead1 with 211b54455a54f225 after the lunar revision. Removed a general 0.02″ accuracy claim and distinguished model residuals from observer accuracy. The original numerical archive is unchanged.

## 2026-12-20 · Bilingual module finder and favourites

- A search button in the header opens a finder over every published module in both editions, with area filter and favourites kept in this browser; nothing is sent to an external service.
- Menus close with Escape and on outside focus, and fit the height of a phone screen.
- The language switch keeps the section and query of the current page.

## 2026-12-18 · Historical sextant

- Both editions include a guided pair of simulated centre sights and an explicit distinction between simulated and manual log entries. The sight log also exports eye height, index correction and the body identifier.
- Replaced the inconsistent use of the forward refraction formula on apparent altitude with a bounded inverse. Added round-trip tests, stale result clearing and an exercise that checks position recovery from two simulated angles. These are numerical consistency checks, without independent nautical validation.

## 2026-12-18 · Vitruvius, sundials and calendars

- Replaced the former Vitruvius redirect with Spanish and English readings of De architectura, especially IX.7–8 and X.1–9. Locus links open the Kurilo editions. The existing horizontal dial gains Rhodes and Tarentum.
- Geometric scaphe, meridian section and equal shadows, 365-mark regulator, seasonal hours and independent lunar illustration. CSV, SVG and 3D DXF exports. The 24° ideal model has no historical date epoch or calibrated hydraulic performance.
- A separate ground plan compares shadows at the same apparent solar time in two latitudes, including the southern hemisphere. A shareable URL stores the comparison. The 2D DXF uses metres. Daily CSV has an extra sample if the minute selected is off the half-hour grid.

## 2026-12-18 · Aperture photometry and historical ΔT sensitivity

- FITS: circular pixel-center aperture photometry, local mean sky annulus, background-subtracted sum, sky-only noise estimate, masked/clipped source rejection, same-image non-overlapping reference comparison and JSON provenance. No photometric calibration or shot-noise uncertainty is asserted. Independent synthetic comparison uses Photutils.
- Historical sky, cycles and methods: fixed TT event with selectable ΔT uncertainty and UT1 day-number interval, rotation-angle longitude sensitivity, NASA 585 BCE example, and bounded Morrison–Stephenson (2004) approximation. No local eclipse path or historical identification is inferred.

## 2026-12-18 · Historical intervals and FITS celestial coordinates

- Greek and Roman calendars now accept two documentary date intervals, with independently chosen proleptic Julian/Gregorian conventions, inclusive JDN bounds, possible difference and overlap, source fields and JSON export. This is arithmetic, not historical authentication.
- FITS primary images support an explicitly scoped undistorted ICRS TAN WCS subset with CD or PC+CDELT, and pixel coordinates in the export. Unsupported WCS does not prevent pixel inspection or invent sky coordinates. Astropy/wcslib comparison uses synthetic headers; it does not certify instrument calibration.

## 2026-12-18 · Observation planner / planificador de observación

- New bilingual UTC observing planner: topocentric altitude/azimuth, air mass, twilight and lunar constraints, sampled and refined windows, CSV/JSON.
- Archived 12 JPL Horizons airless topocentric reference pairs (Mars, Sun, Moon; CASLEO, 2026-12-19 UTC). Maximum deviations in this sample: 1.935″ elevation and 2.342″ azimuth; no universal accuracy claim.
- Added to canonical discovery and validation register; no weather/seeing or pointing guarantee.

## 2026-12-14 — development snapshot (not a certified release)
- Planetary atlas: 36 catalogued objects; reference physical and orbital parameters, sidereal-time rotation controls, axial tilt, observation-derived maps where available, ring geometry and spectral mode. No invented texture fallback. Source and rendering limitations remain documented.
- Starman: original SpaceX audiovisual archive replaces schematic vehicle geometry.
- Home: 33 navigation entries grouped in five scientific areas, bilingual module search, observation sharing, keyboard access and bounded catalogue requests.
- Validation: retained manual JPL vector comparison and added a local archived-reference comparison. Acquisition script and GitHub Actions configuration request a fixed TDB interval (2026-12-14 through 2026-12-21), sequentially, for ten targets; raw responses and SHA-256 hashes are preserved, together with engine checksum and residual statistics when successful. No numeric results are asserted until successful acquisition and comparison.
- Engine: vendored Astronomy Engine identified in site documentation as 2.1.19. Its file hash is recorded by the reference builder. Geometry uses ICRF Earth-centred vectors and AU-D; TT approximates TDB.
- Prior documented internal tests are not equivalent to independent JPL reference validation. See methodology.html and QUALITY-REVIEW.md.

## Outstanding
- Confirm acquisition workflow, actual reference outputs and browser rendering.
- Stellar proper motion, parallax and expanded licensed catalogues; distinguish epoch and frame.
- Historical ΔT sensitivity analysis and documented uncertainty.
- Offline completeness, visual review of all modules, independent numerical validation and formal versioned release with permanent archival identifier.

## 2026-12-14 — verified JPL benchmark and stellar laboratory
- JPL snapshot workflow 49423203928 completed successfully. Published manifest contains 80 real reference vectors, 10 targets, 14–21 December 2026 TDB. Angular RMS spans 0.558 to 15.056 arcsec for this interval; not a universal accuracy claim.
- Added Gaia DR3 CSV laboratory with source identifiers, G magnitude, proper motion, parallax, uncertainties and epoch propagation. Selection acquisition workflow added; availability subject to verified archive result. No annual parallax correction or historical extrapolation claimed.
- Offline cache includes reference archives and Gaia dataset when available; bounded requests and previous-cache fallback. Browser acceptance tests still pending.
