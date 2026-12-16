{
  const root = document.documentElement;
  const graph = document.getElementById('graph');
  const result = document.getElementById('result');
  const langButton = document.getElementById('lang');

  // Each node lists the nodes that are built from it.
  const docs = { A: ['s1'], B: ['s1', 's2'], C: ['s2'], D: ['s3'], E: ['s3', 's4'], F: ['s4'] };
  const summaries = { s1: ['t1'], s2: ['t1'], s3: ['t2'], s4: ['t2'] };
  const at = {
    A: [45, 440], B: [139, 440], C: [233, 440], D: [327, 440], E: [421, 440], F: [515, 440],
    s1: [92, 255], s2: [217, 255], s3: [343, 255], s4: [468, 255],
    t1: [155, 85], t2: [405, 85],
  };
  const words = {
    sv: { rows: ['Översikter', 'Sammanfattningar'], doc: 'Dokument',
      result: (d, n, all) => `Dokument ${d} ändras: ${n} av ${all} texter görs om. Resten står kvar.` },
    en: { rows: ['Overviews', 'Summaries'], doc: 'Document',
      result: (d, n, all) => `Document ${d} changes: ${n} of ${all} texts are redone. The rest stay as they are.` },
  };
  let selected = 'B';

  const links = Object.entries({ ...docs, ...summaries }).flatMap(([from, to]) => to.map(t => [from, t]));

  const line = ([from, to]) => {
    const [x1, y1] = at[from], [x2, y2] = at[to];
    const start = y1 - 36, end = y2 + 36, mid = (start + end) / 2;
    return `<path data-from="${from}" data-to="${to}" d="M${x1} ${start}C${x1} ${mid} ${x2} ${mid} ${x2} ${end}"/>`;
  };
  const textCard = (id, w) => {
    const [x, y] = at[id];
    return `<g data-id="${id}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="7"/>` +
      [0.7, 0.55, 0.32].map((s, i) =>
        `<rect class="bar" x="${x - w / 2 + 14}" y="${y - 18 + i * 15}" width="${(w - 14) * s}" height="5"/>`).join('') + '</g>';
  };
  const docCard = id => {
    const [x, y] = at[id];
    return `<g class="doc" data-id="${id}" role="button" tabindex="0"><rect x="${x - 34}" y="${y - 36}" width="68" height="84" rx="7"/>` +
      `<text x="${x}" y="${y + 16}">${id}</text></g>`;
  };

  graph.innerHTML = links.map(line).join('') +
    Object.keys(summaries).map(id => textCard(id, 104)).join('') +
    ['t1', 't2'].map(id => textCard(id, 170)).join('') +
    Object.keys(docs).map(docCard).join('') +
    [32, 162].map(y => `<text class="row" x="280" y="${y}"></text>`).join('');

  const update = () => {
    const w = words[root.lang];
    const changed = new Set([selected]);
    const visit = id => (docs[id] || summaries[id] || []).forEach(next => { changed.add(next); visit(next); });
    visit(selected);

    graph.querySelectorAll('[data-id]').forEach(g => g.classList.toggle('on', changed.has(g.dataset.id)));
    graph.querySelectorAll('path').forEach(p => p.classList.toggle('on', changed.has(p.dataset.from)));
    graph.querySelectorAll('.doc').forEach(g => {
      g.setAttribute('aria-pressed', g.dataset.id === selected);
      g.setAttribute('aria-label', `${w.doc} ${g.dataset.id}`);
    });
    graph.querySelectorAll('.row').forEach((t, i) => { t.textContent = w.rows[i]; });
    result.textContent = w.result(selected, changed.size - 1, Object.keys(summaries).length + 2);
    langButton.textContent = root.lang === 'sv' ? 'English' : 'Svenska';
    langButton.lang = '';
  };

  const pick = e => {
    const doc = e.target.closest('.doc');
    if (doc) { selected = doc.dataset.id; update(); }
  };
  graph.addEventListener('click', pick);
  graph.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); }
  });

  langButton.addEventListener('click', () => {
    root.lang = root.lang === 'sv' ? 'en' : 'sv';
    try { localStorage.setItem('lang', root.lang); } catch {}
    update();
  });
  try { if (localStorage.getItem('lang') === 'en') root.lang = 'en'; } catch {}
  langButton.hidden = false;
  update();
}
