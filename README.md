# YT-Recorder
A browser extension prototype that adds a **Record** button beneath YouTube videos. When clicked, it attempts to capture the video and its audio directly, then saves the result as a WebM file. If direct capture fails or produces no data, it asks the browser to capture the tab instead.

![Record button in YouTube's action menu](./record_button_screenshot.png)

## Features
- Adds a **Record/Stop** button to YouTube's video action area.
- Saves recordings as `.webm` files.
- Watches for YouTube's dynamically loaded video pages.

## Installation
Support varies by browser; use a browser that still supports the *Manifest V2* extension, *Firefox Extension APIs*, and standard *Web APIs*. You may also adapt the extension for your browser's current extension format.

**Setting up steps:**
1. Save the provided code into the following files:
    - `manifest.json`; the manifest object
    - `content.js`; the YouTube page recording code
    - `background.js`; the tab-recording code
2. Create a `styles.css` file or use the provided one; the manifest references it.
3. Open your browser's extension management page.
4. Enable developer or extension-debugging mode.
5. Choose *Load unpacked* (or the browser's equivalent) and select the project folder. You may also add the extension as a *Temporary Add-on* if that doesn't work.
6. Open or reload a YouTube video page.

If the button does not appear, reload the extension and the page.

## Usage
Click **Record** beneath a video to start recording. Click **Stop** to finish and save the recording. If the browser prompts you to choose what share for tab capture, select the YouTube tab and grant the requested permissions.

## Notes
- Recording may require browser permission and can be restricted by browser settings, video playback conditions, or site behavior.
- The fallback path starts tab capture, but this code does not provide a separate **Stop** button for that background recording and instead relies on the captured stream ending.
- The manifest does not declare an explicit permission for tab capture, and browser APIs and permission requirements differ. You may need to update the manifest and implementation for your target browser.
- Record only content you are authorized to capture, and follow applicable copyright rules and YouTube's terms.