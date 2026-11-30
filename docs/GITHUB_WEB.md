# GitHub Web — upload and release

**DO NOT upload this full-media edition.** The package is for authorized local validation. The following instructions are for the public-source candidate only, after permission and QA gates are met.

## Stage 1 — safe staging via browser

1. Your repository currently exists at `https://github.com/erlanggaputro/air-gym-tracker` (from the supplied screenshot). Change its visibility to Private temporarily through Settings → General → Danger Zone → Change repository visibility. If you prefer, create a separate private staging repository instead. Don't upload the original V9 or full-media package to a public repo.
2. Extract the **V10 Public Candidate** ZIP. The root contains `index.html` and the `src`, `data`, `assets`, `qa`, `docs` folders. Do not upload the ZIP as your source tree.
3. In the GitHub repository, select Add file → Upload files. Drag the root **contents**, not the enclosing parent folder, into the upload area so `index.html` appears at repository root. Check the existing README will be updated rather than duplicated. The public ZIP is under 100 files, designed for the typical browser upload limit (verify the current interface). If folder drag is unavailable, upload folder contents while navigating to the correct folder in GitHub. Preserve relative paths. Do not add personal backups or the private media pack.
4. Show hidden files in Finder using Command+Shift+Period. Upload `.gitignore`, `.nojekyll`, and `.github` too; if the web interface skips them, create each using Add file → Create new file and its path (for example `.github/workflows/qa.yml`). Compare the resulting tree with the extracted folder.
5. Commit message: `Prepare Air Gym Tracker v10.0.0-rc.1 for public testing`. Verify files appear in correct paths.
6. Go to Actions. The workflow tests the Node harness on push and offers a browser-smoke job; review actual results. The workflow itself is not verified live yet. Run acceptance tests from `TRY_ON.md` on real devices.

## Stage 2 — publish the website only after exit criteria

1. Confirm documented rights for the pose/icon assets (and any other media you plan to publish), choose your application-code license, and record tester sign-off.
2. Change repository visibility to Public when approved.
3. Settings → Pages → Build and deployment: Deploy from a branch → `main` → `/ (root)` → Save. UI may vary. If Pages is unavailable on your plan, deploy static root using a supported hosting provider such as Netlify. No Drive environment variables or functions are required.
4. After GitHub displays the deployment URL, use that exact URL. Expected example: `https://erlanggaputro.github.io/air-gym-tracker/` — not yet verified active. Test its actual HTTPS URL on desktop and mobile, then add to repository About → Website.

## Stage 3 — downloadable release

Create Release with tag `v10.0.0-rc.1`, title `Air Gym Tracker V10 — Public Release Candidate`. Select pre-release if still an RC. Attach the public ZIP after rights approval. GitHub also supplies Source code ZIP. Do not attach the original V9, private full-media package, personal backups, or screenshots containing real progress photos. Use stable `v10.0.0` only after all mandatory tests pass and documented approval.

Sample release notes: `Local-first public-source candidate; clean workout history, local progress photos, improved timer/swipe/PR behavior, repository-ready documentation. Third-party exercise media excluded. Real-device testing status: see QA exit ticket.`
