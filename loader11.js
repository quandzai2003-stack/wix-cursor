(function () {
  const VERSION = 'loader13';

  // ---------- Thiết kế (px tính theo màn hình rộng BASE_WIDTH, tự scale theo màn hình thật) ----------
  const BASE_WIDTH = 1920;
  const TITLE = 'loading';
  // Font đã nhúng thẳng vào code (base64) ở cuối file, đặt tên riêng để không đụng font của Wix
  const FONT_TITLE = 'PL Antipasto Thin';       // chữ "loading"
  const FONT_PERCENT = 'PL Antipasto ExtraLight'; // số %
  const FONT_GENERIC = '"Helvetica Neue",Helvetica,Arial,sans-serif'; // font dự phòng an toàn
  const FONT_THIN_B64 = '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';
  const FONT_EXTRA_B64 = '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';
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
  const COVER_REVEAL_DELAY = 120; // trang mới tải lại hẳn: phủ 100% rồi chờ chừng này (ms) cho trang vẽ xong mới trượt lên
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
      // Font nhúng trực tiếp (chỉ chứa các ký tự cần dùng: "loading." và "0123456789%")
      '@font-face{font-family:"' + FONT_TITLE + '";font-weight:100;font-style:normal;font-display:block;' +
      'src:url(data:font/woff;base64,' + FONT_THIN_B64 + ') format("woff")}' +
      '@font-face{font-family:"' + FONT_PERCENT + '";font-weight:200;font-style:normal;font-display:block;' +
      'src:url(data:font/woff;base64,' + FONT_EXTRA_B64 + ') format("woff")}' +
      '.pl-ov{position:fixed;top:0;left:0;width:100vw;height:100vh;display:none;overflow:hidden;' +
      'z-index:2147483646;will-change:transform}' +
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
    overlay.className = 'pl-ov';
    overlay.innerHTML =
      '<img class="pl-img" alt="" src="' + IMAGE_URL + '">' +
      '<div class="pl-title">' + TITLE +
        '<span class="pl-dot pl-d1">.</span><span class="pl-dot pl-d2">.</span><span class="pl-dot pl-d3">.</span></div>' +
      '<div class="pl-percent">0%</div>';
    document.documentElement.appendChild(overlay);
    const imgEl = overlay.querySelector('.pl-img');
    const percentEl = overlay.querySelector('.pl-percent');

    // Tải trước ảnh để lần hiện sau có sẵn trong bộ nhớ đệm
    try { const pre = new Image(); pre.src = IMAGE_URL; } catch (e) {}

    // Tải trước font nhúng để lần hiện đầu tiên không bị nháy font
    try {
      if (document.fonts && document.fonts.load) {
        document.fonts.load('100 100px "' + FONT_TITLE + '"', 'loading.')
          .then(() => log('font title ready'), () => log('font title FAILED'));
        document.fonts.load('200 100px "' + FONT_PERCENT + '"', '0123456789%')
          .then(() => log('font percent ready'), () => log('font percent FAILED'));
      }
    } catch (e) {}

    // Tỉ lệ theo chiều rộng màn hình
    const scale = () => innerWidth / BASE_WIDTH;
    const setScale = () => overlay.style.setProperty('--s', String(scale()));
    setScale();
    addEventListener('resize', setScale);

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
      const hold = pct >= 100 ? 0 : HOLD_100; // đã 100% sẵn thì trượt lên luôn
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
      }, hold);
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

    // Link thường trong Wix: bắt click TRƯỚC khi Wix xử lý, hiện loading ngay, để Wix chuyển trang bình thường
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
    });

    // Trang sắp bị thay thế hoàn toàn: nhớ màu nền + vị trí ảnh để trang mới phủ lại ngay (100%) rồi trượt lên
    addEventListener('beforeunload', () => {
      show('beforeunload');
      try {
        sessionStorage.setItem('pl-cover', JSON.stringify({
          s: Date.now(), h: hue, x: ix / innerWidth, y: iy / innerHeight, a: ang
        }));
      } catch (e) {}
      navigated = true;
      clearTimeout(navTimer);
    });

    // Back/Forward: trình duyệt khôi phục trang cũ từ bộ nhớ
    addEventListener('pageshow', e => {
      if (!e.persisted) return;
      log('restored from back/forward cache');
      try { sessionStorage.removeItem('pl-cover'); } catch (err) {}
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

    // Trang đích vừa tải lại hẳn: không chạy loading lại, chỉ phủ ngay ở 100% (nền đổi màu tính tiếp theo thời gian trôi,
    // ảnh giữ vị trí cũ) rồi trượt lên ngay khi trang vẽ xong
    let cover = null;
    try {
      const raw = sessionStorage.getItem('pl-cover');
      sessionStorage.removeItem('pl-cover');
      if (raw) cover = JSON.parse(raw);
    } catch (e) {}
    if (cover && cover.s && Date.now() - cover.s < 15000) {
      log('arrived after full reload -> cover 100% then slide up');
      const elapsed = (Date.now() - cover.s) / 1000;
      const motion = (typeof cover.x === 'number' && typeof cover.y === 'number' && typeof cover.a === 'number')
        ? { x: cover.x, y: cover.y, a: cover.a, h: typeof cover.h === 'number' ? (cover.h + HUE_SPEED * elapsed) % 360 : undefined }
        : null;
      show('cover', 100, motion);
      clearInterval(pctTimer);
      setPct(100);
      navigated = true;
      clearTimeout(navTimer);
      const id = ++navId;
      setTimeout(() => {
        Promise.all([imagesReady(), document.fonts ? document.fonts.ready : null]).then(() => {
          requestAnimationFrame(() => requestAnimationFrame(() => { if (id === navId) hide('cover-reveal'); }));
        });
      }, COVER_REVEAL_DELAY);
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
