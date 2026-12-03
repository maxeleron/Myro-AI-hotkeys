# AGENTS.md

Chrome MV3 extension, loaded unpacked. No bundler, package manager, tests, or service worker. Root is the folder that contains `manifest.json`.

The maintainer writes in Ukrainian. Reply in the user's language. Keep code, comments, the popup, and the README in English unless a file is already Ukrainian.

## What it does

Adds page-level hotkeys on generative-AI sites. A keydown listener (capture phase) finds a control and runs `dispatchFullClick`. It does not call site APIs and it does not use `chrome.commands`.

## Map

| Path | Role |
| --- | --- |
| `manifest.json` | MV3 manifest. Content scripts and popup. No `commands` and no `permissions`. Human version is `version_name`. |
| `app/app.html`, `app/app.js`, `app/app.css` | Popup cheat sheet only. No `chrome.*` calls. |
| `app/common-agi-script.js` | Shared `dispatchFullClick`, `queryFirst`, `eventToHotkey`, `registerHotkeys`, `cycleMenuOptions`. Must load before the site script. |
| `app/grok/grok-script.js` | Grok hotkeys: next model, new chat, sidebar. |
| `app/gemini/gemini-script.js` | Gemini hotkeys: same three actions. Open and close sidebar are different buttons. |
| `app/chatgpt/chatgpt-script.js` | ChatGPT hotkeys: same three actions. |
| `app/*/ *-styles.css` | Empty placeholders registered in the manifest. |
| `app/icons/` | Toolbar and popup icons. `logo.png` is unused by the manifest. |
| `README.md` | Intent and roadmap. Checkboxes lag behind the code. |

There is no background script, options page, storage, or build step.

## Version

Current version: **2026-12-03f**.

The human version is `YYYY-MM-DD` plus one lowercase letter, `a` through `z`. It lives in `version_name`. The popup does not show it.

Edge and Chrome reject letters and hyphens in `version`, so that field is four dot-separated integers: `YYYY.M.D.N`, with no leading zeros. `N` is the letter's place in the day: `a` is 1, `b` is 2, up to `z` is 26. The current pair is `2026-12-03f` / `2026.12.3.6`.

Each agent run on the same calendar day increments the letter and `N`. A new day starts again at `a` and `N` = 1. Bump both fields together. Do not return to `0.0.x`.

## How a hotkey is registered

1. Add the handler to the site file's `hotkeys` object. The key is the string from `eventToHotkey`: modifiers in order `Ctrl`, `Alt`, `Shift`, `Meta`, then the key. A single character is uppercased. Space becomes `Space`.
2. `event.key` is the character produced by the layout, not the physical key. Ukrainian ЙЦУКЕН puts `Ф` on A, `Т` on N, `С` on C, and `І` on S. Register both the Latin key and that Cyrillic character. Do not drop the Cyrillic pair, and do not substitute the homoglyph (`А` is on F, `Н` is on Y).
3. Call `registerHotkeys(hotkeys)` once at the bottom of the site script.
4. In `manifest.json`, list `app/common-agi-script.js` before the site script. All three hosts do this.
5. Match patterns today:
   - `https://chatgpt.com/*`
   - `https://grok.com/*`
   - `https://gemini.google.com/*`

`registerHotkeys` listens on `document` in the capture phase and calls `preventDefault` plus `stopPropagation` when a combo matches. Only combos that exist in the map are swallowed.

`dispatchFullClick` sends `pointerdown`, `mousedown`, `pointerup`, `mouseup`, then `click`. Sites ignore a bare `.click()`. Keep that sequence. A missing element logs `[Myro] Element not found:` and returns.

`queryFirst(selectors)` walks the selectors in order and returns the first on-screen match. A hidden match is used only when nothing is on screen. Use it for fallbacks. Do not click `querySelector` of a comma-joined list when the order of fallbacks matters.

`cycleMenuOptions({ trigger, label, optionsSelector, timeoutMs = 800, skipText = [] })` clicks `trigger` unless it is already open (`aria-expanded="true"` or `data-state="open"`), waits until `optionsSelector` returns a stable non-empty list, then `dispatchFullClick`s the item after `[aria-checked="true"]`. The last allowed item wraps to the first. No checked item, or a checked item removed by `skipText`, selects the first allowed item. `skipText` drops items whose text contains any of those strings, case-insensitive. Omit it to cycle every item. A second call with the same `label` is ignored until the first finishes. Use this for "next model". Do not copy the wait loop into a site script.

## Hotkeys that actually run

The same three pairs on every site. Selectors were checked in logged-in Edge on 2026-11-24.

ChatGPT:

- Model trigger: `button[data-composer-navigation-target="reasoning"][aria-haspopup="menu"]`, then `button[aria-label="Вибрати модель ChatGPT"]`.
- Options: `[data-radix-menu-content][data-state="open"] [role="menuitemradio"]`.
- New chat: `button[aria-label="Новий чат"]`, then `nav[aria-label="Головна"] button.sidebar-item`. Both strings are Ukrainian.
- Sidebar: `button[aria-controls="app-shell-sidebar"]`, then `button[data-sidebar-destination="builtin:home"]` when the panel is hidden.

