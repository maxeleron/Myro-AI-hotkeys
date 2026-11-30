'use strict';

// Selectors checked in logged-in Edge on 2026-11-24 (Ukrainian UI).
// TODO: new chat ("Новий чат", "Головна") and the model fallback
// ("Вибрати модель ChatGPT") are Ukrainian labels. The model trigger
// and both sidebar selectors are structural.

const MODEL_TRIGGERS = [
  'button[data-composer-navigation-target="reasoning"][aria-haspopup="menu"]',
  'button[aria-label="Вибрати модель ChatGPT"]',
];
const MODEL_OPTIONS = '[data-radix-menu-content][data-state="open"] [role="menuitemradio"]';
const NEW_CHAT = [
  'button[aria-label="Новий чат"]',
  'nav[aria-label="Головна"] button.sidebar-item',
];
const SIDEBAR = [
  'button[aria-controls="app-shell-sidebar"]',
  'button[data-sidebar-destination="builtin:home"]',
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
