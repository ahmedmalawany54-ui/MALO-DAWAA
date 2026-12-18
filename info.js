// Drug information card. Reads drug_info.json and drugs.json (brand names), both next to index.html.
(() => {
  'use strict';

  const T = {
    en: { uses: 'Used for', category: 'Category', brands: 'Brand names', company: 'Manufacturer',
          side: 'Common side effects', warn: 'Important to know',
          none: 'No detailed information is available for this medicine yet.',
          draft: 'Information from a public database, not yet reviewed by a pharmacist.',
          src: 'Official drug information', eda: 'Verify in the Egyptian Drug Authority registry',
          close: 'Close' },
    ar: { uses: 'بيستخدم في', category: 'التصنيف', brands: 'الأسماء التجارية', company: 'الشركة المصنّعة',
          side: 'الأعراض الجانبية الشائعة', warn: 'مهم تعرفه',
          none: 'مفيش معلومات تفصيلية عن الدوا ده لسه.',
          draft: 'معلومات من قاعدة بيانات عامة، لم تتم مراجعتها من صيدلي بعد.',
          src: 'معلومات الدوا الرسمية', eda: 'تحقق من سجل هيئة الدواء المصرية',
          close: 'إغلاق' }
  };

  let info = null;
  const brands = {};   // generic name -> { en: [...], ar: [...] }
  fetch('drug_info.json').then(r => (r.ok ? r.json() : Promise.reject())).then(d => { info = d; }).catch(() => { info = null; });
  fetch('drugs.json').then(r => r.json()).then(d => {
    (d.drugs || []).forEach(x => { brands[x.name] = { en: x.brands || [], ar: x.brands_ar || [] }; });
  }).catch(() => {});

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  function section(title, text) {
    const s = el('div', 'minfo');
    s.append(el('h4', '', title), el('p', '', text));
    return s;
  }

  // Build the information card for one drug: { id, name, nameAr }
  function card(drug, lang) {
    const L = T[lang] || T.en;
    const ar = lang === 'ar';
    const box = el('div', 'dcard glass');
    box.append(el('h3', '', (ar && drug.nameAr) ? drug.nameAr : drug.name));

    const rec = info && info.info && info.info[drug.name];
    if (!rec) {
      box.append(el('p', 'muted', L.none));
      return box;
    }
    const pick = k => (ar ? (rec[k + '_ar'] || rec[k + '_en']) : (rec[k + '_en'] || rec[k + '_ar'])) || '';

    if (pick('uses')) box.append(section(L.uses, pick('uses')));
    if (rec.category) box.append(section(L.category, rec.category));

    const b = brands[drug.name];
    const list = b ? ((ar && b.ar.length) ? b.ar : b.en).slice(0, 12) : [];
    if (list.length) {
      const s = el('div', 'minfo');
      s.append(el('h4', '', L.brands));
      const row = el('div', 'chiplist');
      list.forEach(n => row.append(el('span', 'bchip', n)));
      s.append(row);
      box.append(s);
    }

    if (rec.companies && rec.companies.length) box.append(section(L.company, rec.companies.join(' · ')));
    if (pick('side')) box.append(section(L.side, pick('side')));
    if (pick('warn')) box.append(section(L.warn, pick('warn')));
    if (!rec.reviewed) box.append(el('div', 'tag', '⚠️ ' + L.draft));

    // Only real https links are allowed
    const link = rec.source || (info.meta && info.meta.defaultSource);
    if (link && link.startsWith('https://')) {
      const a = el('a', 'srclink', '🔗 ' + (link.includes('edaegypt') ? L.eda : L.src));
      a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      box.append(a);
    }
    return box;
  }

  function close() {
    const m = document.querySelector('.modal-back');
    if (m) m.remove();
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }

  // Show the card in a popup
  function show(drug, lang) {
    close();
    const L = T[lang] || T.en;
    const back = el('div', 'modal-back');
    back.addEventListener('click', e => { if (e.target === back) close(); });
    const wrap = el('div', 'modal-box');
    const x = el('button', 'pill modal-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', L.close);
    x.addEventListener('click', close);
    wrap.append(x, card(drug, lang));
    back.append(wrap);
    document.body.append(back);
    document.addEventListener('keydown', onKey);
  }

  window.MaloInfo = { show, card };
})();