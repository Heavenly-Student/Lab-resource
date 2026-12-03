/* Book reader: the textbook PDF, full screen, inside the app.
   Route: #/book (resume) or #/book/<pdf page>.  Needs book/pdf.min.mjs (PDF.js) and the PDF. */
(function () {
  'use strict';
  var L = window.Lab || (window.Lab = {});
  function abs(p) { return new URL(p, document.baseURI).href; }
  var OFF = 13, TOTAL = 866, GAP = 6, MAXW = 1280, KEY = 'labprep.book', HINT = 'labprep.bookhint';
  var ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii'];
  /* pg = PDF page where the chapter opens; det = PDF page of its entry in the Detailed Contents */
  var CH = [
    { n: 1, t: 'Specimens, Quality and Laboratory Practice', pg: 14, det: 4 },
    { n: 2, t: 'Hematology', pg: 105, det: 5 },
    { n: 3, t: 'Immunology', pg: 221, det: 6 },
    { n: 4, t: 'Serology', pg: 246, det: 7 },
    { n: 5, t: 'Chemistry', pg: 331, det: 8 },
    { n: 6, t: 'Endocrinology', pg: 602, det: 10 },
    { n: 7, t: 'Urinalysis', pg: 754, det: 12 },
    { n: 8, t: 'Microbiology', pg: 823, det: 13 }
  ];

  /* Book section number -> test id. Every test has a section of the same title in the book; tapping that heading opens the test. */
  var TESTS = {
    '1.1.1': 'order-of-draw', '1.1.3': 'venipuncture', '1.1.5': 'rejection-criteria', '1.2.1': 'pro-samples',
    '1.2.4': 'pro-errors', '1.2.5': 'pro-quality-safety', '1.2.8': 'pro-communication', '1.2.10': 'pro-workload-motivation',
    '1.2.15': 'workflow-sample', '1.3.1': 'qc-westgard', '1.3.7': 'interferences-delta', '1.3.12': 'lab-safety',
    '2.1.1': 'cbc-indices', '2.1.3': 'wbc-differential', '2.1.4': 'esr-retic', '2.1.5': 'temp-fluid-regulation',
    '2.2.1': 'hemolysis-types', '2.2.2': 'haptoglobin-ldh', '2.2.3': 'hemoglobin-structure', '2.3.1': 'aptt-pt',
    '2.3.2': 'd-dimer-platelets', '2.3.3': 'platelets-primary', '2.3.4': 'clotting-factors', '2.3.5': 'clotting-brakes',
    '2.3.6': 'thrombophilia', '2.3.7': 'bleeding-time', '2.4.1': 'abo-rh', '2.4.2': 'crossmatch',
    '3.1.1': 'immunoglobulins', '3.1.2': 'complement', '3.1.3': 'lymphocytes', '4.1.1': 'immunoassay-principles',
    '4.1.2': 'hepatitis-b', '4.1.3': 'hepatitis-a-c', '4.1.4': 'hiv', '4.1.6': 'syphilis',
    '4.1.7': 'typhoid-widal', '4.1.8': 'torch-rapid', '4.1.9': 'dengue', '4.2.1': 'crp',
    '4.2.2': 'rf-ccp', '4.2.3': 'aso', '4.2.4': 'ana', '4.2.5': 'procalcitonin',
    '5.1.1': 'liver-overview', '5.1.2': 'bile-fat', '5.1.3': 'bilirubin', '5.1.4': 'ast-alt',
    '5.1.5': 'alp', '5.1.6': 'ggt', '5.1.7': 'amino-ammonia', '5.1.8': 'plasma-proteins',
    '5.1.9': 'albumin', '5.1.10': 'total-protein', '5.1.11': 'pt-inr', '5.1.12': 'lft-patterns',
    '5.2.1': 'creatinine', '5.2.2': 'urea', '5.2.3': 'uric-acid', '5.2.4': 'cystatin-egfr',
    '5.3.1': 'sodium', '5.3.2': 'potassium', '5.3.3': 'chloride-bicarb', '5.3.4': 'calcium',
    '5.3.7': 'phosphate-magnesium', '5.3.8': 'pth', '5.3.9': 'blood-gas', '5.4.1': 'vitamin-k',
    '5.4.2': 'vitamin-d', '5.4.3': 'b12', '5.4.4': 'folate', '5.5.1': 'cholesterol-ldl-hdl',
    '5.5.2': 'triglycerides', '5.6.1': 'troponin', '5.6.2': 'amylase-lipase', '5.6.4': 'bnp',
    '5.7.1': 'iron-studies', '6.2.1': 'tsh-ft4', '6.4.1': 'cortisol-cushing-addison', '6.4.2': 'aldosterone-pheo',
    '6.4.3': 'prolactin-gh-adh', '6.5.1': 'fsh-lh-sex', '6.5.2': 'hcg', '6.5.3': 'semen-analysis',
    '7.1.1': 'urine-collection', '7.1.2': 'urine-physical', '7.1.3': 'urine-dipstick-chem', '7.2.1': 'urine-cells',
    '7.2.2': 'urine-casts', '7.2.3': 'urine-crystals', '7.2.4': 'urine-organisms', '8.1.1': 'ent-specimens',
    '8.1.2': 'gram-stain', '8.1.3': 'susceptibility', '8.2.1': 'blood-culture', '8.2.2': 'stool-analysis',
    '8.2.3': 'h-pylori'
  };

  /* "In This Chapter" list pages of each chapter: [PDF page, first section number listed on that page].
     A section title in the body goes to the list page that holds its entry; unnumbered titles (Answers to ...) go to the last list page. */
  var LP = { 1: [[14, '1.1'], [15, '1.3.11']], 2: [[105, '2.1']], 3: [[221, '3.1']], 4: [[246, '4.1'], [247, '4.6.6']], 5: [[331, '5.1']], 6: [[602, '6.1']], 7: [[754, '7.1'], [755, '7.6.8']], 8: [[823, '8.1']] };
  var LSET = {}; Object.keys(LP).forEach(function (k) { LP[k].forEach(function (e) { LSET[e[0]] = 1; }); });
  function numKey(x) { return x.split('.').map(Number); }
  function numCmp(a, b) { for (var i = 0; i < Math.max(a.length, b.length); i++) { var d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; }
  function listPage(ch, num) {
    var L = LP[ch.n]; if (!num) return L[L.length - 1][0];
    var k = numKey(num), pg = L[0][0];
    L.forEach(function (e) { if (numCmp(numKey(e[1]), k) <= 0) pg = e[0]; });
    return pg;
  }

  function store(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || '{}'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return {}; } }
  function label(n) { return n <= OFF ? ROMAN[n - 1] : String(n - OFF); }
  function chapterOf(n) { var c = null; CH.forEach(function (x) { if (n >= x.pg) c = x; }); return c; }
  function where(n) {
    if (n === 1) return { k: 'Book', t: 'Lab Interview Prep' };
    if (n === 2) return { k: 'Book', t: 'Contents' };
    if (n === 3) return { k: 'Book', t: 'How to Use This Book' };
    if (n < 14) return { k: 'Book', t: 'Detailed Contents' };
    var c = chapterOf(n); return { k: 'Chapter ' + c.n, t: c.t };
  }
  L.bookInfo = function () { var s = store(); return s.page > 13 ? 'Continue at page ' + label(s.page) + ' · ' + where(s.page).t : 'The full textbook · ' + (TOTAL - OFF) + ' pages · day and night'; };

  var root, scrollEl, pagesEl, topEl, pillEl, backEl, toastEl, msgEl, drawerEl, goInput, zoomLbl, pgLbl, crumbK, crumbT, themeBtn;
  var doc = null, loading = null, pdfjs = null, ratio = 1.4144, W = 0, H = 0, pitch = 0, zoom = 1, cur = 1, io = null;
  var tapTimer = 0, tapId = '';
  var R = {}, queue = [], active = 0, barsTimer = 0, saveTimer = 0, raf = 0, retPage = 0, backTimer = 0, drawerOpen = false, isOpen = false, lastHash = '#/', built = false, wantPage = 0;

  /* ---------- DOM ---------- */
  function build() {
    if (built) return; built = true;
    root = document.createElement('div'); root.id = 'book';
    var ic = function (d) { return '<svg class="ic" viewBox="0 0 24 24">' + d + '</svg>'; };
    root.innerHTML =
      '<div id="bk-scroll" tabindex="-1"><div id="bk-pages"></div></div><div id="bk-msg"></div>' +
      '<div id="bk-top" class="bk-bar"><button class="icon" id="bk-menu" aria-label="Menu: chapters and contents">' + ic('<path d="M4 6h16M4 12h16M4 18h16"/>') + '</button>' +
      '<button id="bk-crumb" title="Back to the table of contents"><small></small><b></b></button><button class="icon" id="bk-theme" aria-label="Switch day or night mode"></button></div>' +
      '<div id="bk-pill" class="bk-bar"><button id="bk-prev" aria-label="Previous page">&lsaquo;</button><span id="bk-pg"></span><button id="bk-next" aria-label="Next page">&rsaquo;</button></div>' +
      '<button id="bk-back" class="btn"></button><div id="bk-toast"></div><div id="bk-scrim"></div>' +
      '<aside id="bk-drawer" aria-label="Book menu"><div class="bk-dh"><b>Contents</b><button class="icon" id="bk-close" aria-label="Close menu">&#10005;</button></div>' +
      '<button class="btn bk-exit" id="bk-exit">' + ic('<path d="M15 18l-6-6 6-6"/>') + 'Back to Lab Prep</button>' +
      '<button class="btn bk-home" id="bk-toc">' + ic('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M6.5 17v4H20"/>') + 'Table of contents page</button>' +
      '<div class="bk-sh">Chapters</div><div id="bk-chs"></div>' +
      '<div class="bk-sh">Quick jump</div><div class="bk-chips"><button data-go="1">Cover</button><button data-go="3">How to use</button><button data-go="4">Detailed contents</button></div>' +
      '<div class="bk-sh">Go to page</div><div class="bk-go"><input id="bk-goin" type="number" inputmode="numeric" min="1" max="' + (TOTAL - OFF) + '" placeholder="1 to ' + (TOTAL - OFF) + '" aria-label="Page number"><button class="btn" id="bk-gob">Go</button></div>' +
      '<div class="bk-sh">Zoom</div><div class="bk-zoom"><button class="btn" id="bk-zo" aria-label="Zoom out">&minus;</button><span id="bk-zl">100%</span><button class="btn" id="bk-zi" aria-label="Zoom in">+</button></div>' +
      '<p class="bk-note">Tap the page to show or hide the controls. Tap a line in any contents list to jump there. Tap a section title to go back to its chapter\u2019s list; double-tap a test title to open that test. Tap a chapter title to go to the book\u2019s contents. Keys: &uarr; &darr; scroll, &larr; &rarr; previous or next page, Esc controls.</p></aside>';
    document.body.appendChild(root);
    var q = function (id) { return root.querySelector('#' + id); };
    scrollEl = q('bk-scroll'); pagesEl = q('bk-pages'); topEl = q('bk-top'); pillEl = q('bk-pill'); backEl = q('bk-back'); toastEl = q('bk-toast'); msgEl = q('bk-msg');
    drawerEl = q('bk-drawer'); goInput = q('bk-goin'); zoomLbl = q('bk-zl'); pgLbl = q('bk-pg'); themeBtn = q('bk-theme');
    crumbK = root.querySelector('#bk-crumb small'); crumbT = root.querySelector('#bk-crumb b');
    var frag = document.createDocumentFragment();
    for (var i = 1; i <= TOTAL; i++) { var d = document.createElement('div'); d.className = 'bk-pg'; d.dataset.n = i; frag.appendChild(d); }
    pagesEl.appendChild(frag);
    var chs = '';
    CH.forEach(function (c) { chs += '<button class="bk-ch" data-go="' + c.pg + '" data-ch="' + c.n + '"><span class="n">' + c.n + '</span><span class="t">' + c.t + '</span><span class="p">' + label(c.pg) + '</span></button>'; });
    q('bk-chs').innerHTML = chs;
    bind();
    syncTheme(); new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  function syncTheme() { var b = document.getElementById('btn-theme'); if (b && themeBtn) themeBtn.textContent = b.textContent; }

  /* ---------- events ---------- */
  function bind() {
    scrollEl.addEventListener('click', function (e) {
      var h = e.target.closest && e.target.closest('.bk-hot');
      if (h) { e.preventDefault(); tapHot(h); return; }
      toggleBars();
    });
    scrollEl.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
    root.querySelector('#bk-menu').onclick = function (e) { e.stopPropagation(); openDrawer(); };
    root.querySelector('#bk-crumb').onclick = function () { if (cur !== 2) jump(2); };
    themeBtn.onclick = function () { var b = document.getElementById('btn-theme'); if (b) b.click(); resetBarsTimer(); };
    root.querySelector('#bk-prev').onclick = function () { goTo(cur - 1, true); resetBarsTimer(); };
    root.querySelector('#bk-next').onclick = function () { goTo(cur + 1, true); resetBarsTimer(); };
    pgLbl.onclick = function () { openDrawer(true); };
    backEl.onclick = function () { var p = retPage; hideBack(); if (p) goTo(p, false); };
    root.querySelector('#bk-scrim').onclick = function () { closeDrawer(); };
    root.querySelector('#bk-close').onclick = function () { closeDrawer(); };
    root.querySelector('#bk-exit').onclick = exit;
    root.querySelector('#bk-toc').onclick = function () { closeDrawer(true); jump(2); };
    drawerEl.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { closeDrawer(true); jump(+b.dataset.go); } });
    var go = function () { var v = parseInt(goInput.value, 10); if (v >= 1 && v <= TOTAL - OFF) { closeDrawer(true); jump(v + OFF); goInput.value = ''; goInput.blur(); } else toast('Enter a page from 1 to ' + (TOTAL - OFF)); };
    root.querySelector('#bk-gob').onclick = go;
    goInput.onkeydown = function (e) { if (e.key === 'Enter') go(); e.stopPropagation(); if (e.key === 'Escape') closeDrawer(); };
    root.querySelector('#bk-zo').onclick = function () { setZoom(zoom - 0.25); };
    root.querySelector('#bk-zi').onclick = function () { setZoom(zoom + 0.25); };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', function () { if (isOpen) { clearTimeout(bind.rt); bind.rt = setTimeout(function () { layout(true); }, 150); } });
    window.addEventListener('popstate', function () { if (drawerOpen && !(history.state && history.state.bkd)) closeDrawer(true, true); });
  }
  function onKey(e) {
    if (!isOpen || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key, t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (drawerOpen && k !== 'Escape' && k !== 'm') return;
    var used = true;
    if (k === 'ArrowDown') scrollEl.scrollBy(0, 90);
    else if (k === 'ArrowUp') scrollEl.scrollBy(0, -90);
    else if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) goTo(cur + 1, true);
    else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey)) goTo(cur - 1, true);
    else if (k === 'Home') goTo(1, true);
    else if (k === 'End') goTo(TOTAL, true);
    else if (k === 'Escape') { if (drawerOpen) closeDrawer(); else toggleBars(); }
    else if (k === 'm' || k === 'M') { drawerOpen ? closeDrawer() : openDrawer(); }
    else if (k === '+' || k === '=') setZoom(zoom + 0.25);
    else if (k === '-' || k === '_') setZoom(zoom - 0.25);
    else if (k === '0') setZoom(1);
    else used = false;
    if (used) { e.preventDefault(); if (k !== 'Escape' && k !== 'm' && k !== 'M') resetBarsTimer(true); }
  }

  /* ---------- bars, drawer, toasts ---------- */
  function showBars() { topEl.classList.remove('hide'); pillEl.classList.remove('hide'); resetBarsTimer(); }
  function hideBars() { clearTimeout(barsTimer); if (drawerOpen) return; topEl.classList.add('hide'); pillEl.classList.add('hide'); }
  function toggleBars() { if (drawerOpen) return; if (topEl.classList.contains('hide')) showBars(); else hideBars(); }
  function resetBarsTimer(onlyIfShown) { clearTimeout(barsTimer); if (onlyIfShown && topEl.classList.contains('hide')) return; barsTimer = setTimeout(hideBars, 3200); }
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('on'); }, 3600); }
  function openDrawer(focus) {
    if (drawerOpen) return; drawerOpen = true; clearTimeout(barsTimer); root.classList.add('dopen');
    try { history.pushState({ bkd: 1 }, ''); } catch (e) { /* ignore */ }
    var c = chapterOf(cur); [].forEach.call(root.querySelectorAll('.bk-ch'), function (b) { b.classList.toggle('cur', !!c && +b.dataset.ch === c.n); });
    if (focus) setTimeout(function () { goInput.focus(); }, 260);
  }
  function closeDrawer(silent, fromPop) {
    if (!drawerOpen) return; drawerOpen = false; root.classList.remove('dopen');
    if (!fromPop && history.state && history.state.bkd) { try { history.back(); } catch (e) { /* ignore */ } }
    if (!silent) resetBarsTimer(); else hideBars();
  }
  function showBack(p) { retPage = p; backEl.innerHTML = '&#8617; Back to page ' + label(p); backEl.classList.add('on'); clearTimeout(backTimer); backTimer = setTimeout(hideBack, 9000); }
  function hideBack() { backEl.classList.remove('on'); retPage = 0; clearTimeout(backTimer); }
  function exit() { drawerOpen = false; root.classList.remove('dopen'); var h = lastHash && lastHash.indexOf('#/book') !== 0 ? lastHash : '#/'; location.hash = h; }

  /* ---------- layout and navigation ---------- */
  function layout(keep) {
    var vw = scrollEl.clientWidth || window.innerWidth;
    var page = keep ? cur : (wantPage || cur), frac = 0;
    if (keep && pitch) frac = (scrollEl.scrollTop - (cur - 1) * pitch) / pitch;
    W = Math.round(Math.min(vw, MAXW) * zoom); H = Math.round(W * ratio); pitch = H + GAP;
    pagesEl.style.setProperty('--w', W + 'px'); pagesEl.style.setProperty('--h', H + 'px');
    zoomLbl.textContent = Math.round(zoom * 100) + '%';
    resetRender();
    scrollEl.scrollTop = (page - 1) * pitch + frac * pitch;
    onScroll();
  }
  function setZoom(z) { z = Math.max(0.75, Math.min(2.5, Math.round(z * 4) / 4)); if (z === zoom) return; zoom = z; layout(true); var s = store(); s.zoom = zoom; store(s); }
  function goTo(n, smooth) {
    n = Math.max(1, Math.min(TOTAL, n)); var y = (n - 1) * pitch;
    if (smooth && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) scrollEl.scrollTo({ top: y, behavior: 'smooth' }); else scrollEl.scrollTop = y;
  }
  function jump(n) { var from = cur; if (n === cur) return; showBack(from); hideBars(); goTo(n, false); }
  /* One tap on a title or contents line goes where it points. A test title also takes a double tap: that opens the test.
     Only test titles wait a moment (to see if a second tap follows); everything else reacts at once. */
  function tapHot(h) {
    var id = h.dataset.test, go = +h.dataset.go;
    if (!id) { jump(go); return; }
    if (tapTimer && tapId === id) { clearTimeout(tapTimer); tapTimer = 0; openTest(id); return; }
    clearTimeout(tapTimer); tapId = id;
    tapTimer = setTimeout(function () { tapTimer = 0; jump(go); }, 300);
  }
  /* Test headings: remember this page (so the Book tab and Back return here), then open the test. */
  function openTest(id) {
    var s = store(); s.page = cur; s.zoom = zoom; store(s);
    hideBack(); location.hash = '#/test/' + id;
  }
  function onScroll() {
    raf = 0; if (!pitch) return;
    var off = Math.min(scrollEl.clientHeight * 0.4, pitch * 0.45), n = Math.floor((scrollEl.scrollTop + off) / pitch) + 1; n = Math.max(1, Math.min(TOTAL, n));
    if (n !== cur || !pgLbl.innerHTML) { cur = n; paint(); }
    clearTimeout(saveTimer); saveTimer = setTimeout(function () { var s = store(); s.page = cur; s.zoom = zoom; store(s); }, 500);
  }
  function paint() {
    var w = where(cur); crumbK.textContent = w.k; crumbT.textContent = w.t;
    pgLbl.innerHTML = cur <= OFF ? '<b>' + label(cur) + '</b>' : '<b>' + label(cur) + '</b> / ' + (TOTAL - OFF);
    var c = chapterOf(cur);
    [].forEach.call(root.querySelectorAll('.bk-ch'), function (b) { b.classList.toggle('cur', !!c && +b.dataset.ch === c.n); });
  }

  /* ---------- rendering (only pages near the screen are drawn) ---------- */
  function observe() {
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var n = +e.target.dataset.n; if (e.isIntersecting) want(n); else drop(n); });
    }, { root: scrollEl, rootMargin: '150% 0px 150% 0px' });
    [].forEach.call(pagesEl.children, function (el) { io.observe(el); });
  }
  function resetRender() { queue = []; Object.keys(R).forEach(function (k) { drop(+k); }); if (doc) observe(); }
  function want(n) { if (R[n] || !doc) return; R[n] = { n: n }; queue.push(n); pump(); }
  function drop(n) {
    var st = R[n]; if (!st) return; st.dropped = true; if (st.task) { try { st.task.cancel(); } catch (e) { /* ignore */ } }
    var el = pagesEl.children[n - 1]; if (el) el.innerHTML = ''; delete R[n];
  }
  function pump() {
    while (active < 2 && queue.length) {
      queue.sort(function (a, b) { return Math.abs(a - cur) - Math.abs(b - cur); });
      var n = queue.shift(); if (!R[n] || R[n].started) continue; draw(n);
    }
  }
  function draw(n) {
    var st = R[n]; st.started = true; active++;
    var scaleW = W;
    doc.getPage(n).then(function (page) {
      if (st.dropped) return;
      var v1 = page.getViewport({ scale: 1 }), s = scaleW / v1.width, dpr = Math.min(window.devicePixelRatio || 1, 2);
      var vp = page.getViewport({ scale: s * dpr }), c = document.createElement('canvas');
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      st.task = page.render({ canvasContext: c.getContext('2d'), viewport: vp });
      return st.task.promise.then(function () {
        if (st.dropped) return;
        var el = pagesEl.children[n - 1]; el.innerHTML = ''; el.appendChild(c);
        return page.getTextContent().then(function (tc) { if (!st.dropped) hotspots(el, n, v1, s, tc); });
      });
    }).catch(function (e) { if (!e || e.name !== 'RenderingCancelledException') { if (window.console) console.warn('Book page ' + n, e); delete R[n]; } })
      .then(function () { active--; pump(); });
  }

  /* Invisible tap areas: titles go back to the contents; contents lines jump to their page. */
  function hotspots(el, n, v1, s, tc) {
    var rows = {}, hPt = v1.height, wPt = v1.width;
    tc.items.forEach(function (it) {
      if (!it.str || !it.str.trim()) return;
      var y = it.transform[5], size = Math.hypot(it.transform[2], it.transform[3]), k = null;
      Object.keys(rows).some(function (kk) { if (Math.abs(rows[kk].y - y) <= 3) { k = kk; return true; } return false; });
      if (k === null) k = String(Math.round(y * 10));
      var r = rows[k] || (rows[k] = { y: y, items: [], size: 0, x0: 1e9, x1: 0 });
      r.items.push(it); r.size = Math.max(r.size, size); r.x0 = Math.min(r.x0, it.transform[4]); r.x1 = Math.max(r.x1, it.transform[4] + it.width);
    });
    var ch = chapterOf(n), html = '', tm;
    function add(r, go, tip, test) {
      var top = (hPt - r.y) * s - r.size * s * 0.95, h = r.size * s * 1.3;
      html += '<a class="bk-hot' + (test ? ' bk-test' : '') + '" role="link" tabindex="-1" data-go="' + go + '"' + (test ? ' data-test="' + test + '"' : '') + ' title="' + tip + '" style="left:' + Math.max(0, r.x0 * s - 4).toFixed(1) + 'px;top:' + top.toFixed(1) + 'px;width:' + ((r.x1 - r.x0) * s + 8).toFixed(1) + 'px;height:' + h.toFixed(1) + 'px"></a>';
    }
    Object.keys(rows).forEach(function (k) {
      var r = rows[k]; r.items.sort(function (a, b) { return a.transform[4] - b.transform[4]; });
      var t = r.items.map(function (i) { return i.str; }).join('').replace(/\s+/g, ' ').trim(), compact = t.replace(/\s/g, ''), fromTop = hPt - r.y;
      var inTOC = n === 2 || (n >= 4 && n <= 13) || (LSET[n] && r.size < 11.6 && /^\d+(?:\.\d+){1,3}(?![\d.])/.test(t));
      if (inTOC) {
        var lastIt = r.items[r.items.length - 1], num = null;
        if (r.items.length > 1 && /^\s*\d{1,3}\s*$/.test(lastIt.str)) num = +lastIt.str; else { var m = t.match(/\s(\d{1,3})$/); if (m && t.length > m[0].length + 2) num = +m[1]; }
        if (num && num <= TOTAL - OFF && r.x1 > wPt * 0.75) { add(r, num + OFF, 'Go to page ' + num); return; }
      }
      if (n < 14 || !ch) return;
      if (/^CHAPTER\d$/.test(compact) || r.size >= 22 || (fromTop < 60 && r.size <= 10.8 && /^(Chapter\d|LabInterviewPrep)/.test(compact))) add(r, 2, 'Back to the table of contents');
      else if ((r.size >= 15 && r.size < 18.5) || (r.size >= 13.2 && r.size < 14.6)) {
        tm = t.match(/^(\d+(?:\.\d+){1,3})(?![\d.])/);
        var lp = listPage(ch, tm && tm[1]);
        if (tm && r.size < 14.6 && TESTS[tm[1]]) add(r, lp, 'Tap: this chapter\u2019s contents. Double-tap: open this test', TESTS[tm[1]]);
        else add(r, lp, 'Back to the contents of this chapter');
      }
    });
    if (html) el.insertAdjacentHTML('beforeend', html);
  }

  /* ---------- loading the PDF ---------- */
  function msg(h, err) { msgEl.className = err ? 'err' : ''; msgEl.innerHTML = h ? '<div>' + h + '</div>' : ''; msgEl.style.display = h ? '' : 'none'; }
  function load() {
    if (doc) return Promise.resolve(doc);
    if (loading) return loading;
    msg('<b>Opening the book&hellip;</b><br><span id="bk-pct">First time only: loading 9 MB</span>');
    loading = import(abs('book/pdf.min.mjs')).then(function (mod) {
      pdfjs = mod; pdfjs.GlobalWorkerOptions.workerSrc = abs('book/pdf.worker.min.mjs');
      var task = pdfjs.getDocument({ url: abs('book/LabPrep_Textbook.pdf'), disableRange: true, disableStream: true });
      task.onProgress = function (p) { var e = document.getElementById('bk-pct'); if (e && p.total) e.textContent = Math.round(p.loaded / p.total * 100) + '%'; };
      return task.promise;
    }).then(function (d) {
      doc = d; return d.getPage(1);
    }).then(function (p) {
      var v = p.getViewport({ scale: 1 }); ratio = v.height / v.width; msg('');
      return doc;
    }).catch(function (e) {
      loading = null; if (window.console) console.error('Book', e);
      msg('<b>The book could not be opened.</b><br>It needs the app to be opened from its web link (not as a local file). <br><br><a href="book/LabPrep_Textbook.pdf" target="_blank" rel="noopener">Open the PDF directly</a>', true);
      throw e;
    });
    return loading;
  }

  /* ---------- open / close (called from the router) ---------- */
  function open(arg) {
    build(); var s = store();
    var n = parseInt(arg, 10); if (!(n >= 1 && n <= TOTAL)) n = (s.page >= 1 && s.page <= TOTAL) ? s.page : 1;
    if (s.zoom) zoom = s.zoom;
    if (!isOpen) {
      isOpen = true; document.body.classList.add('bk-open'); wantPage = n; cur = n;
      layout(false); paint(); showBars();
      load().then(function () { layout(true); if (!localStorage.getItem(HINT)) { toast('Tap the page to show or hide the controls. Tap a title to go to its contents; double-tap a test title to open the test.'); try { localStorage.setItem(HINT, '1'); } catch (e) { /* ignore */ } } }).catch(function () { });
      scrollEl.focus({ preventScroll: true });
    } else if (arg) { goTo(n, false); }
  }
  function close() {
    if (!isOpen) return; isOpen = false; document.body.classList.remove('bk-open');
    clearTimeout(barsTimer); clearTimeout(tapTimer); tapTimer = 0; queue = []; Object.keys(R).forEach(function (k) { drop(+k); }); if (io) io.disconnect();
    drawerOpen = false; root.classList.remove('dopen'); hideBack();
  }

  /* ---------- router hooks ---------- */
  function hook() {
    var S = L.shell; if (!S) return;
    var r0 = S.route, a0 = S.after;
    S.route = function (p, app) { if (p[0] === 'book') { open(p[1]); return true; } if (isOpen) close(); lastHash = location.hash || '#/'; return r0(p, app); };
    S.after = function (p) {
      var b = p[0] === 'book', t = document.getElementById('sw-tests'), g = document.getElementById('sw-guide'), k = document.getElementById('sw-book');
      if (b) { if (t) t.classList.remove('on'); if (g) g.classList.remove('on'); }
      else { var tt = location.hash || '#/'; lastHash = tt; }
      if (k) k.classList.toggle('on', b);
      if (!b) a0(p);
    };
  }
  hook();
})();
