const customShortcuts = [
  { shortcut: "<kbd>Alt</kbd> + <kbd>A</kbd> / <kbd>Ф</kbd>", action: "Next model", type: "custom" },
  { shortcut: "<kbd>Alt</kbd> + <kbd>N</kbd> / <kbd>Т</kbd>", action: "New chat", type: "custom" },
  { shortcut: "<kbd>Alt</kbd> + <kbd>C</kbd> / <kbd>С</kbd>", action: "Collapse/expand sidebar", type: "custom" }
];

const shortcutsData = {
  chatgpt: [
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>/</kbd>", action: "Show all shortcuts", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd>", action: "New chat", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>K</kbd>", action: "Search chats", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>M</kbd>", action: "Select model / thinking effort", type: "builtin" },
    { shortcut: "<kbd>Shift</kbd> + <kbd>Esc</kbd>", action: "Focus input field", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd>", action: "Toggle sidebar", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>;</kbd>", action: "Copy last code block", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>C</kbd>", action: "Copy last response", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Backspace</kbd>", action: "Delete current chat", type: "builtin" },
    ...customShortcuts
  ],
  gemini: [
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd>", action: "New chat", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>K</kbd>", action: "Search conversations", type: "builtin" },
    ...customShortcuts
  ],
  grok: [
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>B</kbd>", action: "Toggle sidebar", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>J</kbd>", action: "Switch to Default chat", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd>", action: "Switch to Private chat", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>K</kbd>", action: "Search", type: "builtin" },
    { shortcut: "<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>M</kbd>", action: "Change reasoning / model", type: "builtin" },
    ...customShortcuts
  ]
};

const platformNames = {
  chatgpt: 'ChatGPT',
  gemini: 'Gemini',
  grok: 'Grok'
};

const ui = {
  en: {
    settings: 'Settings',
    hint: 'Keyboard shortcuts to accelerate your AI workflow',
    basic: 'Basic shortcuts',
    actions: {}
  },
  ua: {
    settings: 'Налаштування',
    hint: 'Гарячі клавіші для швидшої роботи з ШІ',
    basic: 'Базові клавіші',
    actions: {
      'Next model': 'Наступна модель',
      'New chat': 'Новий чат',
      'Collapse/expand sidebar': 'Згорнути/розгорнути сайдбар',
      'Show all shortcuts': 'Показати всі шорткати',
      'Search chats': 'Пошук чатів',
      'Select model / thinking effort': 'Вибір моделі / зусилля',
      'Focus input field': 'Фокус на полі вводу',
      'Toggle sidebar': 'Згорнути сайдбар',
      'Copy last code block': 'Копіювати останній код',
      'Copy last response': 'Копіювати останню відповідь',
      'Delete current chat': 'Видалити поточний чат',
      'Search conversations': 'Пошук розмов',
      'Switch to Default chat': 'Звичайний чат',
      'Switch to Private chat': 'Приватний чат',
      'Search': 'Пошук',
      'Change reasoning / model': 'Змінити модель'
    }
  }
};

const LANG_KEY = 'myro-popup-lang';
let lang = 'en';
let platform = 'chatgpt';

function readLang() {
  try {
    return localStorage.getItem(LANG_KEY) === 'ua' ? 'ua' : 'en';
  } catch {
    return 'en';
  }
}

function actionLabel(action) {
  return ui[lang].actions[action] || action;
}

function renderShortcuts(nextPlatform) {
  platform = nextPlatform;
  const cards = document.getElementById('customCards');
  const list = document.getElementById('builtinList');
  const title = document.getElementById('builtinTitle');
  cards.replaceChildren();
  list.replaceChildren();
  title.textContent = `${ui[lang].basic} · ${platformNames[platform] || platform}`;

  (shortcutsData[platform] || []).forEach((item) => {
    const keys = document.createElement('span');
    keys.className = 'keys';
    keys.innerHTML = item.shortcut;

    const action = document.createElement('span');
    action.className = 'action';
    action.textContent = actionLabel(item.action);

    if (item.type === 'custom') {
      const card = document.createElement('article');
      card.className = 'hotkey-card';
      card.append(keys, action);
      cards.appendChild(card);
      return;
    }

    const row = document.createElement('li');
    row.append(keys, action);
    list.appendChild(row);
  });
}

function applyChrome() {
  document.documentElement.lang = lang === 'ua' ? 'uk' : 'en';
  const heading = document.querySelector('h1');
  heading.title = ui[lang].hint;
  const gear = document.querySelector('.settings-btn');
  gear.title = ui[lang].settings;
  gear.setAttribute('aria-label', ui[lang].settings);
  document.querySelectorAll('.lang-btn').forEach((button) => {
    button.classList.toggle('active', button.dataset.lang === lang);
  });
  renderShortcuts(platform);
}

document.addEventListener('DOMContentLoaded', () => {
  lang = readLang();
  const tabs = document.querySelectorAll('.tab-btn');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((button) => {
        const active = button === tab;
        button.classList.toggle('active', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderShortcuts(tab.getAttribute('data-platform'));
    });
  });

  document.querySelectorAll('.lang-btn').forEach((button) => {
    button.addEventListener('click', () => {
      lang = button.dataset.lang === 'ua' ? 'ua' : 'en';
      try {
        localStorage.setItem(LANG_KEY, lang);
      } catch {
        // The popup still switches for this open.
      }
      applyChrome();
    });
  });

  applyChrome();
});
