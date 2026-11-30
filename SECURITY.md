# Security

## Scope

This is a local-first prototype/RC, not a hardened multi-user cloud service. The Google Apps Script and Netlify Drive proxy from V9 were intentionally removed; do not restore them for a public deployment without independent authentication, authorization, ownership checks and isolation. If a V9 deployment is already online, disable its legacy backend and rotate any exposed credentials separately; changing this source package cannot revoke an existing deployment.

## Implemented controls

New isolated storage keys, no seeded private history, no server-side secrets, restrictive Content Security Policy, image input size/type check, local storage transactions, backup schema/identifier validation and prototype-pollution rejection. Camera activation is user-driven and tracks are stopped when leaving capture. Node mock tests verify selected logic and simulated failure handling; this is not a full vulnerability scan or penetration test.

## Reporting

Contact the repository owner privately for suspected security or privacy issues; do not include photos, tokens, backups, or personal data in a public issue. No private email address is asserted here. The owner should enable private vulnerability reporting on GitHub if available.
