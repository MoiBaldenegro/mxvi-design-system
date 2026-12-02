/* MXVI theme preferences. Load in the head to apply before the first paint. */
(function () {
  'use strict';

  if (window.MXVITheme) return;

  var options = Object.freeze({
    system: 'System',
    dark: 'Indigo night',
    light: 'Light',
    inverted: 'Inverted · Logo orange',
    'pantone-2027': 'Pantone 2027 · Aqua Splash',
  });
  var choices = Object.keys(options);
  var root = document.documentElement;
  var selector = 'select[data-mx-theme-select]';
  var key = document.currentScript?.getAttribute('data-mx-theme-key') || 'mxvi.theme';
  var media = window.matchMedia('(prefers-color-scheme: light)');
  var preference;
  var theme;

  function isKnown(value) {
    return typeof value === 'string' && Object.prototype.hasOwnProperty.call(options, value);
  }

  function read() {
    try {
      var stored = window.localStorage.getItem(key);
      if (isKnown(stored)) return stored;
    } catch {
      // The app may run in a sandbox or with storage disabled.
    }
    return 'system';
  }

  function init(scope) {
    (scope || document).querySelectorAll(selector).forEach(function (select) {
      if (choices.length !== select.options.length || choices.some(function (id, index) {
        return select.options[index].value !== id;
      })) {
        var labels = new Map(Array.from(select.options, function (option) {
          return [option.value, option.textContent];
        }));
        select.replaceChildren(...choices.map(function (id) {
          return new Option(labels.get(id) || options[id], id);
        }));
      }
      select.value = preference;
      select.disabled = false;
    });
  }

  function get() {
    return { preference: preference, theme: theme };
  }

  function apply(value) {
    var previous = preference;
    var resolved = value === 'system' ? (media.matches ? 'light' : 'dark') : value;
    var changed = previous !== value || theme !== resolved;
    preference = value;
    theme = resolved;
    root.setAttribute('data-mx-theme', theme);
    if (!changed) return;

    init(document);
    if (previous !== undefined) {
      document.dispatchEvent(new CustomEvent('mxvi:themechange', { detail: get() }));
    }
  }

  function set(value) {
    if (!isKnown(value)) throw new RangeError('Unknown MXVI theme preference');
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Still apply the choice for the current page.
    }
    apply(value);
  }

  window.MXVITheme = Object.freeze({ options: options, get: get, set: set, init: init });
  apply(read());

  document.addEventListener('change', function (event) {
    if (event.target.matches?.(selector) && isKnown(event.target.value)) set(event.target.value);
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(document); });
  }

  media.addEventListener('change', function () {
    if (preference === 'system') apply(preference);
  });
  window.addEventListener('storage', function (event) {
    try {
      if (event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }
    if (event.key === key || event.key === null) apply(read());
  });
})();
