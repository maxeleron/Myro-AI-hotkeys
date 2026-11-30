'use strict';

// Confirmed on a logged-in grok.com session.
const MODEL_TRIGGER = '#model-select-trigger';
const MODEL_OPTIONS = '[role="menu"][aria-labelledby="model-select-trigger"] [role="menuitemcheckbox"]';
const NEW_CHAT = 'aside button[aria-label="New chat"]';

function cycleModel() {
  cycleMenuOptions({
    trigger: document.querySelector(MODEL_TRIGGER),
    label: 'Model selector',
    optionsSelector: MODEL_OPTIONS,
    // SuperGrok sends Build and Heavy to the accounts.x.ai upgrade page.
    skipText: ['Build', 'Heavy'],
  });
}

function newChat() {
  const btn = document.querySelector(NEW_CHAT);
  // The control is not in the DOM while the sidebar is collapsed.
  if (!btn) {
    console.warn('[Myro] Element not found:', 'New chat (sidebar collapsed)');
    return;
  }
  dispatchFullClick(btn, 'New chat');
}

function toggleSidebar() {
  const btn = queryFirst([
    'button[aria-controls="app-sidebar"]',
    'button[aria-label="Toggle sidebar"]',
  ]);
  dispatchFullClick(btn, 'Sidebar toggle');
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
