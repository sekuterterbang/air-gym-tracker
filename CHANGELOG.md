# Changelog

## 10.0.0-rc.1 — Candidate (derived from supplied V9)

### Changed
- Split original 21 classic JavaScript blocks into ordered source files; separate the 1,324 exercise records and media manifest. Retained CSS ordering and UI structure. Extracted exact overlay images to relative paths.
- New isolated local state and photo DB; removed the three actual historical workouts, private summary and old-store deletion behavior. Eight generic templates with blank weight/repetition targets remain.
- Public candidate excludes Gym visual exercise media; local full-media edition preserves the original bytes. Both preserve pose references and icon subject to rights verification.
- Removed unauthenticated cloud backend and endpoint settings; local photo gallery only. Added local image download, clear/delete integration, input validation and storage transaction error handling.
- Fixed pause/resume cross-scope banner reference and elapsed time; persisted active rest intervals and restored them on reload; fixed full swipe handler scope/cancellation and last-set guard; improved PR dashboard warmup exclusion and tie-breaking.
- Preserved calendar/planner fields in backup validation, stripped endpoint, required confirmation, blocked orphaning photo imports; JSON remains workout-only.
- Preserved data and Indonesian instructions, prioritized specific exercise matches in system routine generation; added README, privacy/security notices, local launcher, QA harness, test evidence and GitHub deployment guide.

### Known limits
- Real browser rendering, camera, storage quota, real pointer/touch events, Safari/Android and live deployment not verified in this environment. The browser smoke script is provided but not yet run successfully.
- Image rights and final publication approval outstanding. No claim of zero defects.
- No cloud sync, user accounts, complete photo backup, or auto migration of V9 data. Imported backups with unsupported characters may need review. Source code uses legacy patch layers; deeper modular refactoring is postponed to avoid changing more behavior without browser tests.
