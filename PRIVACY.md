# Privacy and storage

- No login, analytics service, cloud sync, or Google Drive integration is included in this candidate. The content security policy restricts connections and third-party resources.
- Workout and settings data are stored in localStorage. Processed progress photos are stored in IndexedDB. They are not encrypted by the application. Other people using the same browser profile/origin can access them. Separate profiles/origins use separate storage by normal browser rules; this is not an authentication boundary within a shared profile.
- Camera access is initiated only when the user chooses to activate it (or switch camera). Microphone is not requested. Live capture depends on HTTPS or localhost and browser permissions. The app stops tracks on closing/replacing the modal, page hide, and tab hiding; real device behavior still needs testing.
- The selected/captured photo is cropped/resized locally before saving. Only use images you are comfortable storing locally. Photo storage quota and browser eviction vary.
- The JSON backup includes workout, routines, settings, and planner data, not photo files. Download each stored photo from its viewer; the downloaded image is the processed image. Keep originals separately if needed.
- Import replaces the workout state after validation and confirmation; it refuses imports that would orphan existing photo check-ins. It uses conservative text validation and may reject backups with certain characters (`<`, `>`, double quote or backtick in string values). Verify and back up before importing. No V9 data migration is automatic.
- Delete a photo from the viewer; deleting a workout also deletes its associated photos. Clear all local data removes the photo store and workout state. Browser storage clearing also removes data; recovery is not guaranteed.
- The local launcher binds only to 127.0.0.1. GitHub Pages and other hosting providers may record normal web requests; their privacy policies apply.

This is a technical data-handling notice, not a legal compliance certification. Do not submit sensitive data to GitHub Issues or public repositories.
