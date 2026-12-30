(() => {
  const root = document.documentElement;
  const key = 'rustysoft-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bar = document.querySelector('meta[name="theme-color"]');
  let preference;
  let button;
  let switching = false;

  function apply() {
    const dark = preference ? preference === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    if (bar) bar.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (button) {
      button.textContent = dark ? '☼' : '☾';
      button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }

  function restore(value) {
    preference = ['light', 'dark'].includes(value) ? value : null;
    apply();
  }

  try { restore(localStorage.getItem(key)); }
  catch { restore(null); }
  system.addEventListener('change', () => { if (!preference) apply(); });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore(event.newValue);
  });

  async function toggle() {
    if (switching) return;
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    let applied = false;
    function change() {
      if (applied) return;
      applied = true;
      restore(next);
      try { localStorage.setItem(key, next); }
      catch { /* Keep the in-memory choice when storage is blocked. */ }
    }
    if (!document.startViewTransition || reduced.matches || !root.animate) {
      change();
      return;
    }
    switching = true;
    let transition;
    try {
      const box = button.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
      transition = document.startViewTransition(change);
      await transition.ready;
      const animation = root.animate({
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
      }, {
        duration: 600, easing: 'cubic-bezier(.65,0,.35,1)',
        pseudoElement: '::view-transition-new(root)', fill: 'both'
      });
      await animation.finished;
      await transition.finished;
    } catch {
      transition?.skipTransition();
      change();
    } finally {
      switching = false;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('.theme');
    apply();
    button?.addEventListener('click', toggle);
  }, { once: true });
})();
