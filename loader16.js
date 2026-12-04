(function () {
  const VERSION = 'loader16';
  const DEBUG = false;           // bật true để xem log trong Console (F12)
  const log = (...a) => { if (DEBUG) console.log('[loader]', ...a); };

  // ---------- Loại trừ nút (không hiện loading khi bấm vào các phần tử này) ----------
  const IGNORE_SELECTORS = ['#comp-mvp4nei2'];
  const IGNORE_TEXTS = ['contact'];
  // Nút ngôn ngữ là ảnh: EN filled, EN outline, VI filled, VI outline
  const IGNORE_IMAGES = [
    '40e6f9_32650e545b744aa687cf8f0612d99308',
    '40e6f9_ad69992a53e246f68918f3feb2cb893b',
    '40e6f9_7d0d0585fb204fa088658efbe9eaac93',
    '40e6f9_f07d0a054a854a58b7f9863e3b4ff950'
  ];
  const IGNORE_WINDOW = 4000;    // ms bỏ qua sau khi bấm nút loại trừ
  const SKIP_CHAIN = 3000;       // ms gia hạn thêm mỗi lần một sự kiện bị chặn

  // ---------- Thiết kế ----------
  const BASE_WIDTH = 1920;
  const TITLE = 'loading';
  const FONT_TITLE = 'PL Antipasto Thin';
  const FONT_PERCENT = 'PL Antipasto ExtraLight';
  const FONT_GENERIC = '"Helvetica Neue",Helvetica,Arial,sans-serif';
  const FONT_THIN_B64 = '/* DÁN LẠI chuỗi base64 cũ của bạn (font Thin) */';
  const FONT_EXTRA_B64 = '/* DÁN LẠI chuỗi base64 cũ của bạn (font ExtraLight) */';
  const FONT_WAIT = 1200;        // ms chờ font tải tối đa trước khi hiện chữ
  const TITLE_SIZE = 300;
  const TITLE_TOP = 150;
  const TITLE_LEFT = 50;
  const PERCENT_SIZE = 130;
  const PERCENT_RIGHT = 50;
  const PERCENT_BOTTOM = 80;
  const DOT_JUMP = 70;
  const DOT_CYCLE = 1.6;
  const IMAGE_URL = 'https://static.wixstatic.com/media/40e6f9_c1b1ea9ea2754ebfbeaaf2c5b3ed0343~mv2.jpg';
  const IMAGE_SIZE = 200;
  const IMAGE_SPEED = 420;
  const HUE_SPEED = 24;
  const BG_SAT = 100;
  const BG_LIGHT = 55;

  // ---------- Thời gian ----------
  const MIN_SHOW = 700;
  const HOLD_100 = 250;
  const QUIET_TIME = 500;
  const NO_CHANGE_WAIT = 2500;
  const NAV_TIMEOUT = 3000;
  const MAX_WAIT = 10000;
  const SLIDE_TIME = 800;

  function init() {
    if (window.__pageLoaderInit) return;
    window.__pageLoaderInit = true;

    // ---------- Loại trừ nút ----------
    let skipUntil = 0;
    const skipping = () => Date.now() < skipUntil;
    // Giống skipping() nhưng nếu đang bỏ qua thì gia hạn thêm (cho chuỗi sự kiện chuyển ngôn ngữ)
    const suppressed = (what) => {
      if (!skipping()) return false;
      skipUntil = Math.max(skipUntil, Date.now() + SKIP_CHAIN);
      log('suppressed:', what);
      return true;
    };
    document.addEventListener('click', e => {
      const t = e.target;
      if (!t || !t.closest) return;
      let hit = false, how = '';

      for (let i = 0; i < IGNORE_SELECTORS.length && !hit; i++) {
        try { if (t.closest(IGNORE_SELECTORS[i])) { hit = true; how = 'selector'; } } catch (err) {}
      }

      if (!hit) {
        let el = t;
        for (let n = 0; el && el !== document.body && n < 5 && !hit; n++, el = el.parentElement) {
          const txt = (el.textContent || '').trim().toLowerCase();
          if (txt && IGNORE_TEXTS.some(s => s.trim().toLowerCase() === txt)) { hit = true; how = 'text'; }
        }
      }

      // Khớp theo file ảnh: mọi phần tử tại điểm bấm (img hoặc background-image)
      // + mọi ảnh nằm trong các lớp cha của chỗ bấm (phòng khi ảnh bị pointer-events:none)
      if (!hit) {
        const hasIgn = s => !!s && IGNORE_IMAGES.some(k => s.indexOf(k) !== -1);
        const els = (document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : [])
          .concat(e.composedPath ? e.composedPath() : []);
        for (let i = 0; i < els.length && !hit; i++) {
          const el = els[i];
          if (!el || el.nodeType !== 1) continue;
          if (el.tagName === 'IMG' && hasIgn(el.currentSrc || el.src)) { hit = true; how = 'img-point'; break; }
          try { if (hasIgn(getComputedStyle(el).backgroundImage)) { hit = true; how = 'bg-point'; } } catch (err) {}
        }
        if (!hit) {
          let el = t;
          for (let n = 0; el && el !== document.body && n < 4 && !hit; n++, el = el.parentElement) {
            const imgs = el.tagName === 'IMG' ? [el] : Array.from(el.querySelectorAll('img'));
            if (imgs.some(im => hasIgn(im.currentSrc || im.src))) { hit = true; how = 'img-parent'; }
          }
        }
      }

      log('click', t, 'hit=' + hit, how);
      if (hit) skipUntil = Date.now() + IGNORE_WINDOW;
    }, true);

    // ---------- Dựng màn loading ----------
    const jump = 'translateY(calc(var(--s,1) * -' + DOT_JUMP + 'px))';
    const rest = 'translateY(0)';
    const style = document.createElement('style');
    style.textContent =
      '@font-face{font-family:"' + FONT_TITLE + '";font-weight:100;font-style:normal;font-display:block;' +
      'src:url(data:font/woff;base64,' + FONT_THIN_B64 + ') format("woff")}' +
      '@font-face{font-family:"' + FONT_PERCENT + '";font-weight:200;font-style:normal;font-display:block;' +
      'src:url(data:font/woff;base64,' + FONT_EXTRA_B64 + ') format("woff")}' +
      '.pl-ov{position:fixed;top:0;left:0;width:100vw;height:100vh;display:none;overflow:hidden;' +
      'z-index:2147483646;will-change:transform}' +
      '.pl-nofont .pl-title,.pl-nofont .pl-percent{opacity:0}' +
      '.pl-img{position:absolute;top:0;left:0;width:calc(var(--s,1) * ' + IMAGE_SIZE + 'px);' +
      'height:calc(var(--s,1) * ' + IMAGE_SIZE + 'px);object-fit:cover;will-change:transform}' +
      '.pl-title,.pl-percent{position:absolute;color:#fff;mix-blend-mode:difference;line-height:1;white-space:nowrap}' +
      '.pl-title{left:calc(var(--s,1) * ' + TITLE_LEFT + 'px);top:calc(var(--s,1) * ' + TITLE_TOP + 'px);' +
      'font-family:"' + FONT_TITLE + '",' + FONT_GENERIC + ';' +
      'font-size:calc(var(--s,1) * ' + TITLE_SIZE + 'px);font-weight:100}' +
      '.pl-percent{right:calc(var(--s,1) * ' + PERCENT_RIGHT + 'px);bottom:calc(var(--s,1) * ' + PERCENT_BOTTOM + 'px);' +
      'font-family:"' + FONT_PERCENT + '",' + FONT_GENERIC + ';' +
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
    overlay.className = 'pl-ov pl-nofont';   // chữ ẩn cho tới khi font tải xong
    overlay.innerHTML =
      '<img class="pl-img" alt="" src="' + IMAGE_URL + '">' +
      '<div class="pl-title">' + TITLE +
        '<span class="pl-dot pl-d1">.</span><span class="pl-dot pl-d2">.</span><span class="pl-dot pl-d3">.</span></div>' +
      '<div class="pl-percent">0%</div>';
    document.documentElement.appendChild(overlay);
    const imgEl = overlay.querySelector('.pl-img');
    const percentEl = overlay.querySelector('.pl-percent');

    try { const pre = new Image(); pre.src = IMAGE_URL; } catch (e) {}

    // Tải font và chỉ hiện chữ khi font sẵn sàng (hoặc hết FONT_WAIT) => không còn nháy đổi font
    const revealText = () => overlay.classList.remove('pl-nofont');
    try {
      if (document.fonts && document.fonts.load) {
        Promise.all([
          document.fonts.load('100 100px "' + FONT_TITLE + '"', 'loading.'),
          document.fonts.load('200 100px "' + FONT_PERCENT + '"', '0123456789%')
        ]).then(revealText, revealText);
        setTimeout(revealText, FONT_WAIT);
      } else {
        revealText();
      }
    } catch (e) { revealText(); }

    const scale = () => innerWidth / BASE_WIDTH;
    const setScale = () => overlay.style.setProperty('--s', String(scale()));
    setScale();
    addEventListener('resize', setScale);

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
    let active = false, navigated = false, startTime = 0, navId = 0, anim = null;
    let observer = null, maxTimer = null, quietTimer = null, navTimer = null, fallbackTimer = null;
    let lastUrl = location.pathname + location.search;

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
      if (skipping()) { log('show blocked:', why); return; }
      if (active) return;
      log('show:', why);

      active = true;
      navigated = false;
      startTime = Date.now();
      if (anim) { anim.cancel(); anim = null; }
      if (!overlay.isConnected) document.documentElement.appendChild(overlay);
      setScale();
      startPct(fromPct);
      initMotion(motion);
      paint();
      overlay.style.display = 'block';
      startLoop();
      clearTimeout(maxTimer);
      maxTimer = setTimeout(() => { hide('max'); }, MAX_WAIT);
      clearTimeout(navTimer);
      navTimer = setTimeout(() => {
        if (!navigated) {
          try { sessionStorage.removeItem('pl-pending'); } catch (e) {}
          hide('no-nav');
        }
      }, NAV_TIMEOUT);
    };

    const hide = (why) => {
      if (!active) return;
      log('hide:', why);

      active = false;
      clearAll();
      clearInterval(pctTimer);
      setPct(100);
      setTimeout(() => {
        if (active) return;
        const mine = overlay.animate(
          [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
          { duration: SLIDE_TIME, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'forwards' }
        );
        anim = mine;
        mine.onfinish = () => {
          if (!active && anim === mine) { overlay.style.display = 'none'; stopLoop(); }
        };
      }, HOLD_100);
    };

    const finish = (id) => {
      if (id !== navId) return;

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
      fallbackTimer = setTimeout(() => { finish(id); }, NO_CHANGE_WAIT);
      observer = new MutationObserver((muts) => {
        if (muts.every(m => overlay.contains(m.target))) return;
        clearTimeout(fallbackTimer);
        clearTimeout(quietTimer);
        quietTimer = setTimeout(() => finish(id), QUIET_TIME);
      });
      observer.observe(document.body, { childList: true, subtree: true });
    };

    const checkUrl = (src) => {
      if (!overlay.isConnected) {
        document.documentElement.appendChild(overlay);
      }
      const now = location.pathname + location.search;
      if (now === lastUrl) return;

      lastUrl = now;
      if (suppressed('url-change ' + src)) return;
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
    addEventListener('popstate', () => { checkUrl('popstate'); });
    setInterval(() => checkUrl('poll'), 50);

    // Link thường trong Wix: bắt click TRƯỚC khi Wix xử lý
    document.addEventListener('click', e => {
      if (skipping()) return;
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
      if (a.target && a.target !== '_self') { return; }
      if (a.hasAttribute('download')) { return; }
      let url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin) { return; }
      if (url.pathname === location.pathname && url.search === location.search) { return; }

      show('click');
    }, true);

    // Link bấm trong khung HTML (iframe): nhận tin nhắn từ khung
    addEventListener('message', e => {
      if (!e.data || e.data.type !== 'page-loader-show') return;
      if (skipping()) return;

      show('iframe-message');
      savePending();
    });

    // Trang sắp bị thay thế hoàn toàn (tải lại / chuyển trang kiểu cũ)
    addEventListener('beforeunload', () => {
      if (suppressed('beforeunload')) return;
      show('beforeunload');
      savePending();
      navigated = true;
      clearTimeout(navTimer);
    });

    // Back/Forward: trình duyệt khôi phục trang cũ từ bộ nhớ
    addEventListener('pageshow', e => {
      if (!e.persisted) return;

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

    // Trang vừa tải lại từ lần chuyển trước => tiếp tục liền mạch
    let pend = null;
    try {
      const raw = sessionStorage.getItem('pl-pending');
      sessionStorage.removeItem('pl-pending');
      if (raw) pend = raw.charAt(0) === '{' ? JSON.parse(raw) : { t: parseInt(raw, 10), p: 0 };
    } catch (e) {}
    if (pend && pend.t && Date.now() - pend.t < 15000) {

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
  }
})();
