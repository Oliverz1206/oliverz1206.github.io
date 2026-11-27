const filter = document.getElementById('publication-filter');
const list = document.getElementById('post-list');
const cards = [...list.querySelectorAll('[data-author-role]')];
const pageSize = Math.max(1, Number(list.dataset.pageSize) || 12);
const controls = document.getElementById('publication-page-controls');
const previous = controls.querySelector('[data-step="-1"]');
const next = controls.querySelector('[data-step="1"]');
const pageInfo = controls.querySelector('[data-page-info]');
const empty = document.getElementById('publication-filter-empty');
const status = document.getElementById('publication-filter-status');
let page = 1;

function update() {
  const role = filter.querySelector('input:checked').value;
  const matching = cards.filter((card) => card.dataset.authorRole === role);
  const totalPages = Math.max(1, Math.ceil(matching.length / pageSize));
  const start = (page - 1) * pageSize;
  const visible = new Set(matching.slice(start, start + pageSize));

  filter.dataset.selection = role;
  for (const card of cards) card.hidden = !visible.has(card);
  empty.hidden = matching.length > 0;
  status.textContent = `${matching.length} ${matching.length === 1 ? 'publication' : 'publications'}. Page ${page} of ${totalPages}.`;
  controls.hidden = totalPages === 1;
  pageInfo.textContent = `${page} / ${totalPages}`;
  previous.disabled = page === 1;
  next.disabled = page === totalPages;
}

filter.addEventListener('change', () => {
  page = 1;
  update();
});

for (const button of [previous, next]) {
  button.addEventListener('click', () => {
    page += Number(button.dataset.step);
    update();
  });
}

update();
filter.hidden = false;
