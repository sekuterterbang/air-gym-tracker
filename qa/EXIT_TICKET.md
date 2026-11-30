# Air Gym Tracker V10 — QA Exit Ticket

**Build:** `10.0.0-rc.1`  
**Assessment:** CONDITIONAL GO for private staging and controlled local try-on; **NO-GO for stable public release.**

## 1. Test execution and scope

Test environment: Node.js v22.16.0, VM running the actual JavaScript with mocked DOM, localStorage, IndexedDB and clock. This is not a browser or independent QA certification. Static checks include Node syntax, file paths and CSP. Original V9 was preserved.

| Level | Public candidate PASS / total | Full-media candidate PASS / total | Evidence |
|---|---:|---:|---|
| Component | 4/4 | 4/4 | `qa/results.json`, `qa/results.log` |
| Confirmation | 11/11 | 11/11 | `qa/results.json`, `qa/results.log` |
| Integration | 6/6 | 6/6 | `qa/results.json`, `qa/results.log` |
| Regression | 7/7 | 7/7 | `qa/results.json`, `qa/results.log` |
| Static system | 4/4 | 4/4 | `qa/results.json`, `qa/results.log` |
| Total automated assertions/scenarios | 32/32 | 32/32 | 0 failures in each final run |
| Asset audit (shared; not 8 per edition) | 8/8 combined | 8/8 combined | `qa/asset-results.json` |
| Real-browser system smoke | BLOCKED | BLOCKED | Environment blocks browser navigation |
| User acceptance / real camera / device compatibility | NOT TESTED | NOT TESTED | 15 manual scenarios in `docs/TRY_ON.md` |
| Actual GitHub Actions / Pages deployment | NOT TESTED | NOT TESTED | No remote upload or deployment performed |

## 2. Detailed automated results

| ID | Level | Scenario | Public | Full | Actual evidence (public) |
|---|---|---|---|---|---|
| C01 | Component | All scripts initialize in mock runtime | PASS | PASS | All script blocks executed; DOM/storage simulated. |
| C02 | Component | Dataset IDs unique and custom exercises preserved | PASS | PASS | 1,324 source records + 5 custom entries |
| C03 | Component | Exercise lookup and Indonesian search | PASS | PASS | ID, alias, negative query verified |
| C04 | Component | Clock, duration, HTML escaping | PASS | PASS | Boundary and escape assertions |
| Q01 | Confirmation | Fresh user has no private history; generic templates only | PASS | PASS | workouts=0; 8 generic system templates only, no recorded weights/reps |
| Q02 | Confirmation | No remote endpoint or fetch in photo module | PASS | PASS | Endpoint empty; no deployed proxy in candidate |
| I01 | Integration | Template -> active session; state persists | PASS | PASS | 3 sets and original targets; state serialized |
| I02 | Integration | Add exercise and reorder without losing sets | PASS | PASS | 2 exercises, order changed, original sets intact |
| Q03 | Confirmation | Pause and resume through actual click listener | PASS | PASS | 5 paused seconds excluded from elapsed clock |
| Q04 | Confirmation | Full swipe deletes one set through registered touch listeners | PASS | PASS | 3 -> 2 sets; full-swipe actual handler |
| R01 | Regression | Short swipe opens affordance, does not delete | PASS | PASS | 3 sets remain, partial swipe opens control |
| Q05 | Confirmation | Cancelled gesture does not delete | PASS | PASS | 3 sets remain, gesture transform reset |
| R02 | Regression | Last set protected from deletion | PASS | PASS | 1 set remains |
| I03 | Integration | Complete set -> rest timer -> next set | PASS | PASS | 5s set; 60s rest; skipped after 4s; next set active |
| Q11 | Confirmation | Active rest restored after state reload and paused duration excluded | PASS | PASS | 50s remaining restored; pause 5s excluded from rest elapsed |
| I04 | Integration | Complete workout -> history, PR and calendar stats | PASS | PASS | 1 workout, 1 completed set, 10kg PR, export selection |
| R03 | Regression | Workout persistence survives state reload | PASS | PASS | History and routine reloaded from localStorage adapter |
| R04 | Regression | Favorite toggles and persists | PASS | PASS | Add/remove favorite |
| R05 | Regression | Smart set warmup does not trigger PR badge | PASS | PASS | Warmup excluded; heavier working set recognized |
| Q10 | Confirmation | PR dashboard excludes warmups and resolves equal-weight ties | PASS | PASS | 100kg warmup excluded; 10kg × 15 wins tie |
| Q06 | Confirmation | Backup rejects malformed/prototype pollution/unsafe IDs | PASS | PASS | 3 negative fixtures rejected |
| Q07 | Confirmation | Valid workout backup accepted; endpoint stripped | PASS | PASS | Workout retained; endpoint empty; rest minimum 180s |
| R07 | Regression | Backup preserves four-week planner and valid template IDs | PASS | PASS | Four cycles kept, invalid template reference filtered |
| I05 | Integration | Progress photo store/read metadata and delete (mock IndexedDB) | PASS | PASS | Binary stored separately, listed, then blob and metadata removed |
| Q08 | Confirmation | Invalid photo input rejected before any write | PASS | PASS | Non-image data rejected; no write |
| Q09 | Confirmation | Photo transaction failure returns rejection, no partial writes | PASS | PASS | Injected storage failure: 0 additional records |
| I06 | Integration | Clear data removes photo bytes and workout state | PASS | PASS | Both stores cleared in mock runtime |
| R06 | Regression | Version and translated dataset remain consistent | PASS | PASS | RC version, Indonesian instruction preserved |
| S01 | Static system | All JavaScript files pass Node syntax check | PASS | PASS | 23 files passed node --check |
| S02 | Static system | HTML script references resolve and preserve order | PASS | PASS | 23 classic scripts in declared load order |
| S03 | Static system | Media paths resolve; no absent asset references | PASS | PASS | 1329 image references; 0 video references (public) |
| S04 | Static system | No live network endpoint and restrictive CSP | PASS | PASS | CSP configured, remote backend excluded |

