document.documentElement.dataset.theme = localStorage.getItem('kinfolk_theme') || 'light';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);

let allReleases = [];

function renderReleases(q = '') {
  const term = q.trim().toLowerCase();
  const container = document.getElementById('release-list');
  if (!container) return;

  const filtered = allReleases.map(rel => {
    if (!term) return rel;
    const headerMatch = (rel.version + ' ' + rel.tag + ' ' + rel.summary + ' ' + rel.date).toLowerCase().includes(term);
    const sections = (rel.sections || []).map(sec => ({
      ...sec,
      items: headerMatch
        ? sec.items
        : (sec.items || []).filter(it => (sec.title + ' ' + it.badge + ' ' + it.text).toLowerCase().includes(term))
    })).filter(sec => sec.items.length > 0);
    if (!headerMatch && !sections.length) return null;
    return { ...rel, sections };
  }).filter(Boolean);

  if (!filtered.length) {
    container.innerHTML = '<section class="release-card"><p class="release-summary">No matching updates found.</p></section>';
    return;
  }

  container.innerHTML = filtered.map(rel => `
    <article class="release-card" id="v${esc(rel.version)}">
      <div class="release-top">
        <div class="release-ver">
          <strong>v${esc(rel.version)}</strong>
          <span class="release-tag">${esc(rel.tag)}</span>
        </div>
        <span class="release-date">${esc(rel.date)}</span>
      </div>
      <p class="release-summary">${esc(rel.summary)}</p>
      ${(rel.sections || []).map(sec => `
        <div class="release-section">
          <h3>${esc(sec.title)}</h3>
          <ul class="release-items">
            ${(sec.items || []).map(it => {
              const b = String(it.badge || 'New').toLowerCase();
              const cls = b.includes('improv') ? 'improved' : b.includes('fix') ? 'fix' : '';
              return `<li><span class="item-badge ${cls}">${esc(it.badge || 'New')}</span><span>${esc(it.text)}</span></li>`;
            }).join('')}
          </ul>
        </div>
      `).join('')}
    </article>
  `).join('');
}

fetch('/releases.json', { cache: 'no-store' })
  .then(r => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  })
  .then(data => {
    allReleases = data.releases || [];
    const meta = document.getElementById('latest-meta');
    if (meta && data.latestVersion) {
      meta.textContent = 'Latest: v' + data.latestVersion + ' · Updated with every new feature and improvement';
    }
    renderReleases();
  })
  .catch(() => {
    const container = document.getElementById('release-list');
    if (container) {
      container.innerHTML = '<section class="release-card"><p class="release-summary">Could not load release notes right now.</p></section>';
    }
  });

const filterInput = document.getElementById('updates-filter');
if (filterInput) {
  filterInput.addEventListener('input', e => renderReleases(e.target.value));
}
