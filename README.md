# Text Extractor Chrome Extension (MV3)

This extension extracts the main text content from the current page and displays it in the popup.

## Install (Load Unpacked)

1. Build not required. Open Chrome and go to `chrome://extensions`.
2. Enable **Developer mode** (toggle in the top-right).
3. Click **Load unpacked** and select this folder: `~/ai-chrome-extension`.
4. Pin the extension if desired.

## Usage

- Open any article or post page.
- Click the extension icon. The popup will display the extracted text.
- Click **Refresh** to re-run extraction after the page changes.

## Notes

- Runs a content script on all pages; it attempts to find the main readable area using simple heuristics (`article`, `main`, `[role=main]`, common content classes) and falls back to the largest text block.
- No network calls; everything runs locally.
- If you need better accuracy, consider integrating Mozilla Readability or site-specific selectors.

## Files

- `manifest.json`: MV3 configuration
- `content.js`: Extracts and returns the page's main text
- `popup.html`: UI shell for the popup
- `popup.js`: Requests text from the content script and renders it
