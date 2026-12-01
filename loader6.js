(function () {
  const VERSION = 'loader6';

  // ---------- Thiết kế màn loading ----------
  const BG = '#f20808';          // màu nền
  const TEXT_COLOR = '#00e5e5';  // màu chữ
  const TITLE = 'loading...';    // chữ lớn bên trái
  const TITLE_SIZE = '11vw';     // cỡ chữ lớn
  const PERCENT_SIZE = '6vw';    // cỡ số phần trăm
  const IMAGE_URL = '';          // link ảnh (https). Để trống = vẽ ô vuông đen có chữ X
  const IMAGE_SIZE = '10vw';     // kích thước ảnh
  const FONT = '';               // để trống = tự lấy font từ tiêu đề (h1/h2) của trang

  // ---------- Thời gian ----------
  const MIN_SHOW = 700;          // hiện tối thiểu (ms)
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
    const style = document.createElement('style');
    style.textContent =
      '.pl-ov{position:fixed;top:0;left:0;width:100vw;height:100vh;display:none;overflow:hidden;' +
      'background:' + BG + ';color:' + TEXT_COLOR + ';z-index:2147483646;will-change:transform}' +
      '.pl-title{position:absolute;left:3vw;top:30vh;transform:translateY(-50%);' +
      'font-size:' + TITLE_SIZE + ';line-height:1;white-space:nowrap}' +
      '.pl-percent{position:absolute;right:2.5vw;top:50vh;transform:translateY(-50%);' +
      'font-size:' + PERCENT_SIZE + ';line-height:1}' +
      '.pl-img{position:absolute;right:13.5vw;top:10vh;width:' + IMAGE_SIZE + ';height:' + IMAGE_SIZE + '}' +
      '.pl-img img,.pl-img svg{width:100%;height:100%;display:block;object-fit:cover}';
    document.documentElement.appendChild(style);

    const overlay = document.createElement('div');
    overlay.className = 'pl-ov';
    const imgHtml = IMAGE_URL
      ? '<img src="' + IMAGE_URL + '" alt="">'
      : '<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#050a14"/>' +
        '<path d="M22 24 L78 76 M78 24 L22 76" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
    overlay.innerHTML =
      '<div class="pl-title"></div><div class="pl-percent">0%</div><div class="pl-img">' + imgHtml + '</div>';
    overlay.querySelector('.pl-title').textContent = TITLE;
    document.documentElement.appendChild(overlay);
    const percentEl = overlay.querySelector('.pl-percent');

    // Lấy font từ tiêu đề của trang (nhớ lại để dùng cho trang sau)
    const applyFont = () => {
      let f = FONT;
      if (!f) {
        try {
          const h = document.querySelector('h1, h2');
          if (h) { f = getComputedStyle(h).fontFamily; sessionStorage.setItem('pl-font', f); }
          else f = sessionStorage.getItem('pl-font') || '';
        } catch (e) {}
      }
      overlay.style.fontFamily = f || 'sans-serif';
    };

    // Số phần trăm chạy dần lên khoảng 92%, rồi nhảy 100% khi trang xong
    let pct = 0, pctTimer = null;
    const setPct = (v) => { pct = v; percentEl.textContent = Math.round(v) + '%'; };
    const startPct = () => {
      clearInterval(pctTimer);
      setPct(0);
      pctTimer = setInterval(() => setPct(pct + (92 - pct) * 0.06), 50);
    };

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

    const show = (why) => {
      if (active) return;
      log('SHOW (' + (why || '?') + ')');
      active = true;
      navigated = false;
      startTime = Date.now();
      if (anim) { anim.cancel(); anim = null; }
      if (!overlay.isConnected) document.documentElement.appendChild(overlay);
      applyFont();
      startPct();
      overlay.style.display = 'block';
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
          if (!active && anim === mine) { overlay.style.display = 'none'; log('slide finished'); }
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
        // bỏ qua thay đổi do chính màn loading gây ra (số % chạy)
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
      try { sessionStorage.setItem('pl-pending', String(Date.now())); } catch (err) {}
      show('iframe-message');
    });

    // Trang sắp bị thay thế hoàn toàn (tải lại / chuyển trang kiểu cũ)
    addEventListener('beforeunload', () => {
      try { sessionStorage.setItem('pl-pending', String(Date.now())); } catch (err) {}
      show('beforeunload');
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

    // Trang vừa tải lại từ lần chuyển trước: hiện loading tiếp và trượt lên khi xong
    let pending = 0;
    try {
      pending = parseInt(sessionStorage.getItem('pl-pending') || '0', 10);
      sessionStorage.removeItem('pl-pending');
    } catch (e) {}
    if (pending && Date.now() - pending < 15000) {
      log('resuming after full page load');
      show('resume');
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
