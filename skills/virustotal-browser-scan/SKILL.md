---
name: virustotal-browser-scan
description: "Use to scan a local file on VirusTotal through the web UI without an API key, reading the vendor verdict; also for checking whether a hash was already scanned."
---

# VirusTotal scan via browser (no API key)

## Check first
- Compute SHA-256. Open `https://www.virustotal.com/gui/file/<sha256>`. "Item not found" means it was never scanned.

## Upload
- Uploads are public. Only send files you are allowed to share.
- Use Playwright/CDP `page.waitForFileChooser()` and `mouse.click` on "Choose file" (about 683,530), then `fc.accept([path])`.
- `uploadFile` on the input does not stage the file here (shadow DOM). Use the file chooser.
- Click "Confirm upload" (about 683,572). Wait 15–60 s for the redirect to `/gui/file/<sha256>`.

## Read verdict
- Walk `shadowRoot` trees and match `(\d+)/(\d+) security vendors? flagged`.
- Record the flagged count, total, and SHA-256 in the report.

## Interpreting flags
- Heuristic false positives are common for EmptyWorkingSet calls, Run-key persistence, and self-update code. Bkav-type engines trip on these.
- Do not claim a false positive is proven from a vendor count. Say "N/M flagged; heuristic patterns X, Y present" and mark conclusions [INFERENCE].

## Cleanup
- Close the browser when done.
