const lists = document.querySelector('[data-lists]');
const expansionKey = (path) => `notes:expanded:${path}`;

if (lists) {
  try {
    for (const panel of lists.querySelectorAll('[data-list-path]')) {
      if (localStorage.getItem(expansionKey(panel.dataset.listPath)) !== '1') continue;

      panel.classList.add('show');
      const toggle = lists.querySelector(`.list-toggle[aria-controls="${panel.id}"]`);
      toggle?.classList.remove('collapsed');
      toggle?.setAttribute('aria-expanded', 'true');
    }
  } catch {
    // The default collapsed state still works when storage is unavailable.
  }

  function rememberExpansion(event) {
    const path = event.target.dataset.listPath;
    if (!path) return;

    try {
      const key = expansionKey(path);
      if (event.type === 'show.bs.collapse') localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch {
      // Expanding and collapsing also works without storage.
    }
  }

  lists.addEventListener('show.bs.collapse', rememberExpansion);
  lists.addEventListener('hide.bs.collapse', rememberExpansion);

  // Forward clicks on the row to Chirpy's Bootstrap collapse button.
  lists.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) return;

    const row = event.target.closest('.list-row');
    row?.querySelector('.list-toggle')?.click();
  });
}
