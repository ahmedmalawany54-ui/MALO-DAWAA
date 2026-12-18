(() => {
  'use strict';

  // ---------- Texts (English / Arabic) ----------
  const I18N = {
    en: {
      brand: 'Malo Dwaa', tag: 'Free educational tool',
      nav1: 'Check', nav2: 'Features', nav3: 'About',
      title: 'Know your|medicines|stay safe',
      subtitle: 'Search any medicine to read about it, or add several to check their interactions.',
      heroCta: 'Check now',
      heroText: 'Type one medicine to read about it, or several to check their interactions.',
      placeholder: 'Search for a medicine...',
      check: 'Check', clear: 'Clear',
      disclaimer: 'Educational project, not medical advice. Always consult a pharmacist or doctor.',
      emptyTitle: 'Add a medicine',
      emptyText: 'Type one medicine to read about it, or two or more to check interactions.',
      p1Text: 'Start with one medicine or a full list', p1Link: 'Start checking',
      c1: 'Search by brand name or active ingredient',
      c2: 'Warnings ranked from most to least severe',
      c3: 'Risky groups of 3+ medicines are found automatically',
      c4: 'Open any medicine to read its basic information',
      statText: 'medicines in the database', statInter: 'known interactions',
      errorTitle: 'Something went wrong', graphTitle: 'Interaction graph',
      graphEmpty: 'No known interactions between these medicines in this dataset.',
      footer: 'Created by Ahmed Mohamed Mostafa',
      dataNotice: 'Some interactions below are not yet verified by a pharmacist or a trusted source. Do not rely on them for medical decisions.',
      loadFail: 'Could not start the engine', notReady: 'The engine is still loading, try again in a moment.',
      major: 'Major', moderate: 'Moderate', minor: 'Minor',
      warnings: 'Interactions found', groups: 'Risky combinations',
      noInter: 'No interaction found in this dataset', understood: 'How we understood your list',
      action: 'Recommended action', unverified: 'Not yet verified',
      sameTitle: 'Same medicine', sameText: '{a} and {b} contain the same active ingredient: {c}. Do not take both unless a doctor told you to.',
      groupTitle: 'Risky combination of {n} medicines',
      groupText: 'Every pair in this group interacts. Combined severity score: {s}.',
      noInterText: 'No interaction was found in this dataset for {a} + {b}. This does not mean the combination is safe, so ask a pharmacist.',
      notFound: 'Not found in the dataset', didYouMean: 'Did you mean: {s}?',
      needTwo: 'No medicine was recognized from your list.',
      matchedTo: '{a} is understood as {b}',
      moreInfo: 'Drug information'
    },
    ar: {
      brand: 'ملو دواء', tag: 'أداة تعليمية مجانية',
      nav1: 'افحص', nav2: 'المميزات', nav3: 'عن المشروع',
      title: 'اعرف|دواءك|وخليك آمن',
      subtitle: 'ابحث عن أي دواء واقرا عنه، أو أضف كذا دواء وافحص التفاعلات بينهم.',
      heroCta: 'افحص دلوقتي',
      heroText: 'اكتب دوا واحد تقرا عنه، أو كذا دوا تفحص التفاعلات بينهم.',
      placeholder: 'ابحث عن دواء...',
      check: 'افحص', clear: 'مسح',
      disclaimer: 'مشروع تعليمي وليس نصيحة طبية. استشر الصيدلي أو الطبيب دائما.',
      emptyTitle: 'أضف دواء',
      emptyText: 'اكتب دوا واحد تقرا عنه، أو دوائين أو أكتر عشان نفحص التفاعلات.',
      p1Text: 'ابدأ بدوا واحد أو قايمة كاملة', p1Link: 'ابدأ الفحص',
      c1: 'ابحث بالاسم التجاري أو المادة الفعالة',
      c2: 'التحذيرات مرتبة من الأخطر للأقل',
      c3: 'بنكتشف المجموعات الخطرة من 3 أدوية أو أكتر تلقائيا',
      c4: 'افتح أي دوا واقرا بياناته الأساسية',
      statText: 'دواء في قاعدة البيانات', statInter: 'تفاعل معروف',
      errorTitle: 'حصلت مشكلة', graphTitle: 'الرسم البياني للتفاعلات',
      graphEmpty: 'مفيش تفاعلات معروفة بين الأدوية دي في البيانات.',
      footer: 'من تنفيذ أحمد محمد مصطفى',
      dataNotice: 'بعض التفاعلات تحت لسه ما اتراجعتش من صيدلي أو مصدر موثوق. لا تعتمد عليها في قرارات طبية.',
      loadFail: 'تعذر تشغيل المحرك', notReady: 'المحرك لسه بيتحمل، جرب كمان لحظة.',
      major: 'خطير', moderate: 'متوسط', minor: 'بسيط',
      warnings: 'التفاعلات المكتشفة', groups: 'مجموعات خطرة',
      noInter: 'لا يوجد تفاعل في هذه البيانات', understood: 'إزاي فهمنا القايمة بتاعتك',
      action: 'الإجراء المقترح', unverified: 'لم تتم مراجعته بعد',
      sameTitle: 'نفس الدواء', sameText: '{a} و{b} فيهم نفس المادة الفعالة: {c}. لا تأخذهما معا إلا بأمر الطبيب.',
      groupTitle: 'مجموعة خطرة من {n} أدوية',
      groupText: 'كل زوج في المجموعة دي بينهم تفاعل. مجموع درجة الخطورة: {s}.',
      noInterText: 'لا يوجد تفاعل في هذه البيانات بين {a} و{b}. ده لا يعني أن الجمع بينهما آمن، اسأل الصيدلي.',
      notFound: 'غير موجود في البيانات', didYouMean: 'تقصد: {s}؟',
      needTwo: 'مفيش دوا اتعرف من القايمة بتاعتك.',
      matchedTo: '{a} اتفهم على أنه {b}',
      moreInfo: 'معلومات الدوا'
    }
  };

  // ---------- Small helpers ----------
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;   // textContent: never inject HTML
    return n;
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  // ---------- State ----------
  let lang = store.get('lang') || 'en';
  let theme = store.get('theme') ||
    (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  let chips = [];            // names typed by the user
  let bad = new Set();       // chip indexes that were not found
  let suggestions = [];      // current autocomplete items
  let active = -1;           // highlighted suggestion
  let lastReport = null;
  let M = null;              // WebAssembly module
  let ready = false;
  const MAX_CHIPS = 15;

  const t = k => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  const fmt = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] !== undefined ? v[k] : ''));
  const call = (name, ret, types, args) => M.ccall(name, ret, types, args);
  const dname = d => (lang === 'ar' && d.nameAr) ? d.nameAr : d.name;

  // A drug name that opens the drug information card when clicked
  function drugLink(d) {
    const a = el('a', 'dlink', dname(d));
    a.href = '#';
    a.addEventListener('click', e => {
      e.preventDefault();
      if (window.MaloInfo) window.MaloInfo.show(d, lang);
    });
    return a;
  }

  // ---------- Elements ----------
  const input = $('#drugInput'), chipsEl = $('#chips'), sugg = $('#suggestions');
  const checkBtn = $('#checkBtn'), clearBtn = $('#clearBtn');
  const body = $('#resultsBody'), dataNotice = $('#dataNotice');
  const states = { empty: $('#emptyState'), loading: $('#loadingState'), error: $('#errorState'), body };

  function showState(name) {
    Object.keys(states).forEach(k => { states[k].hidden = (k !== name); });
    if (name !== 'body') $('#graphSection').hidden = true;
  }
  function showError(title, text) {
    $('#errorState h3').textContent = title;
    $('#errorText').textContent = text || '';
    showState('error');
  }

  // ---------- Headline: words appear one by one ----------
  function renderHeadline() {
    const h = $('#headline');
    h.textContent = '';
    let n = 0;
    t('title').split('|').forEach((line, li) => {
      const row = el('span', 'hl');
      line.split(' ').forEach(word => {
        const w = el('span', 'w' + (li === 1 ? ' dim' : '') + (li === 2 ? ' acc' : ''));
        const s = el('span', '', word);
        s.style.animationDelay = (0.3 + n * 0.1).toFixed(1) + 's';
        w.append(s);
        row.append(w, document.createTextNode(' '));
        n++;
      });
      h.append(row);
    });
    h.setAttribute('aria-label', t('title').replace(/\|/g, ' '));
  }

  // ---------- Theme + language ----------
  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    $('#themeBtn').textContent = theme === 'dark' ? '☀️' : '🌙';
  }
  function applyLang() {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('brand');
    $$('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
    $$('[data-i18n-placeholder]').forEach(n => { n.placeholder = t(n.dataset.i18nPlaceholder); });
    $('#langBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
    renderHeadline();
    renderChips();
    hideSuggestions();
    if (lastReport) renderReport(lastReport);
  }
  $('#themeBtn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    store.set('theme', theme);
    applyTheme();
  });
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    store.set('lang', lang);
    applyLang();
  });

  // ---------- Chips ----------
  function renderChips() {
    chipsEl.textContent = '';
    chips.forEach((name, i) => {
      const chip = el('span', 'chip' + (bad.has(i) ? ' bad' : ''));
      chip.append(el('span', '', name));
      const x = el('button', '', '×');
      x.type = 'button';
      x.setAttribute('aria-label', 'remove');
      x.addEventListener('click', () => { chips.splice(i, 1); bad.clear(); renderChips(); input.focus(); });
      chip.append(x);
      chipsEl.append(chip);
    });
  }
  function addChip(name) {
    name = name.trim();
    if (!name || chips.length >= MAX_CHIPS) return;
    if (chips.some(c => c.toLowerCase() === name.toLowerCase())) return;
    chips.push(name);
    bad.clear();
    renderChips();
  }
  function commitInput() {
    addChip(input.value);
    input.value = '';
    hideSuggestions();
  }

  // ---------- Autocomplete ----------
  function hideSuggestions() { sugg.hidden = true; sugg.textContent = ''; suggestions = []; active = -1; }
  function setActive(i) {
    active = i;
    $$('li', sugg).forEach((li, k) => li.classList.toggle('active', k === i));
  }
  function pickSuggestion(i) {
    if (!suggestions[i]) return;
    addChip(suggestions[i].name);
    input.value = '';
    hideSuggestions();
    input.focus();
  }
  function updateSuggestions() {
    if (!ready || !input.value.trim()) { hideSuggestions(); return; }
    try {
      suggestions = JSON.parse(call('pg_autocomplete', 'string', ['string', 'number'], [input.value, 6]));
    } catch (e) { suggestions = []; }
    sugg.textContent = '';
    if (!suggestions.length) { sugg.hidden = true; return; }
    suggestions.forEach((s, i) => {
      const li = el('li');
      li.append(el('span', '', s.name), el('small', '', dname(s.drug)));
      li.addEventListener('mousedown', e => { e.preventDefault(); pickSuggestion(i); });
      sugg.append(li);
    });
    sugg.hidden = false;
    setActive(-1);
  }
  input.addEventListener('input', updateSuggestions);
  input.addEventListener('blur', hideSuggestions);
  input.addEventListener('keydown', e => {
    const n = suggestions.length;
    if (e.key === 'ArrowDown' && n) { e.preventDefault(); setActive((active + 1) % n); }
    else if (e.key === 'ArrowUp' && n) { e.preventDefault(); setActive((active - 1 + n) % n); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0) pickSuggestion(active);
      else if (input.value.trim()) commitInput();
      else runCheck();
    }
    else if (e.key === ',' || e.key === '،') { e.preventDefault(); commitInput(); }
    else if (e.key === 'Escape') hideSuggestions();
    else if (e.key === 'Backspace' && !input.value && chips.length) {
      chips.pop(); bad.clear(); renderChips();
    }
  });
  $('#chipBox').addEventListener('click', () => input.focus());

  clearBtn.addEventListener('click', () => {
    chips = []; bad.clear(); lastReport = null; input.value = '';
    hideSuggestions(); renderChips();
    dataNotice.hidden = true;
    showState('empty'); input.focus();
  });
  checkBtn.addEventListener('click', runCheck);

  // ---------- Check (works with one drug or many) ----------
  function runCheck() {
    if (input.value.trim()) commitInput();
    if (!ready) { showError(t('errorTitle'), t('notReady')); return; }
    if (chips.length < 1) { showState('empty'); return; }
    showState('loading');
    setTimeout(() => {
      try {
        const r = JSON.parse(call('pg_check', 'string', ['string'], [JSON.stringify(chips)]));
        if (!r.ok) { showError(t('errorTitle'), r.error); return; }
        lastReport = r;
        bad = new Set();
        r.resolved.forEach((x, i) => { if (x.drugId < 0) bad.add(i); });
        renderChips();
        renderReport(r);
      } catch (e) {
        showError(t('errorTitle'), String(e));
      }
    }, 250);
  }

  // ---------- Result cards ----------
  const sevClass = n => (n >= 3 ? 'major' : n === 2 ? 'moderate' : 'minor');
  const sevLabel = n => t(sevClass(n));
  const pick = (en, ar) => (lang === 'ar' ? (ar || en) : (en || ar));

  function renderReport(r) {
    body.textContent = '';

    // The warning appears ONLY when some interaction is not verified yet
    dataNotice.textContent = t('dataNotice');
    dataNotice.hidden = !r.warnings.some(w => !w.verified);

    // One medicine only: show its information card
    if (r.drugs.length === 1 && window.MaloInfo) body.append(window.MaloInfo.card(r.drugs[0], lang));

    // Same medicine typed twice
    r.sameIngredient.forEach(p => {
      const a = r.resolved[p.first], b = r.resolved[p.second];
      const c = el('div', 'rcard moderate');
      c.append(el('h4', '', '♻️ ' + t('sameTitle')));
      c.append(el('p', '', fmt(t('sameText'), { a: a.input, b: b.input, c: dname(a.drug) })));
      body.append(c);
    });

    // Pair interactions (already ranked: most severe first)
    if (r.warnings.length) {
      body.append(el('h3', 'section-title', t('warnings')));
      r.warnings.forEach(w => {
        const c = el('div', 'rcard ' + sevClass(w.level));
        const h = el('h4');
        h.append(el('span', 'badge ' + sevClass(w.level), sevLabel(w.level)),
                 drugLink(w.drugA), document.createTextNode(' + '), drugLink(w.drugB));
        c.append(h, el('p', '', pick(w.summaryEn, w.summaryAr)));
        const act = pick(w.actionEn, w.actionAr);
        if (act) c.append(el('div', 'action', t('action') + ': ' + act));
        if (!w.verified) c.append(el('div', 'tag', '⚠️ ' + t('unverified')));
        body.append(c);
      });
    }

    // Risky groups of 3+ drugs (found by DFS)
    if (r.groups.length) {
      body.append(el('h3', 'section-title', t('groups')));
      r.groups.forEach(g => {
        const c = el('div', 'rcard ' + sevClass(g.maxSeverity));
        c.append(el('h4', '', fmt(t('groupTitle'), { n: g.drugs.length })));
        c.append(el('p', '', g.drugs.map(dname).join(' + ')));
        c.append(el('div', 'action', fmt(t('groupText'), { s: g.totalSeverity })));
        body.append(c);
      });
    }

    // Pairs with nothing in the dataset (we never call these "safe")
    if (r.noInteraction.length) {
      body.append(el('h3', 'section-title', t('noInter')));
      r.noInteraction.forEach(p => {
        const c = el('div', 'rcard');
        c.append(el('p', '', fmt(t('noInterText'), { a: dname(p.a), b: dname(p.b) })));
        body.append(c);
      });
    }

    if (r.drugs.length === 0) {
      const c = el('div', 'rcard moderate');
      c.append(el('p', '', t('needTwo')));
      body.append(c);
    }

    // How each typed name was understood
    body.append(el('h3', 'section-title', t('understood')));
    r.resolved.forEach(x => {
      const found = x.drugId >= 0;
      const c = el('div', 'rcard' + (found ? '' : ' moderate'));
      if (found) {
        c.append(el('p', '', fmt(t('matchedTo'), { a: x.input, b: dname(x.drug) })));
        const more = drugLink(x.drug);
        more.textContent = '📋 ' + t('moreInfo');
        c.append(more);
      } else {
        c.append(el('p', '', x.input + ': ' + t('notFound')));
        if (x.suggestions.length) c.append(el('div', 'tag', fmt(t('didYouMean'), { s: x.suggestions.join(' / ') })));
      }
      body.append(c);
    });

    // Interaction graph (force layout): needs at least two recognized medicines
    const gs = $('#graphSection');
    gs.hidden = r.drugs.length < 2;
    if (!gs.hidden && window.MaloGraph) {
      window.MaloGraph.render($('#graphBox'), r.drugs, r.warnings, {
        label: dname,
        legend: { major: t('major'), moderate: t('moderate'), minor: t('minor') },
        empty: t('graphEmpty'),
        onNode: d => { if (window.MaloInfo) window.MaloInfo.show(d, lang); }
      });
    }

    showState('body');
  }

  // ---------- Glossy 3D capsule (SVG) + tilt with the mouse ----------
  function capsuleSVG() {
    return '<svg viewBox="0 0 480 200" aria-hidden="true"><defs>' +
      '<clipPath id="cp"><rect x="10" y="30" width="460" height="140" rx="70"/></clipPath>' +
      '<linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe0ff"/><stop offset=".3" stop-color="#25a7f2"/><stop offset=".72" stop-color="#0b64c2"/><stop offset="1" stop-color="#06356f"/></linearGradient>' +
      '<linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#e3eef8"/><stop offset=".75" stop-color="#a8bfd6"/><stop offset="1" stop-color="#6f8cab"/></linearGradient>' +
      '<linearGradient id="gs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
      '<linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '</defs><g clip-path="url(#cp)">' +
      '<rect x="0" y="0" width="242" height="200" fill="url(#gb)"/>' +
      '<rect x="238" y="0" width="250" height="200" fill="url(#gw)"/>' +
      '<rect x="230" y="0" width="16" height="200" fill="#000" opacity=".16"/>' +
      '<rect x="10" y="30" width="460" height="140" fill="url(#gs)"/>' +
      '<rect x="30" y="40" width="190" height="26" rx="13" fill="url(#gh)"/>' +
      '<rect x="262" y="40" width="190" height="26" rx="13" fill="url(#gh)" opacity=".8"/>' +
      '<ellipse cx="60" cy="100" rx="22" ry="40" fill="#fff" opacity=".12"/>' +
      '<rect x="10" y="146" width="460" height="24" fill="#000" opacity=".12"/>' +
      '</g><rect x="10" y="30" width="460" height="140" rx="70" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/></svg>';
  }

  function initScene() {
    $('#capsule').innerHTML = capsuleSVG();   // fixed drawing, no user text involved
    const hero = $('.hero3d'), tilt = $('.cap-tilt');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.setProperty('--ry', (x * 30).toFixed(1) + 'deg');
      tilt.style.setProperty('--rx', (-y * 24).toFixed(1) + 'deg');
    });
    hero.addEventListener('pointerleave', () => {
      tilt.style.setProperty('--ry', '0deg');
      tilt.style.setProperty('--rx', '0deg');
    });
  }

  // ---------- Rotating cards in panel 2 ----------
  function initCarousel() {
    const cards = $$('#cards .pcard'), dots = $$('#dots i');
    let i = 0;
    const show = n => {
      i = n;
      cards.forEach((c, k) => c.classList.toggle('on', k === n));
      dots.forEach((d, k) => d.classList.toggle('on', k === n));
    };
    dots.forEach((d, k) => d.addEventListener('click', () => show(k)));
    setInterval(() => show((i + 1) % cards.length), 3500);
  }

  // ---------- Start ----------
  async function boot() {
    checkBtn.disabled = true;
    try {
      M = await createPharmaModule();
      const text = await (await fetch('drugs.json')).text();
      if (call('pg_init', 'number', ['string'], [text]) !== 1)
        throw new Error(call('pg_last_error', 'string', [], []));
      const info = JSON.parse(call('pg_info', 'string', [], []));
      $('#statDrugs').textContent = info.drugCount;
      $('#statInter').textContent = info.interactionCount;
      ready = true;
      checkBtn.disabled = false;
    } catch (e) {
      showError(t('loadFail'), String(e));
    }
  }

  applyTheme();
  applyLang();
  initScene();
  initCarousel();
  boot();
})();