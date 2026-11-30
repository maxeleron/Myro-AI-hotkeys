'use strict';

// Selectors checked in logged-in Edge on 2026-11-24.
// Open and close are different buttons.
// TODO: "Open mode picker", "New chat", and "Close sidebar" are English labels.

const MODEL_TRIGGERS = [
  'button[data-test-id="bard-mode-menu-button"]',
  'button[aria-label^="Open mode picker"]',
];
const MODEL_OPTIONS = '[data-test-id="gem-mode-menu"] [role="menuitemradio"]';
const NEW_CHAT = [
  '[data-test-id="new-chat-button"] a[href="/app"]',
  'a[aria-label="New chat"]',
  // TODO: account paths like /u/1/app do not use href="/app".
  '[data-test-id="new-chat-button"] a',
];
const SIDEBAR = [
  'button[aria-label="Close sidebar"][aria-expanded="true"]',
  'button[data-test-id="side-nav-sparkle-button"][aria-expanded="false"]',
];

function cycleModel() {
  cycleMenuOptions({
    trigger: queryFirst(MODEL_TRIGGERS),
    label: 'Model selector',
    optionsSelector: MODEL_OPTIONS,
  });
}

function newChat() {
  dispatchFullClick(queryFirst(NEW_CHAT), 'New chat');
}

function toggleSidebar() {
  dispatchFullClick(queryFirst(SIDEBAR), 'Sidebar toggle');
}

const hotkeys = {
  // Physical A. Ukrainian ЙЦУКЕН emits Ф.
  'Alt+A': cycleModel,
  'Alt+Ф': cycleModel,

  // Physical N. Ukrainian ЙЦУКЕН emits Т.
  'Alt+N': newChat,
  'Alt+Т': newChat,

  // Physical C. Ukrainian ЙЦУКЕН emits С.
  'Alt+C': toggleSidebar,
  'Alt+С': toggleSidebar,
};

registerHotkeys(hotkeys);