## 3. Confirmation: V9 baseline vs V10 candidate

V9 harness: 13 PASS / 15 FAIL on 28 checks. Candidate: 32 PASS / 0 FAIL per edition. These are not directly comparable defect rates: tests include new V10 requirements, stateful tests may cascade, and four static tests are candidate-only. Selected reproducible failures follow; raw baseline is in the separate evidence ZIP.

| ID | V9 actual | V10 actual |
|---|---|---|
| Q01 | FAIL: Expected values to be strictly equal:  3 !== 0  | PASS: workouts=0; 8 generic system templates only, no recorded weights/reps |
| Q02 | FAIL: Expected values to be strictly equal: + actual - expected  + '/.netlify/functions/drive-proxy' - ''  | PASS: Endpoint empty; no deployed proxy in candidate |
| Q03 | FAIL: v11UpdateBanner is not defined | PASS: 5 paused seconds excluded from elapsed clock |
| Q04 | FAIL: Expected values to be strictly equal:  3 !== 2  | PASS: 3 -> 2 sets; full-swipe actual handler |
| Q05 | FAIL: Expected values to be strictly equal: + actual - expected  + 'translateX(-74px)' - ''  | PASS: 3 sets remain, gesture transform reset |
| Q10 | FAIL: Expected values to be strictly equal:  100 !== 10  | PASS: 100kg warmup excluded; 10kg × 15 wins tie |
| Q11 | FAIL: restoreRestFromState is not defined | PASS: 50s remaining restored; pause 5s excluded from rest elapsed |
| Q06 | FAIL: Expected values to be strictly equal: + actual - expected  + 'undefined' - 'function'  | PASS: 3 negative fixtures rejected |
| Q08 | FAIL: Missing expected rejection. | PASS: Non-image data rejected; no write |
| Q09 | FAIL: Missing expected rejection. | PASS: Injected storage failure: 0 additional records |

Earlier candidate run: one test failed because the assertion required zero templates, while the design retains eight generic blank templates. The test was corrected to require zero personal workouts and exactly eight generic templates without recorded weights/reps. Initial failure retained in separate evidence. This is a test-spec correction, not evidence of a product defect fix.

