# Screenshots — how to take the four in each environment

Supporting file for the `design-review` guide. Save the screenshots outside what goes
into the repository (e.g. `.review/`, in `.gitignore`).

## The agent's browser tool

If the session has a browser tool (Claude in Chrome, the editor's preview, another),
use it: open the development server URL, resize to 1440 and 390 wide, switch the theme
through the page's control or the `data-theme` attribute on `<html>`, and capture
scrolling the whole page.

## Playwright (web)

If the project already has Playwright, or it can run without installing into the
project (`npx playwright`), the script below takes the four screenshots, turns on
`prefers-reduced-motion` and measures horizontal scrolling. Save it outside `src/`
(e.g. `.review/capture.mjs`) and run it with the development server up:

```js
// node .review/capture.mjs http://localhost:5173/route
import { chromium } from 'playwright';

const url = process.argv[2];
const browser = await chromium.launch();
for (const width of [1440, 390]) {
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      colorScheme: theme,
      reducedMotion: 'reduce',
    });
    await page.goto(url, { waitUntil: 'networkidle' });
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.screenshot({ path: `.review/${width}-${theme}.png`, fullPage: true });
    console.log(`${width} ${theme}: horizontal scrolling ${extra > 0 ? `YES (+${extra}px)` : 'no'}`);
    await page.close();
  }
}
await browser.close();
```

A single screenshot from the command line:

```bash
npx playwright screenshot --viewport-size=390,844 --color-scheme=dark --full-page http://localhost:5173 .review/390-dark.png
```

## Headless Chrome or Edge, without Playwright

```bash
chrome --headless=new --screenshot=.review/390-light.png --window-size=390,844 http://localhost:5173
```

(On Windows, the executable is `msedge` or the full path to `chrome.exe`.) The command
line does not emulate the dark theme: use the page's theme control, the
`data-theme="dark"` attribute, or talk to the browser through the DevTools protocol
(`Emulation.setEmulatedMedia` with `prefers-color-scheme: dark`).

## Django

Same as the web: run `python manage.py runserver` with example data loaded (a fixture
or a factory, never a copy of production: `veritas-en:lgpd`) and capture the URL.

## React Native / Expo

Run the app in the simulator or emulator (`npx expo start`, then `i` or `a`).

| | iOS (simulator) | Android (emulator) |
|---|---|---|
| Screenshot | `xcrun simctl io booted screenshot .review/ios-light.png` | `adb exec-out screencap -p > .review/android-light.png` |
| Dark theme | `xcrun simctl ui booted appearance dark` | `adb shell cmd uimode night yes` |
| Maximum font | Settings → Accessibility → Display & Text Size | `adb shell settings put system font_scale 2.0` |

Widths: a small device (iPhone SE or equivalent, ~375) and a large one. On a tablet, if
the app supports it. Without a simulator or emulator, capture through Expo Go on a
physical device and say so in the report.
