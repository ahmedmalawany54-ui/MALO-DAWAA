// Interaction graph: the checked medicines are nodes, their interactions are colored edges.
// A small force layout arranges the picture: nodes push each other away,
// edges act like springs, and a weak pull keeps everything near the center.
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const SEV = { 3: 'major', 2: 'moderate', 1: 'minor' };
  let raf = 0, observer = null, resizeTimer = 0;

  function S(tag, attrs, cls) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (cls) n.setAttribute('class', cls);
    return n;
  }
  const short = s => (s.length > 20 ? s.slice(0, 19) + '…' : s);   // long names are cut in the picture

  // box: the container, drugs: [{id,name,nameAr}], warnings: the interactions from pg_check
  // opt: { label(drug), legend:{major,moderate,minor}, empty:'text', onNode(drug) }
  function render(box, drugs, warnings, opt) {
    cancelAnimationFrame(raf);
    clearTimeout(resizeTimer);
    if (observer) { observer.disconnect(); observer = null; }
    box.textContent = '';
    opt = opt || {};
    if (!drugs.length) return;

    const nameOf = d => (opt.label ? opt.label(d) : d.name);
    const W = box.clientWidth || 600, H = box.clientHeight || 360;
    const svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: '100%' });
    const gEdges = S('g'), gNodes = S('g');
    svg.append(gEdges, gNodes);
    box.append(svg);

    // ---- data: nodes and edges ----
    const idx = new Map();
    const R0 = Math.min(W, H) * 0.3;
    const nodes = drugs.map((d, i) => {
      idx.set(d.id, i);
      const a = (2 * Math.PI * i) / drugs.length;
      return { d, x: W / 2 + Math.cos(a) * R0, y: H / 2 + Math.sin(a) * R0,
               vx: 0, vy: 0, fixed: false, deg: 0, max: 0, r: 14 };
    });
    const edges = [];
    warnings.forEach(w => {
      const a = idx.get(w.drugA.id), b = idx.get(w.drugB.id);
      if (a === undefined || b === undefined) return;
      edges.push({ a, b, level: w.level });
      [a, b].forEach(k => { nodes[k].deg++; nodes[k].max = Math.max(nodes[k].max, w.level); });
    });

    // ---- drawing elements ----
    edges.forEach(e => {
      const line = S('line', {}, 'g-edge ' + SEV[e.level]);
      line.style.strokeWidth = String(1.5 + e.level * 1.5);
      const tip = S('title', {});
      const sev = (opt.legend && opt.legend[SEV[e.level]]) || SEV[e.level];
      tip.textContent = nameOf(nodes[e.a].d) + ' + ' + nameOf(nodes[e.b].d) + ' · ' + sev;
      line.append(tip);
      gEdges.append(line);
      e.el = line;
    });
    nodes.forEach(nd => {
      nd.r = 14 + Math.min(nd.deg, 6) * 2;                   // busier drugs are bigger
      const g = S('g', {}, 'g-node');
      const full = nameOf(nd.d);
      const tip = S('title', {});
      tip.textContent = full;                                // the full name shows on hover
      const c = S('circle', { r: nd.r }, 'g-circle ' + (SEV[nd.max] || 'none'));
      const label = S('text', { y: nd.r + 17, 'text-anchor': 'middle' }, 'g-label');
      label.textContent = short(full);
      g.append(tip, c, label);
      gNodes.append(g);
      nd.el = g;
    });

    // ---- hovering a drug highlights it and its interactions ----
    function highlight(nd) {
      const near = new Set([nodes.indexOf(nd)]);
      edges.forEach(e => {
        const hot = nodes[e.a] === nd || nodes[e.b] === nd;
        e.el.classList.toggle('hot', hot);
        if (hot) { near.add(e.a); near.add(e.b); }
      });
      nodes.forEach((n, i) => n.el.classList.toggle('hot', near.has(i)));
      svg.classList.add('focus');
    }
    function unhighlight() {
      svg.classList.remove('focus');
      edges.forEach(e => e.el.classList.remove('hot'));
      nodes.forEach(n => n.el.classList.remove('hot'));
    }

    // ---- the force layout ----
    let alpha = 1, running = false, drag = null;
    const REST = Math.max(80, Math.min(150, Math.min(W, H) * 0.42));   // preferred edge length

    function tick() {
      const n = nodes.length;
      for (let i = 0; i < n; i++) {                          // 1) every pair pushes apart
        for (let j = i + 1; j < n; j++) {
          const dx = nodes[j].x - nodes[i].x, dy = nodes[j].y - nodes[i].y;
          const d2 = dx * dx + dy * dy || 0.01, d = Math.sqrt(d2);
          const f = (9000 / d2) * alpha;
          nodes[i].vx -= (dx / d) * f; nodes[i].vy -= (dy / d) * f;
          nodes[j].vx += (dx / d) * f; nodes[j].vy += (dy / d) * f;
        }
      }
      edges.forEach(e => {                                   // 2) edges pull like springs
        const A = nodes[e.a], B = nodes[e.b];
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const f = (d - REST) * 0.05 * alpha;
        A.vx += (dx / d) * f; A.vy += (dy / d) * f;
        B.vx -= (dx / d) * f; B.vy -= (dy / d) * f;
      });
      nodes.forEach(nd => {                                  // 3) pull to the center, then move
        nd.vx += (W / 2 - nd.x) * 0.01 * alpha;
        nd.vy += (H / 2 - nd.y) * 0.01 * alpha;
        if (!nd.fixed) {
          nd.vx *= 0.6; nd.vy *= 0.6;
          nd.x += nd.vx; nd.y += nd.vy;
        }
        nd.x = Math.max(45, Math.min(W - 45, nd.x));         // keep inside the box
        nd.y = Math.max(35, Math.min(H - 50, nd.y));
      });
      alpha *= 0.985;                                        // the movement slowly calms down
    }

    function draw() {
      edges.forEach(e => {
        const A = nodes[e.a], B = nodes[e.b];
        e.el.setAttribute('x1', A.x.toFixed(1)); e.el.setAttribute('y1', A.y.toFixed(1));
        e.el.setAttribute('x2', B.x.toFixed(1)); e.el.setAttribute('y2', B.y.toFixed(1));
      });
      nodes.forEach(nd => nd.el.setAttribute('transform',
        'translate(' + nd.x.toFixed(1) + ',' + nd.y.toFixed(1) + ')'));
    }

    function loop() {
      tick(); draw();
      if (alpha > 0.015 || drag) raf = requestAnimationFrame(loop);
      else running = false;
    }
    function kick(a) {                                       // wake the layout up
      alpha = Math.max(alpha, a);
      if (!running) { running = true; raf = requestAnimationFrame(loop); }
    }

    // ---- dragging a node (a short click opens the drug card) ----
    nodes.forEach(nd => {
      nd.el.addEventListener('pointerenter', () => highlight(nd));
      nd.el.addEventListener('pointerleave', unhighlight);
      nd.el.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        if (nd.el.setPointerCapture) nd.el.setPointerCapture(ev.pointerId);
        drag = { nd, sx: ev.clientX, sy: ev.clientY, moved: false };
        nd.fixed = true;
        kick(0.6);
      });
      nd.el.addEventListener('pointermove', ev => {
        if (!drag || drag.nd !== nd) return;
        if (Math.abs(ev.clientX - drag.sx) + Math.abs(ev.clientY - drag.sy) > 4) drag.moved = true;
        const r = svg.getBoundingClientRect();
        nd.x = ((ev.clientX - r.left) * W) / (r.width || W);
        nd.y = ((ev.clientY - r.top) * H) / (r.height || H);
        nd.vx = 0; nd.vy = 0;
        kick(0.3);
      });
      nd.el.addEventListener('pointerup', () => {
        if (!drag || drag.nd !== nd) return;
        const wasClick = !drag.moved;
        nd.fixed = false;
        drag = null;
        kick(0.5);
        if (wasClick && opt.onNode) opt.onNode(nd.d);
      });
      nd.el.addEventListener('pointercancel', () => { nd.fixed = false; drag = null; });
    });

    // ---- legend + message when there are no edges ----
    if (opt.legend) {
      const lg = document.createElement('div');
      lg.className = 'glegend';
      ['major', 'moderate', 'minor'].forEach(k => {
        const s = document.createElement('span');
        s.className = 'ldot ' + k;
        s.textContent = opt.legend[k] || k;
        lg.append(s);
      });
      box.append(lg);
    }
    if (!edges.length && opt.empty) {
      const m = document.createElement('div');
      m.className = 'gempty';
      m.textContent = opt.empty;
      box.append(m);
    }

    // ---- redraw when the window width changes (phone rotation, resizing) ----
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        if (Math.abs(box.clientWidth - W) < 40) return;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => render(box, drugs, warnings, opt), 200);
      });
      observer.observe(box);
    }

    draw();
    kick(1);
  }

  window.MaloGraph = { render };
})();