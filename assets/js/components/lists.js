// Forward clicks on the row to Chirpy's Bootstrap collapse button.
document.querySelector('[data-lists]')?.addEventListener('click', (event) => {
  if (event.target.closest('a, button')) return;

  const row = event.target.closest('.list-row');
  row?.querySelector('.list-toggle')?.click();
});
