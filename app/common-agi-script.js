'use strict';

/**
 * Shared helpers for site content scripts.
 * Must load before the site script: registerHotkeys(), dispatchFullClick(),
 * queryFirst(), cycleMenuOptions().
 */

const cycleLocks = new Set();

function dispatchFullClick(el, label) {
  if (!el) {
    console.warn('[Myro] Element not found:', label);
    return;
  }

  const opts = { bubbles: true, cancelable: true, view: window };
  el.dispatchEvent(new PointerEvent('pointerdown', opts));
  el.dispatchEvent(new MouseEvent('mousedown', opts));
  el.dispatchEvent(new PointerEvent('pointerup', opts));
  el.dispatchEvent(new MouseEvent('mouseup', opts));
  el.click();
}

function isOnScreen(el) {
  if (!(el instanceof Element)) return false;
  const style = getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function queryFirst(selectors) {
  let fallback = null;
  for (const selector of selectors) {
    const found = [...document.querySelectorAll(selector)];
    if (!fallback && found[0]) fallback = found[0];
    const visible = found.find(isOnScreen);
    if (visible) return visible;
  }
  return fallback;
}

function isMenuOpen(el) {
  return el.getAttribute('aria-expanded') === 'true' || el.getAttribute('data-state') === 'open';
}

function eventToHotkey(event) {
  const parts = [];
  if (event.ctrlKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  if (event.metaKey) parts.push('Meta');

  let key = event.key;
  if (key === ' ') key = 'Space';
  else if (key.length === 1) key = key.toUpperCase();

  parts.push(key);
  return parts.join('+');
}

function registerHotkeys(hotkeys) {
  document.addEventListener('keydown', (event) => {
    const combo = eventToHotkey(event);
    const handler = hotkeys[combo];
    if (!handler) return;

    event.preventDefault();
    event.stopPropagation();
    handler();
  }, true);
}

function waitForElements(selector, timeoutMs) {
  return new Promise((resolve) => {
    const started = Date.now();
    let lastCount = -1;
    let stableTicks = 0;

    const tick = () => {
      const found = document.querySelectorAll(selector);
      const count = found.length;

      if (count > 0 && count === lastCount) stableTicks += 1;
      else stableTicks = 0;
      lastCount = count;

      // Two identical non-empty reads, so a menu that streams its items
      // is not cycled from a partial list.
      if (count > 0 && stableTicks >= 1) {
        resolve([...found]);
        return;
      }
      if (Date.now() - started >= timeoutMs) {
        resolve(count > 0 ? [...found] : null);
        return;
      }
      setTimeout(tick, 40);
    };

    tick();
  });
}

function optionText(el) {
  return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Open `trigger`, wait until `optionsSelector` matches, then click the item
 * after the one with aria-checked="true". The last item wraps to the first.
 * `skipText` drops items whose text contains any of those strings, case-insensitive.
 * If the checked item was skipped, the next press selects the first allowed item.
 * A second call with the same label is ignored while the first is in flight.
 */
async function cycleMenuOptions({ trigger, label, optionsSelector, timeoutMs = 800, skipText = [] }) {
  if (!trigger) {
    console.warn('[Myro] Element not found:', label);
    return;
  }
  if (cycleLocks.has(label)) return;

  cycleLocks.add(label);
  try {
    if (!isMenuOpen(trigger)) {
      dispatchFullClick(trigger, label);
    }

    const options = await waitForElements(optionsSelector, timeoutMs);
    if (!options) {
      console.warn('[Myro] Menu options not found:', label);
      return;
    }

    const skipped = skipText.map((word) => String(word).toLowerCase());
    const allowed = skipped.length
      ? options.filter((el) => !skipped.some((word) => optionText(el).includes(word)))
      : options;

    if (!allowed.length) {
      console.warn('[Myro] No allowed menu options:', label);
      return;
    }

    const current = options.find((el) => el.getAttribute('aria-checked') === 'true');
    const currentIndex = current ? allowed.indexOf(current) : -1;
    const next = allowed[(currentIndex + 1) % allowed.length];
    dispatchFullClick(next, label + ' option');
  } finally {
    cycleLocks.delete(label);
  }
}
