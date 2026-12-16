{
  const root = document.documentElement;
  const phone = document.getElementById('phone');
  const parts = document.getElementById('parts');
  const story = document.getElementById('story');
  const langButton = document.getElementById('lang');

  // Phone layers from bottom to top. Artwork is drawn flat (190 x 330) and tilted below.
  const layers = [
    { id: 'repair', art: '<rect class="part" x="18" y="18" width="62" height="62" rx="16"/><circle class="part" cx="112" cy="36" r="9"/>',
      sv: ['Reparation', 'Jag har felsökt och reparerat mobiler och surfplattor.'],
      en: ['Repairs', 'I have diagnosed and repaired phones and tablets.'] },
    { id: 'play', art: '<rect class="part" x="28" y="80" width="134" height="200" rx="10"/><rect class="part" x="75" y="52" width="40" height="18" rx="4"/>',
      sv: ['Spel', 'Jag bygger egna spel och mindre program.'],
      en: ['Games', 'I build my own games and small programs.'] },
    { id: 'build', art: '<rect class="part" x="62" y="112" width="70" height="70" rx="5"/><rect class="part" x="22" y="26" width="46" height="34" rx="4"/><rect class="part" x="118" y="250" width="48" height="50" rx="4"/><path class="trace" d="M97 112V44H68M62 147H24V290H118M132 147H166V250M97 182V230"/>',
      sv: ['Utveckling', 'Jag programmerar i Python och arbetar med AI och språkmodeller.'],
      en: ['Development', 'I program in Python and work with AI and language models.'] },
    { id: 'talk', art: '<rect class="part" x="68" y="14" width="54" height="11" rx="5.5"/><rect class="part" x="22" y="60" width="104" height="40" rx="14"/><rect class="part" x="64" y="114" width="104" height="58" rx="14"/><rect class="part" x="22" y="186" width="78" height="40" rx="14"/>',
      sv: ['Försäljning', 'Jag har sålt webbplatser och SEO, och förklarar gärna teknik enkelt.'],
      en: ['Sales', 'I have sold websites and SEO, and I like explaining technology simply.'] },
  ];
  let selected = 'build';

  const tilt = y => `matrix(.87 .4 -.87 .4 292 ${y})`;
  phone.innerHTML = layers.map((l, i) => {
    const y = 268 - i * 80;
    return `<g class="slot"><g class="layer" data-id="${l.id}">` +
      `<rect class="edge" width="190" height="330" rx="26" transform="${tilt(y + 11)}"/>` +
      `<g transform="${tilt(y)}"><rect class="face" width="190" height="330" rx="26"/>${l.art}</g></g></g>`;
  }).join('');
  // On load the phone starts closed; each layer then moves from here to its place.
  phone.querySelectorAll('.slot').forEach((g, i) => g.style.setProperty('--from', `${-102 + i * 68}px`));
  parts.innerHTML = layers.map(l => `<button type="button" data-id="${l.id}"></button>`).join('');

  const update = () => {
    const lang = root.lang;
    phone.querySelectorAll('.layer').forEach(g => g.classList.toggle('on', g.dataset.id === selected));
    parts.querySelectorAll('button').forEach((b, i) => {
      b.textContent = layers[i][lang][0];
      b.setAttribute('aria-pressed', b.dataset.id === selected);
    });
    parts.setAttribute('aria-label', lang === 'sv' ? 'Det här gör jag' : 'What I do');
    story.textContent = layers.find(l => l.id === selected)[lang][1];
    langButton.textContent = lang === 'sv' ? 'English' : 'Svenska';
  };

  for (const area of [phone, parts]) {
    area.addEventListener('click', e => {
      const hit = e.target.closest('[data-id]');
      if (!hit || hit.dataset.id === selected) return;
      selected = hit.dataset.id;
      update();
      story.classList.remove('swap');
      void story.offsetWidth; // restarts the text animation
      story.classList.add('swap');
    });
  }

  langButton.addEventListener('click', () => {
    root.lang = root.lang === 'sv' ? 'en' : 'sv';
    try { localStorage.setItem('lang', root.lang); } catch {}
    update();
  });
  try { if (localStorage.getItem('lang') === 'en') root.lang = 'en'; } catch {}
  langButton.hidden = false;
  update();
}