## 4. Asset integrity evidence

- PASS A01 Non-media dataset records preserved 1324 original and 1324 candidate; mismatches 0
- PASS A02 Full media byte-for-byte equality 1,324 thumbnails + 1,324 videos, attribution unchanged; mismatches 0
- PASS A03 Full thumbnail image decoding 1324/1324 decoded using PIL; failures []
- PASS A04 MP4 box integrity 1324/1324 files pass ftyp/moov/mdat and length validation; failures []
- PASS A05 Pose overlays + original reference assets 24 logical embedded overlays + 21 original pose files; both editions identical bytes and decoded; failures 0
- PASS A06 App icon Original PNG preserved in both packages
- PASS A07 Video sample full decode (ffmpeg) 13/13 evenly spaced files decoded; IDs 0001, 0035, 1457, 1635, 0258, 0333, 3546, 1745, 0526, 0869, 2208, 0772, 0858; failures []
- PASS A08 Public excluded restricted exercise media No Gym visual exercise thumbnails/videos included; all source text records retained.

MP4 structural validation is not full playback testing; 13 samples were fully decoded, not all videos. Full-media package is for authorized private use only. Public edition omits the third-party exercise thumbnails and videos; text metadata and neutral placeholder remain. Pose overlays, original pose references and icon are preserved in both packages; publishing rights for these are not verified.

## 5. Exit criteria and unresolved gates

| Gate | Status | Exit requirement |
|---|---|---|
| Automated logic + static suite | PASS | Retest on each change; 0 failing cases |
| Asset integrity | PASS | Retain checksums; no broken references |
| Real-browser system smoke | BLOCKED | Execute optional `qa/browser-smoke.py`; inspect console, screenshots, network; fix and rerun |
| Real-device and camera permission/persistence | NOT TESTED | Complete relevant UAT cases on Chrome/Safari/iOS/Android |
| User acceptance | NOT TESTED | Record tester/owner approval; no fabricated sign-off |
| License and rights | BLOCKED | Confirm pose/icon rights; do not publish restricted exercise media without permission; owner chooses code license |
| Security and privacy | PARTIAL | Drive backend removed; actual browser behavior and independent review outstanding |
| Actual deployment | NOT TESTED | Test actual HTTPS URL, paths and behavior after upload |

## 6. Known limitations and decisions

- Browser navigation blocked by environment (`net::ERR_BLOCKED_BY_ADMINISTRATOR` observed). No visual screenshot or real interaction PASS is claimed. Camera policy also disables camera access.
- Cloud sync and accounts are not implemented; local-only storage replaces unsafe legacy backend. Data is per origin/browser profile, not per account; shared profiles share data. Browser cleanup can erase workouts and photos. Export workout JSON; download photos separately.
- Fresh storage namespace intentionally prevents importing V9 personal history automatically. No migration of legacy photos. Backup validation is conservative and rejects some strings containing angle brackets, double quotes or backticks.
- No third-party video/thumbnail public redistribution; public exercise guide has text and neutral placeholders. Full package preserves media but has the same functional-test limitations.
- No independent penetration test, accessibility audit, load benchmark, complete video playback, or cross-device acceptance test. Zero defects cannot be guaranteed.
- No GitHub upload performed. CI YAML and optional browser test included, not verified on a live runner. No new application-code license assigned without owner approval.

## 7. How to rerun

From extracted root: `node qa/run-tests.mjs` (public) or `node qa/run-tests.mjs . --full` (full). Node 22 recommended. Optional real-browser smoke: install Playwright and Chromium in your own test environment, then `python qa/browser-smoke.py`. Smoke script syntax checked only here. Manual: `docs/TRY_ON.md`; record device, browser, version, observed result, redacted screenshots and logs.

**Release gate:** Private staging/controlled try-on only. Public stable release remains NO-GO until rights, real browser/device acceptance, live deployment and owner approval are completed.

Tester sign-off: ____________________  Date: __________
Owner sign-off: ____________________  Date: __________
