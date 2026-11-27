const toggle = document.getElementById('mode-toggle');
const menu = document.getElementById(toggle.getAttribute('aria-controls'));
const options = menu.querySelectorAll('button[data-theme-mode]');

toggle.addEventListener('shown.bs.dropdown', () => {
  for (const option of options) {
    option.setAttribute('aria-pressed', String(option.classList.contains('active')));
  }
});

toggle.addEventListener('hidden.bs.dropdown', (event) => {
  const selected = event.clickEvent?.target.closest('button[data-theme-mode]');
  if (menu.contains(selected)) toggle.focus({ preventScroll: true });
});
