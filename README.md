# Air Gym Tracker — V10 Release Candidate

**Version:** `10.0.0-rc.1` · **Edition:** Full-media local validation (NOT FOR PUBLIC DISTRIBUTION)

A lightweight, local-first workout tracker for planning routines, logging weight and repetitions, tracking personal records, reviewing training history, and recording progress photos. The app is built with HTML, CSS and vanilla JavaScript. No build step, login or API key is required.

**STOP: this edition contains Gym visual exercise media from the original V9. Do not publish or redistribute it without appropriate written permission. Use only for authorized local testing.**

## Features

- 1,324 original exercise data records plus 5 custom exercise entries; Indonesian guidance retained.
- Eight editable system routine templates, with blank weights and repetitions; no personal workout history.
- Four-week training planner, calendar, exercise search, favorites, set types, workout/rest timers and personal records.
- Local workout history and statistics, JSON workout backup and Excel XML report export.
- Progress check-ins, pose overlays, image selection, camera capture on supported secure contexts, local gallery and comparison.
- Original exercise thumbnails and videos preserved byte-for-byte.

## Quick start — no Git knowledge needed

**Online (recommended for friends):** after the repository owner enables GitHub Pages, open the HTTPS URL supplied in the repository About section. This package has not yet been deployed; no live link is claimed.

**Download and try locally:** in GitHub use Code → Download ZIP (or download a release asset), extract the ZIP completely. Keep `index.html`, `assets`, `data` and `src` together. On macOS, double-click `START_MAC.command` if your operating system allows it; on Windows, double-click `START_WINDOWS.bat`. These launch a local Python 3 server, not a cloud service. If Python 3 is unavailable, use the HTTPS demo once published or install Python. macOS may block downloaded scripts; in that case, open Terminal in the extracted folder and run:

```bash
python3 start.py
```

On Windows use `py -3 start.py` or `python start.py`. The launcher opens the local address in your browser. Keep the launcher window open during use; Ctrl+C stops it. Use the same port and browser profile next time to see your saved data. Direct `file://` opening is not a supported release path because browser origin, storage and camera behavior vary.

## Try it in 3–5 minutes

1. Open the app. The history should be empty, with generic routine templates available.
2. Open **Library / Latihan** or use the search field. Search `Dumbbell Bench Press`; open its guide and inspect the Indonesian steps. Try playback.
3. Return Home, start a routine or choose **Mulai dari Kosong**. Add an exercise, enter a test weight and reps, complete a set.
4. Try pause/resume and skip a rest timer. Finish and save the workout. Open history/calendar or reports; confirm the completed workout is shown.
5. Choose **Ambil Foto Progress** if you want to test it. Pick a non-sensitive test image or explicitly activate the camera, use the pose reference, review and save. Open the gallery and try deleting the test image. Do not use actual sensitive photos for a test session.
6. In Settings, export the workout JSON and check that a file is downloaded. This backup does **not** contain photo bytes; download photos separately in the gallery. See [TRY_ON.md](docs/TRY_ON.md).

## Repository contents

```text
index.html              HTML and ordered stylesheet layers
src/                    21 ordered JavaScript patch modules (classic scripts)
data/exercises.js       Exercise metadata and instructions
data/media.js           Local media manifest / empty public stub
assets/                 App icon, pose references, original exercise media
qa/                     Test harness, real-browser smoke script, test evidence
docs/                   Try-on, deployment and release instructions
```

The modules must keep their script order; do not load them with `async` or `type=module` without refactoring the shared globals. `index.html` retains the original CSS layering to minimize UI regression risk.

## Data & privacy

The app has no account or server-side data store. Workout data lives in localStorage and progress images in IndexedDB on your browser origin/profile. The legacy Google Drive adapter is removed. Different devices and profiles do not synchronize; users sharing the same profile can see the same data. Clearing site data, private browsing or storage eviction can cause data loss. See [PRIVACY.md](PRIVACY.md).

## QA and limitations

- Automated Node.js tests: `node qa/run-tests.mjs . --full` — no npm dependencies.
- Actual result: **32 PASS, 0 FAIL** in the Node VM harness for this edition. The harness executes the source with simulated DOM, storage and time; it is not an end-to-end browser test.
- Asset audit: 8 PASS across both editions; see [qa/asset-results.json](qa/asset-results.json). Video playback was not verified across browsers.
- Real browser, camera, device compatibility, UAT and live deployment are not yet approved. See [qa/EXIT_TICKET.md](qa/EXIT_TICKET.md) and [docs/TRY_ON.md](docs/TRY_ON.md).

## License & feedback

The dataset non-media portion is covered by [DATASET_LICENSE](DATASET_LICENSE). Gym visual media has separate rights. See [NOTICE.md](NOTICE.md). No new license for application-specific code is asserted; the owner must choose one before granting reuse rights. Use repository Issues for non-sensitive bug reports. Do not upload workout backups or photos to Issues. See [SECURITY.md](SECURITY.md).
