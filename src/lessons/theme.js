(() => {
  const key = 'mathforge-reading-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const choices = {system: '跟隨系統', light: '淺色模式', dark: '深色模式'};
  const valid = value => Object.hasOwn(choices, value) ? value : 'system';
  let preference = 'system';
  try { preference = valid(localStorage.getItem(key)); } catch {}
  let select;

  function apply() {
    const dark = preference === 'dark' || (preference === 'system' && system.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    if (select) {
      select.value = preference;
      select.title = '閱讀主題 · ' + choices[preference];
    }
  }

  // This classic script runs in the head before the styles or lesson body load.
  apply();
  system.addEventListener('change', apply);
  addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    preference = valid(event.newValue);
    apply();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const target = document.querySelector('.masthead, [data-theme-slot]');
    if (!target) return;
    const control = document.createElement('label');
    control.className = 'theme-control';
    control.innerHTML =
      '<svg class="theme-sun" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>' +
      '<svg class="theme-moon" aria-hidden="true" viewBox="0 0 24 24"><path d="M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z"/></svg>' +
      '<select aria-label="閱讀主題"></select>';
    select = control.querySelector('select');
    for (const [value, label] of Object.entries(choices)) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      select.append(option);
    }
    select.addEventListener('change', () => {
      preference = valid(select.value);
      try { localStorage.setItem(key, preference); } catch {}
      apply();
    });
    target.append(control);
    apply();
  });
})();
