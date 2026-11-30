(function () {
  const VERSION = 'loader5';
  const BG = '#000';            // màu nền màn loading
  const TEXT_COLOR = '#fff';    // màu chữ
  const TEXT = 'LOADING';       // chữ hiển thị ('' nếu không muốn)
  const MIN_SHOW = 700;         // hiện tối thiểu (ms)
  const QUIET_TIME = 500;       // trang đích yên tĩnh bao lâu thì coi là xong (ms)
  const NO_CHANGE_WAIT = 2500;  // nếu trang không thay đổi gì thì chờ tối đa (ms)
  const NAV_TIMEOUT = 3000;     // bấm mà không đổi trang thì tự tắt sau (ms)
  const MAX_WAIT = 10000;       // tối đa chờ tuyệt đối (ms)
  const SLIDE_TIME = 800;       // thời gian trượt lên (ms)
  const DEBUG = true;           // true = hiện bảng nhật ký xanh lá ở góc dưới trái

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

    const overlay = document.createElement('div');
    Object.assign(overlay.style, {
      position: 'fixed', top: '0', left: '0', width: '100vw', height: '100vh',
      background: BG, color: TEXT_COLOR,
      display: 'none', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'monospace', fontSize: '14px', letterSpacing: '0.4em',
      zIndex: '2147483646', willChange: 'transform'
    });
    overlay.textContent = TEXT;
    document.documentElement.appendChild(overlay); // gắn vào <html>, không phải <body>

    let active = false, navigated = false, startTime = 0, navId = 0, anim = null, removedLogged = false;
    let observer = null, maxTimer = null, quietTimer = null, navTimer = null, fallbackTimer = null;
    let lastUrl = location.pathname + location.search;

    const imagesReady = () => {
      const pending = Array.from(document.images).filter(img => {
        const r = img.getBoundingClientRect();
        const visible = r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
        return visible && !img.complete;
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
      overlay.style.display = 'flex';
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
      const mine = overlay.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
        { duration: SLIDE_TIME, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'forwards' }
      );
      anim = mine;
      mine.onfinish = () => {
        if (!active && anim === mine) { overlay.style.display = 'none'; log('slide finished'); }
      };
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
      observer = new MutationObserver(() => {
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

    // Theo dõi đổi URL (khi Wix chuyển trang "mượt")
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
      navigated = true;           // trang đang bị thay thật => không tự tắt sau 3 giây
      clearTimeout(navTimer);
    });

    // Back/Forward: trình duyệt khôi phục trang cũ từ bộ nhớ
    addEventListener('pageshow', e => {
      if (!e.persisted) return;
      log('restored from back/forward cache');
      try { sessionStorage.removeItem('pl-pending'); } catch (err) {}
      clearAll();
      if (anim) { anim.cancel(); anim = null; }
      active = false;                              // bỏ trạng thái cũ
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
