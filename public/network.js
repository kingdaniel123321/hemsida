{
  // Background network: nodes drift slowly, lean towards the pointer and pass signals along their links.
  const canvas = document.getElementById('network');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const REACH = 230;   // how far the pointer is felt
  const PULL = 34;     // how far a node leans towards it

  const texts = document.querySelectorAll('h1, .lead, .links, #parts, #story, .row h2, .text, .row li, .big');

  const pointer = { x: 0, y: 0, on: false, glow: 0 };
  let width = 0, height = 0, link = 0, nodes = [], signals = [], last = 0, nextSignal = 0, frame = 0;

  const seed = () => {
    // One node per grid cell, placed at random inside it, gives an even but organic spread.
    const cell = Math.sqrt(width * height / Math.min(150, Math.max(30, width * height / 9500)));
    const cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
    link = cell * 1.42;
    nodes = Array.from({ length: cols * rows }, (_, i) => {
      const angle = Math.random() * Math.PI * 2, speed = 4 + Math.random() * 6;
      return { hx: (i % cols + Math.random()) * width / cols, hy: (Math.floor(i / cols) + Math.random()) * height / rows, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        ox: 0, oy: 0, x: 0, y: 0, r: 1.2 + Math.random() * 1.1, heat: 0, calm: 1 };
    });
    signals = [];
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, scale = Math.min(devicePixelRatio || 1, 2);
    const reseed = w !== width || Math.abs(h - height) > 150;
    width = w; height = h;
    canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (reseed) seed();
    start();
  };

  const move = dt => {
    const ease = 1 - Math.exp(-dt * 5);
    const boxes = [...texts].map(t => t.getBoundingClientRect()).filter(b => b.bottom > 0 && b.top < height);
    pointer.glow += ((pointer.on ? 1 : 0) - pointer.glow) * ease;
    for (const n of nodes) {
      n.hx += n.vx * dt; n.hy += n.vy * dt;
      if (n.hx < 0 || n.hx > width) { n.vx *= -1; n.hx = Math.min(width, Math.max(0, n.hx)); }
      if (n.hy < 0 || n.hy > height) { n.vy *= -1; n.hy = Math.min(height, Math.max(0, n.hy)); }
      const dx = pointer.x - n.hx, dy = pointer.y - n.hy, d = Math.hypot(dx, dy) || 1;
      const near = Math.max(0, 1 - d / REACH) * pointer.glow;
      const lean = Math.min(d * 0.6, PULL * Math.sin(near * Math.PI / 2));
      n.ox += (dx / d * lean - n.ox) * ease; n.oy += (dy / d * lean - n.oy) * ease;
      n.heat += (near - n.heat) * ease;
      n.x = n.hx + n.ox; n.y = n.hy + n.oy;
      // Nodes fade while they pass behind text, so it stays easy to read.
      const behind = boxes.some(b => n.x > b.left - 14 && n.x < b.right + 14 && n.y > b.top - 8 && n.y < b.bottom + 8);
      n.calm += ((behind ? 0.12 : 1) - n.calm) * (dt ? ease : 1);
    }
  };

  const draw = (dt, now) => {
    ctx.clearRect(0, 0, width, height);
    const links = [];
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > link) continue;
        links.push([a, b]);
        const heat = (a.heat + b.heat) / 2;
        ctx.strokeStyle = heat > 0.03 ? '#a9cdf0' : '#7d8a97';
        ctx.globalAlpha = (1 - d / link) * (0.34 + heat * 0.56) * Math.min(a.calm, b.calm);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    // The pointer acts as a node of its own.
    if (pointer.glow > 0.02) {
      ctx.strokeStyle = '#a9cdf0';
      for (const n of nodes) {
        const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        if (d > link * 1.15) continue;
        ctx.globalAlpha = (1 - d / (link * 1.15)) * 0.6 * pointer.glow * n.calm;
        ctx.beginPath(); ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(n.x, n.y); ctx.stroke();
      }
    }
    for (const n of nodes) {
      ctx.fillStyle = n.heat > 0.03 ? '#a9cdf0' : '#8b97a3';
      ctx.globalAlpha = (0.45 + n.heat * 0.55) * n.calm;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + n.heat * 1.6, 0, 7); ctx.fill();
    }

    // Signals start near the pointer when it is here, otherwise anywhere.
    if (dt && now > nextSignal && links.length && signals.length < 12) {
      const warm = links.filter(([a, b]) => a.heat + b.heat > 0.5);
      const from = warm.length ? warm : links;
      const [a, b] = from[Math.floor(Math.random() * from.length)];
      signals.push({ a, b, t: 0, hops: 3 });
      nextSignal = now + (warm.length ? 220 : 800);
    }
    ctx.fillStyle = '#dcebfa';
    signals = signals.filter(s => {
      s.t += dt * 1.5;
      if (s.t >= 1) {
        const onward = links.filter(l => l.includes(s.b) && !l.includes(s.a));
        if (!s.hops || !onward.length) return false;
        const l = onward[Math.floor(Math.random() * onward.length)];
        s.a = s.b; s.b = l[0] === s.a ? l[1] : l[0]; s.t = 0; s.hops--;
      }
      ctx.globalAlpha = 0.8 * Math.min(s.a.calm, s.b.calm);
      ctx.beginPath(); ctx.arc(s.a.x + (s.b.x - s.a.x) * s.t, s.a.y + (s.b.y - s.a.y) * s.t, 1.7, 0, 7); ctx.fill();
      return true;
    });
    ctx.globalAlpha = 1;
  };

  const tick = now => {
    const dt = still.matches ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now;
    move(dt);
    draw(dt, now);
    frame = still.matches ? 0 : requestAnimationFrame(tick);
  };
  const start = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    tick(last);
  };

  const follow = e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = true; };
  const leave = () => { pointer.on = false; };
  addEventListener('pointermove', follow, { passive: true });
  addEventListener('pointerdown', follow, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); });
  addEventListener('pointercancel', leave);
  document.documentElement.addEventListener('mouseleave', leave);
  still.addEventListener('change', start);
  addEventListener('resize', resize);
  resize();
}
