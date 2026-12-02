(function () {
  const VERSION = 'loader10';

  // ---------- Thiết kế (px tính theo màn hình rộng BASE_WIDTH, tự scale theo màn hình thật) ----------
  const BASE_WIDTH = 1920;
  const TITLE = 'loading';
  const FONT_TITLE = 'Antipasto Pro Thin';     // tên dự phòng cho chữ "loading"
  const FONT_PERCENT = 'Antipasto ExtraLight';  // tên dự phòng cho số % (KHÔNG có chữ Pro)
  const FONT_GENERIC = '"Helvetica Neue",Helvetica,Arial,sans-serif'; // font dự phòng an toàn
  const MARK_THIN = 'plfontthin';     // chữ mẫu trong footer, đặt font Thin
  const MARK_EXTRA = 'plfontextra';   // chữ mẫu trong footer, đặt font Extra Light
  const TITLE_SIZE = 300;
  const TITLE_TOP = 150;
  const TITLE_LEFT = 50;
  const PERCENT_SIZE = 130;
  const PERCENT_RIGHT = 50;
  const PERCENT_BOTTOM = 80;
  const DOT_JUMP = 70;           // độ cao chấm nhảy lên
  const DOT_CYCLE = 1.6;         // giây cho một vòng chấm 1-2-3-2
  const IMAGE_URL = 'https://static.wixstatic.com/media/40e6f9_c1b1ea9ea2754ebfbeaaf2c5b3ed0343~mv2.jpg';
  const IMAGE_SIZE = 200;        // cạnh ảnh vuông
  const IMAGE_SPEED = 420;       // px mỗi giây (ở màn 1920)
  const HUE_SPEED = 24;          // độ mỗi giây khi đổi màu nền
  const BG_SAT = 100;            // độ bão hòa nền
  const BG_LIGHT = 55;           // độ sáng nền

  // ---------- Thời gian ----------
  const MIN_SHOW = 700;          // hiện tối thiểu, tính từ lúc bấm (ms)
  const HOLD_100 = 250;          // giữ chữ 100% trước khi trượt lên (ms)
  const QUIET_TIME = 500;        // trang đích yên tĩnh bao lâu thì coi là xong (ms)
  const NO_CHANGE_WAIT = 2500;   // nếu trang không thay đổi gì thì chờ tối đa (ms)
  const NAV_TIMEOUT = 3000;      // bấm mà không đổi trang thì tự tắt sau (ms)
  const MAX_WAIT = 10000;        // tối đa chờ tuyệt đối (ms)
  const SLIDE_TIME = 800;        // thời gian trượt lên (ms)
  const DEBUG = true;            // true = hiện bảng nhật ký xanh lá ở góc dưới trái

  // ---------- Bảng nhật ký trên màn hình ----------
  const t0 = Date.now();
  const lines = [];
  let panel = null;
  const log = (msg) => {
    if (!DEBUG) return;
    lines.push(((Date.now() - t0) / 1000).toFixed(2) + 's ' + msg);
    if (lines.length > 18) lines.shift();
    if (!panel || !panel.isConnected) {
      panel = document.createElement('pre');
      Object.assign(panel.style, {
        position: 'fixed', left: '8px', bottom: '8px', margin: '0', padding: '6px 8px',
        background: 'rgba(0,0,0,0.85)', color: '#0f0', font: '11px/1.35 monospace',
        zIndex: '2147483647', pointerEvents: 'none', maxWidth: '90vw',
        whiteSpace: 'pre-wrap', border: '1px solid #0f0'
      });
      document.documentElement.appendChild(panel);
    }
    panel.textContent = lines.join('\n');
    try { console.log('[loader]', msg); } catch (e) {}
  };

  function init() {
    if (window.__pageLoaderInit) return;
    window.__pageLoaderInit = true;
    log('init ' + VERSION + ' at ' + location.pathname);

    // ---------- Dựng màn loading ----------
    const jump = 'translateY(calc(var(--s,1) * -' + DOT_JUMP + 'px))';
    const rest = 'translateY(0)';
    const style = document.createElement('style');
    style.textContent =
      '.pl-ov{position:fixed;top:0;left:0;width:100vw;height:100vh;display:none;overflow:hidden;' +
      'z-index:2147483646;will-change:transform}' +
      '.pl-img{position:absolute;top:0;left:0;width:calc(var(--s,1) * ' + IMAGE_SIZE + 'px);' +
      'height:calc(var(--s,1) * ' + IMAGE_SIZE + 'px);object-fit:cover;will-change:transform}' +
      '.pl-title,.pl-percent{position:absolute;color:#fff;mix-blend-mode:difference;line-height:1;white-space:nowrap}' +
      '.pl-title{left:calc(var(--s,1) * ' + TITLE_LEFT + 'px);top:calc(var(--s,1) * ' + TITLE_TOP + 'px);' +
      'font-size:calc(var(--s,1) * ' + TITLE_SIZE + 'px);font-weight:100}' +
      '.pl-percent{right:calc(var(--s,1) * ' + PERCENT_RIGHT + 'px);bottom:calc(var(--s,1) * ' + PERCENT_BOTTOM + 'px);' +
      'font-size:calc(var(--s,1) * ' + PERCENT_SIZE + 'px);font-weight:200}' +
      '.pl-dot{display:inline-block}' +
      '@keyframes pl-d1{0%{transform:' + rest + '}12.5%{transform:' + jump + '}25%,100%{transform:' + rest + '}}' +
      '@keyframes pl-d2{0%,25%{transform:' + rest + '}37.5%{transform:' + jump + '}50%,75%{transform:' + rest + '}' +
      '87.5%{transform:' + jump + '}100%{transform:' + rest + '}}' +
      '@keyframes pl-d3{0%,50%{transform:' + rest + '}62.5%{transform:' + jump + '}75%,100%{transform:' + rest + '}}' +
      '.pl-d1{animation:pl-d1 ' + DOT_CYCLE + 's ease-in-out infinite}' +
      '.pl-d2{animation:pl-d2 ' + DOT_CYCLE + 's ease-in-out infinite}' +
      '.pl-d3{animation:pl-d3 ' + DOT_CYCLE + 's ease-in-out infinite}';
    document.documentElement.appendChild(style);

    const overlay = document.createElement('div');
    overlay.className = 'pl-ov';
    overlay.innerHTML =
      '<img class="pl-img" alt="" src="' + IMAGE_URL + '">' +
      '<div class="pl-title">' + TITLE +
        '<span class="pl-dot pl-d1">.</span><span class="pl-dot pl-d2">.</span><span class="pl-dot pl-d3">.</span></div>' +
      '<div class="pl-percent">0%</div>';
    document.documentElement.appendChild(overlay);
    const imgEl = overlay.querySelector('.pl-img');
    const titleEl = overlay.querySelector('.pl-title');
    const percentEl = overlay.querySelector('.pl-percent');

    // Tải trước ảnh để lần hiện sau có sẵn trong bộ nhớ đệm
    try { const pre = new Image(); pre.src = IMAGE_URL; } catch (e) {}

    // Tỉ lệ theo chiều rộng màn hình
    const scale = () => innerWidth / BASE_WIDTH;
    const setScale = () => overlay.style.setProperty('--s', String(scale()));
    setScale();
    addEventListener('resize', setScale);

    // ---------- Font ----------
    // Cách chính: đọc font THẬT mà Wix đang dùng cho hai chữ mẫu (plfontthin, plfontextra) nằm trong trang.
    // Cách phụ: tìm theo tên trong các font Wix đã nạp. Cuối cùng: nhớ từ trang trước, rồi mới tới font dự phòng.
    // Không bao giờ dùng họ font "Antipasto Pro" chung chung (bản demo có số bị thay bằng ô cảnh báo).
    const quote = (n) => '"' + n + '"';
    const FONT_KEY = 'pl-fonts4';
    let fontKey = '', fontTimer = null, fontTries = 0;

    const readMarker = (text) => {
      try {
        if (!document.body) return null;
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        let n;
        while ((n = w.nextNode())) {
          const v = n.nodeValue;
          if (v && v.trim() === text && n.parentElement) {
            const cs = getComputedStyle(n.parentElement);
            return { family: cs.fontFamily, weight: cs.fontWeight };
          }
        }
      } catch (e) {}
      return null;
    };

    const findByName = () => {
      const faces = [];
      try {
        if (document.fonts && document.fonts.forEach) {
          document.fonts.forEach(f => {
            const fam = String(f.family).replace(/["']/g, '');
            if (/antipasto/i.test(fam)) faces.push({ fam: fam, w: String(f.weight) });
          });
        }
      } catch (e) {}
      const t = faces.find(x => /thin/i.test(x.fam)) || faces.find(x => x.w === '100');
      const e = faces.find(x => /extra[\s-]?light/i.test(x.fam) && !/pro/i.test(x.fam)) ||
                faces.find(x => /extra[\s-]?light/i.test(x.fam)) ||
                faces.find(x => x.w === '200');
      return { thin: t ? t.fam : null, extra: e ? e.fam : null };
    };

    // Trả về true khi cả hai chữ mẫu đã được tìm thấy
    const applyFonts = () => {
      let saved = {};
      try { saved = JSON.parse(sessionStorage.getItem(FONT_KEY) || '{}'); } catch (e) {}
      const src = { thin: 'marker', extra: 'marker' };
      let thin = readMarker(MARK_THIN);
      let extra = readMarker(MARK_EXTRA);
      const byName = findByName();
      if (!thin && byName.thin) { thin = { family: quote(byName.thin), weight: '100' }; src.thin = 'name'; }
      if (!extra && byName.extra) { extra = { family: quote(byName.extra), weight: '200' }; src.extra = 'name'; }
      if (!thin && saved.thin) { thin = saved.thin; src.thin = 'cache'; }
      if (!extra && saved.extra) { extra = saved.extra; src.extra = 'cache'; }
      if (!thin) src.thin = 'none';
      if (!extra) src.extra = 'none';
      try {
        if (thin) saved.thin = thin;
        if (extra) saved.extra = extra;
        sessionStorage.setItem(FONT_KEY, JSON.stringify(saved));
      } catch (e) {}

      titleEl.style.fontFamily = (thin ? thin.family : quote(FONT_TITLE)) + ',' + FONT_GENERIC;
      titleEl.style.fontWeight = thin ? thin.weight : '100';
      percentEl.style.fontFamily = (extra ? extra.family : quote(FONT_PERCENT)) + ',' + FONT_GENERIC;
      percentEl.style.fontWeight = extra ? extra.weight : '200';

      // Chủ động yêu cầu trình duyệt tải font (kể cả khi chưa dùng đến)
      try {
        if (document.fonts && document.fonts.load) {
          if (thin) document.fonts.load(thin.weight + ' 100px ' + thin.family, 'loading');
          if (extra) document.fonts.load(extra.weight + ' 100px ' + extra.family, '0123456789%');
        }
      } catch (err) {}

      const key = src.thin + '/' + src.extra + '|' + (thin ? thin.family : '') + '|' + (extra ? extra.family : '');
      if (key !== fontKey) {
        fontKey = key;
        log('fonts: title=' + src.thin + (thin ? ' [' + thin.family.slice(0, 28) + ']' : '') +
            ' percent=' + src.extra + (extra ? ' [' + extra.family.slice(0, 28) + ']' : ''));
      }
      return src.thin === 'marker' && src.extra === 'marker';
    };

    // Chữ mẫu có thể xuất hiện muộn hơn script, nên thử lại vài lần
    const startFontPoll = () => {
      clearInterval(fontTimer);
      fontTries = 0;
      fontTimer = setInterval(() => {
        fontTries++;
        if (applyFonts() || fontTries > 30) clearInterval(fontTimer);
      }, 250);
    };
    applyFonts();
    startFontPoll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(applyFonts);

    // Số phần trăm chạy dần lên khoảng 92%, rồi nhảy 100% khi trang xong
    let pct = 0, pctTimer = null;
    const setPct = (v) => { pct = v; percentEl.textContent = Math.round(v) + '%'; };
    const startPct = (from) => {
      clearInterval(pctTimer);
      setPct(from || 0);
      pctTimer = setInterval(() => setPct(pct + (92 - pct) * 0.06), 50);
    };

    // ---------- Ảnh vuông nảy khắp màn hình + nền đổi màu neon ----------
    let hue = 180, ix = 0, iy = 0, ang = 0;
    let raf = 0, running = false, lastTs = 0;

    const paint = () => {
      overlay.style.background = 'hsl(' + hue + ',' + BG_SAT + '%,' + BG_LIGHT + '%)';
      imgEl.style.transform = 'translate(' + ix + 'px,' + iy + 'px)';
    };
    const initMotion = (m) => {
      const W = innerWidth, H = innerHeight, size = IMAGE_SIZE * scale();
      if (m) {
        ix = m.x * W; iy = m.y * H; ang = m.a;
        if (typeof m.h === 'number') hue = m.h;
      } else {
        ix = Math.random() * Math.max(0, W - size);
        iy = Math.random() * Math.max(0, H - size);
        ang = Math.random() * Math.PI * 2;
      }
    };
    const loop = (ts) => {
      if (!running) return;
      const dt = Math.min(Math.max(0, (ts - lastTs) / 1000), 0.05);
      lastTs = ts;
      const s = scale();
      const size = IMAGE_SIZE * s, W = innerWidth, H = innerHeight;
      hue = (hue + HUE_SPEED * dt) % 360;
      const sp = IMAGE_SPEED * s;
      ix += Math.cos(ang) * sp * dt;
      iy += Math.sin(ang) * sp * dt;
      let hx = 0, hy = 0;
      if (ix <= 0) { ix = 0; hx = -1; } else if (ix >= W - size) { ix = Math.max(0, W - size); hx = 1; }
      if (iy <= 0) { iy = 0; hy = -1; } else if (iy >= H - size) { iy = Math.max(0, H - size); hy = 1; }
      if (hx || hy) {
        // Hướng mới: cách đường vuông góc với cạnh tối đa 30° (tức 60-120° so với cạnh)
        const normal = Math.atan2(-hy, -hx);
        ang = normal + (Math.random() * 60 - 30) * Math.PI / 180;
      }
      paint();
      raf = requestAnimationFrame(loop);
    };
    const startLoop = () => {
      if (running) return;
      running = true;
      lastTs = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stopLoop = () => { running = false; cancelAnimationFrame(raf); };

    // ---------- Trạng thái ----------
    let active = false, navigated = false, startTime = 0, navId = 0, anim = null, removedLogged = false;
    let observer = null, maxTimer = null, quietTimer = null, navTimer = null, fallbackTimer = null;
    let lastUrl = location.pathname + location.search;

    // Lưu số %, thời điểm bấm, vị trí ảnh và màu nền để trang mới tiếp tục liền mạch
    const savePending = () => {
      try {
        sessionStorage.setItem('pl-pending', JSON.stringify({
          t: active ? startTime : Date.now(),
          p: pct,
          h: hue,
          x: ix / innerWidth,
          y: iy / innerHeight,
          a: ang
        }));
      } catch (e) {}
    };

    const imagesReady = () => {
      const pending = Array.from(document.images).filter(img => {
        const r = img.getBoundingClientRect();
        const visible = r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
        return visible && !img.complete && !overlay.contains(img);
      });
      if (!pending.length) return Promise.resolve();
      const loaded = Promise.all(pending.map(img => new Promise(res => {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      })));
      return Promise.race([loaded, new Promise(r => setTimeout(r, 2500))]);
    };

    const clearAll = () => {
      clearTimeout(maxTimer); clearTimeout(quietTimer);
      clearTimeout(navTimer); clearTimeout(fallbackTimer);
      if (observer) { observer.disconnect(); observer = null; }
    };

    const show = (why, fromPct, motion) => {
      if (active) return;
      log('SHOW (' + (why || '?') + ')');
      active = true;
      navigated = false;
      startTime = Date.now();
      if (anim) { anim.cancel(); anim = null; }
      if (!overlay.isConnected) document.documentElement.appendChild(overlay);
      setScale();
      applyFonts();
      startFontPoll();
      startPct(fromPct);
      initMotion(motion);
      paint();
      overlay.style.display = 'block';
      startLoop();
      clearTimeout(maxTimer);
      maxTimer = setTimeout(() => { log('max wait reached'); hide('max'); }, MAX_WAIT);
      clearTimeout(navTimer);
      navTimer = setTimeout(() => {
        if (!navigated) {
          log('no URL change within ' + NAV_TIMEOUT + 'ms -> hide');
          try { sessionStorage.removeItem('pl-pending'); } catch (e) {}
          hide('no-nav');
        }
      }, NAV_TIMEOUT);
    };

    const hide = (why) => {
      if (!active) return;
      log('HIDE slide up (' + (why || '?') + ')');
      active = false;
      clearAll();
      clearInterval(pctTimer);
      setPct(100);
      setTimeout(() => {
        if (active) return; // đã có lần hiện mới
        const mine = overlay.animate(
          [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
          { duration: SLIDE_TIME, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'forwards' }
        );
        anim = mine;
        mine.onfinish = () => {
          if (!active && anim === mine) { overlay.style.display = 'none'; stopLoop(); log('slide finished'); }
        };
      }, HOLD_100);
    };

    const finish = (id) => {
      if (id !== navId) return;
      log('page looks ready');
      if (observer) { observer.disconnect(); observer = null; }
      clearTimeout(fallbackTimer);
      const wait = Math.max(0, MIN_SHOW - (Date.now() - startTime));
      setTimeout(() => {
        if (id !== navId) return;
        Promise.all([imagesReady(), document.fonts ? document.fonts.ready : null]).then(() => {
          if (id !== navId) return;
          requestAnimationFrame(() => requestAnimationFrame(() => { if (id === navId) hide('ready'); }));
        });
      }, wait);
    };

    const waitForReady = () => {
      const id = ++navId;
      if (observer) observer.disconnect();
      clearTimeout(quietTimer);
      clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(() => { log('no DOM change, finishing'); finish(id); }, NO_CHANGE_WAIT);
      let count = 0;
      observer = new MutationObserver((muts) => {
        if (muts.every(m => overlay.contains(m.target))) return;
        count++;
        if (count === 1) log('page content started changing');
        clearTimeout(fallbackTimer);
        clearTimeout(quietTimer);
        quietTimer = setTimeout(() => finish(id), QUIET_TIME);
      });
      observer.observe(document.body, { childList: true, subtree: true });
    };

    const checkUrl = (src) => {
      if (!overlay.isConnected) {
        if (!removedLogged) { log('overlay was REMOVED from page, re-adding'); removedLogged = true; }
        document.documentElement.appendChild(overlay);
      }
      const now = location.pathname + location.search;
      if (now === lastUrl) return;
      log('URL changed (' + src + ') -> ' + now);
      lastUrl = now;
      if (!active) show('url-change');
      navigated = true;
      clearTimeout(navTimer);
      waitForReady();
    };

    // Theo dõi đổi URL (khi Wix chuyển trang mượt)
    const origPush = history.pushState;
    const origReplace = history.replaceState;
    history.pushState = function () { const r = origPush.apply(this, arguments); checkUrl('pushState'); return r; };
    history.replaceState = function () { const r = origReplace.apply(this, arguments); checkUrl('replaceState'); return r; };
    addEventListener('popstate', () => { log('popstate (back/forward)'); checkUrl('popstate'); });
    setInterval(() => checkUrl('poll'), 50);

    // Link thường trong Wix: bắt click TRƯỚC khi Wix xử lý
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { log('click ignored (modifier key): ' + href); return; }
      if (a.target && a.target !== '_self') { log('click ignored (target=' + a.target + '): ' + href); return; }
      if (a.hasAttribute('download')) { log('click ignored (download): ' + href); return; }
      let url;
      try { url = new URL(a.href, location.href); } catch (err) { log('click ignored (bad url): ' + href); return; }
      if (url.origin !== location.origin) { log('click ignored (external): ' + href); return; }
      if (url.pathname === location.pathname && url.search === location.search) { log('click ignored (same page): ' + href); return; }
      log('click on link: ' + href);
      show('click');
    }, true);

    // Link bấm trong khung HTML (iframe): nhận tin nhắn từ khung
    addEventListener('message', e => {
      if (!e.data || e.data.type !== 'page-loader-show') return;
      log('message from iframe');
      show('iframe-message');
      savePending();
    });

    // Trang sắp bị thay thế hoàn toàn (tải lại / chuyển trang kiểu cũ)
    addEventListener('beforeunload', () => {
      show('beforeunload');
      savePending();
      navigated = true;
      clearTimeout(navTimer);
    });

    // Back/Forward: trình duyệt khôi phục trang cũ từ bộ nhớ
    addEventListener('pageshow', e => {
      if (!e.persisted) return;
      log('restored from back/forward cache');
      try { sessionStorage.removeItem('pl-pending'); } catch (err) {}
      clearAll();
      if (anim) { anim.cancel(); anim = null; }
      active = false;
      lastUrl = location.pathname + location.search;
      navId++;
      show('bfcache');
      navigated = true;
      clearTimeout(navTimer);
      setTimeout(() => hide('bfcache-done'), MIN_SHOW);
    });

    // Trang vừa tải lại từ lần chuyển trước => tiếp tục liền mạch số %, vị trí ảnh, màu nền và thời gian
    let pend = null;
    try {
      const raw = sessionStorage.getItem('pl-pending');
      sessionStorage.removeItem('pl-pending');
      if (raw) pend = raw.charAt(0) === '{' ? JSON.parse(raw) : { t: parseInt(raw, 10), p: 0 };
    } catch (e) {}
    if (pend && pend.t && Date.now() - pend.t < 15000) {
      log('resuming after full page load, from ' + Math.round(pend.p || 0) + '%');
      const motion = (typeof pend.x === 'number' && typeof pend.y === 'number' && typeof pend.a === 'number')
        ? { x: pend.x, y: pend.y, a: pend.a, h: pend.h } : null;
      show('resume', Math.min(pend.p || 0, 90), motion);
      startTime = pend.t;
      navigated = true;
      clearTimeout(navTimer);
      waitForReady();
    }
  }

  if (!customElements.get('page-loader')) {
    customElements.define('page-loader', class extends HTMLElement {
      connectedCallback() { init(); }
    });
  } else {
    log('WARNING: page-loader already defined by another script');
  }
})();