Gemini:

- Model trigger: `button[data-test-id="bard-mode-menu-button"]`, then `button[aria-label^="Open mode picker"]`.
- Options: `[data-test-id="gem-mode-menu"] [role="menuitemradio"]`.
- New chat: `[data-test-id="new-chat-button"] a[href="/app"]`, then `a[aria-label="New chat"]`, then any anchor inside `[data-test-id="new-chat-button"]`. The last one covers `/u/N/app`.
- Sidebar open: `button[data-test-id="side-nav-sparkle-button"][aria-expanded="false"]`.
- Sidebar close: `button[aria-label="Close sidebar"][aria-expanded="true"]`.

Grok:

- Model trigger: `#model-select-trigger`. Options: `[role="menu"][aria-labelledby="model-select-trigger"] [role="menuitemcheckbox"]`. The menu lists Auto, Fast, Expert, Build, Heavy. `skipText: ['Build', 'Heavy']` keeps the cycle on Auto, Fast, and Expert. Choosing Build or Heavy on a SuperGrok account opens the accounts.x.ai upgrade page. If Build or Heavy is already selected, the next press selects the first allowed item.
- New chat: `aside button[aria-label="New chat"]`. The button is absent while the sidebar is collapsed. The handler warns and returns. It does not synthesize Ctrl+J.
- Sidebar: `button[aria-controls="app-sidebar"]`, then `button[aria-label="Toggle sidebar"]`.

## Popup

`app/app.js` holds the shortcut lists. `customShortcuts` is shared: `Alt+A` / `Ф` next model, `Alt+N` / `Т` new chat, `Alt+C` / `С` sidebar. Those three render as glass cards. Builtin rows render under "Basic shortcuts" / "Базові клавіші" for the active tab. The lists match the handlers. Do not add a "Суперсили Myro" block.

The header is the logo, "Myro Hotkeys", an EN · UA label switch, and a gear button (`.settings-btn`). The gear is a stub: no click handler and no settings page yet. EN · UA only changes popup labels. It does not change hotkeys. Do not put the version back in the popup.

There is no `commands` key, no `permissions` key, and no service worker. Page hotkeys are content-script listeners only. Do not add `activeTab`: it makes Edge and Chrome show site access on the current tab, including YouTube.

## Do not change without a reason

- Do not "fix" Cyrillic bindings by keeping only Latin keys.
- Do not reorder or omit `common-agi-script.js` in a content-script `js` array.
- Do not replace `dispatchFullClick` with `element.click()` alone.
- Do not add a bundler, framework, or package.json for a one-file edit.
- Do not delete empty CSS files while the manifest still lists them.
- Do not edit `app/icons/` or `logo.png` for a logic change.
- Do not rewrite the popup table to invent shortcuts the content scripts do not run.
- Do not add host permissions or a service worker unless the task needs them.
- Selectors are brittle and tied to each site's DOM. The current set was checked in a logged-in Edge session on 2026-11-24. Read the live control before editing a selector. Do not guess a replacement from memory. ChatGPT new-chat labels are Ukrainian. Gemini sidebar and new-chat labels are English.
- Do not add `commands` back unless a service worker actually listens for `chrome.commands.onCommand`. Cyrillic pairs cannot be expressed there.

## Testing

No automated suite. After a content-script or manifest change:

1. Open `chrome://extensions`, enable Developer mode, Load unpacked on this repo root. If it is already loaded, click Reload.
2. Hard-refresh the target tab. Content scripts do not reinject into an already-open page on extension reload.
3. On `https://chatgpt.com/`, `https://gemini.google.com/app`, and `https://grok.com/`, press `Alt+A`, `Alt+N`, and `Alt+C`, then the same physical keys on the Ukrainian layout (`Ф`, `Т`, `С`). Each `Alt+A` moves to the next model and wraps. On Grok that cycle is Auto → Fast → Expert → Auto and must not land on Build or Heavy. `Alt+C` both opens and closes the sidebar. On Grok, collapse the sidebar and press `Alt+N`: the console should warn and the page should stay put.
4. Open DevTools on the page. A bad selector logs `[Myro] Element not found: …` or `[Myro] Menu options not found: …`.
5. Open the toolbar popup and check the tab you changed. The three custom rows come from `customShortcuts`. Update that list only when the behavior change is intentional.

Popup-only edits need a reload of the popup (close it and open it again). They do not need a page refresh.

## Product gaps (leave them until asked)

README roadmap, not current scope: Claude, Perplexity, Copilot, reordering or hiding models in the popup, user remapping, Google account sync, more UI languages, a settings page.

README raw ideas: move the side panel to the right, project navigation, remember the last tab, open the popup on the AI the user is currently visiting.

README also still lists Grok "project side panel" as not done. The main sidebar toggle on all three sites is `Alt+C` / `Alt+С`.

ChatGPT new-chat strings and Gemini's "Close sidebar" label follow the UI language from the 2026-11-24 check. If a hotkey stops working after a site redesign, confirm the selector in DevTools before rewriting it.
