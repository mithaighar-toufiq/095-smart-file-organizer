# #95 Smart File Organizer — Beginner

Pick a pile of files and get a clean organization plan grouped into folders.

## Features
- Drag-and-drop or click-to-choose, many files at once
- Categorizes by extension: Images, Documents, Videos, Audio, Archives, Code, Installers, Fonts, Other, No extension
- Per-folder file count, total size, share-of-total bar, files sorted largest-first
- Possible-duplicate detection (same name + same size)
- Summary stats: file count, total size, folders in plan, duplicates
- Downloadable organization report (.txt) and plan (.csv) with a suggested folder per file

## How to run
Double-click `index.html`. Works fully offline via `file://`.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript, File API (names/sizes only), Blob downloads. No libraries, no CDN.

## Honest limitations
- **A browser page cannot move, rename or delete your real files** — that is blocked for security. This tool makes the plan and report; you (or a script using the CSV) do the moving.
- Only file names and sizes are read. File contents are never opened and nothing is uploaded anywhere.
- Duplicate detection is name+size only, not a content hash — verify before deleting.
- Folders dropped in may only expose their top-level files depending on the browser; selecting files directly is most reliable.

Built by MITHAIGHAR TOUFIQ
