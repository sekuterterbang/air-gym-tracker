# Try-on / acceptance test — 10.0.0-rc.1

Tester: __________________  Device/browser: __________________  Date: __________
Build/commit: __________________  Origin/URL: __________________

Use an incognito/test profile and only fictional workout data and non-sensitive images. Record PASS, FAIL, BLOCKED or NOT TESTED; do not mark PASS without observing the expected result. Test normal mode too for persistence (incognito deletes storage). If failure occurs, record steps, browser/OS, expected vs observed, console errors and a redacted screenshot. Do not include real progress photos.

| ID | Level | Steps | Expected | Status (fill in) |
|---|---|---|---|---|
| UAT-01 | Acceptance | Open app on HTTPS or launcher localhost in clean profile. | App opens, empty history, 8 generic editable routine templates, no personal history. | NOT TESTED |
| UAT-02 | System | Home → Library; search dumbbell bench press; select result; open steps. | Results relevant, instructions readable; no broken image. Public edition explicitly says videos excluded. | NOT TESTED |
| UAT-03 | Acceptance | Create routine and add 2 exercises; edit name/set targets; save and start. | Correct routine appears; selected exercises and set values carry into active workout. | NOT TESTED |
| UAT-04 | System | Complete set, observe rest timer, pause for 5 sec, resume; reload during rest. | Timer freezes while paused; remaining time and current set restore. | NOT TESTED |
| UAT-05 | Regression | Short swipe one row, cancel gesture, then full swipe another row; attempt deleting last set. | Partial shows affordance; cancel resets; full removes one; last set stays. | NOT TESTED |
| UAT-06 | Integration | Change set type, enter weights/reps; finish workout. Open calendar and statistics. | Completed sets and history visible; warmups do not count as weight PR, tie resolved by reps. | NOT TESTED |
| UAT-07 | System | Save a progress photo using a non-sensitive JPEG or PNG; pick a pose. | Correct overlay visible; preview can be accepted; gallery displays stored image. | NOT TESTED |
| UAT-08 | System | Deny camera, then allow camera in supported device; close/cancel during permission request and countdown. | File picker remains available; no background camera indicator after leaving. | NOT TESTED |
| UAT-09 | Integration | Add two check-ins with matching pose; compare, download one photo, delete it. | Correct check-ins shown; file downloaded; only chosen photo removed. | NOT TESTED |
| UAT-10 | System | Export workout JSON, import in another test profile, attempt malformed file. | Backup restores history/routine/planner; invalid input rejected; no cloud connection. | NOT TESTED |
| UAT-11 | System | Delete a workout with a photo; clear all local data, reload. | Related photos and state removed; no old private history restored. | NOT TESTED |
| UAT-12 | Compatibility | Repeat 01–11 on Chrome desktop, Safari macOS/iOS, Chrome Android, viewport 390px/desktop. | No critical visual overflow, broken interaction, storage or camera failure. | NOT TESTED |
| UAT-13 | Deployment | Open actual GitHub Pages subpath via HTTPS, reload, inspect network and console. | 200 responses for app assets, zero blocking JS errors, no requests to old Drive endpoint. | NOT TESTED |
| UAT-14 | Media (full only) | Inspect several distinct exercise videos and original pose references. | Video matches exercise, plays and loops, original pose accurate. | NOT TESTED |
| UAT-15 | Privacy | Two separate clean browser profiles open the same deployment. Log different workouts/photos. | Profiles don't show each other's data. Shared profile behavior is documented. | NOT TESTED |

**Acceptance decision:** ☐ Approve ☐ Approve with conditions ☐ Reject

Tester signature: __________________  Owner sign-off: __________________
