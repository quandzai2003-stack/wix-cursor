class PageLoader extends HTMLElement {
  connectedCallback() {
    if (window.__pageLoader) return;
    window.__pageLoader = true;

    const BG = '#000';            // màu nền màn loading
    const TEXT_COLOR = '#fff';    // màu chữ
    const TEXT = 'LOADING';       // chữ hiển thị (để '' nếu không muốn chữ)
    const MIN_SHOW = 700;         // hiện tối thiểu (ms)
    const QUIET_TIME = 400;       // trang đích yên tĩnh bao lâu thì coi là xong (ms)
    const MAX_WAIT = 8000;        // tối đa chờ (ms), quá thì tự trượt lên
    const SLIDE_TIME = 800;       // thời gian trượt lên (ms)

    const overlay = document.createElement('div');
    Object.assign(overlay.style, {
      position: 'fixed', top: '0', left: '0', width: '100vw', height: '100vh',
      background: BG, color: TEXT_COLOR,
      display: 'none', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'monospace', fontSize: '14px', letterSpacing: '0.4em',
      zIndex: '2147483646', // thấp hơn hình tròn con trỏ một nấc, nên hình tròn vẫn hiện trên màn loading
      willChange: 'transform'
    });
    overlay.textContent = TEXT;
    document.body.appendChild(overlay);
    this._overlay = overlay;

    let active = false, startTime = 0, observer = null, maxTimer = null, quietTimer = null;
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

    const show = () => {
      if (active) return;
      active = true;
      startTime = Date.now();
      overlay.style.transition = 'none';
      overlay.style.transform = 'translateY(0)';
      overlay.style.display = 'flex';
      clearTimeout(maxTimer);
      maxTimer = setTimeout(hide, MAX_WAIT);
    };

    const hide = () => {
      if (!active) return;
      active = false;
      clearTimeout(maxTimer);
      clearTimeout(quietTimer);
      if (observer) { observer.disconnect(); observer = null; }
      overlay.style.transition = `transform ${SLIDE_TIME}ms cubic-bezier(0.76, 0, 0.24, 1)`;
      overlay.style.transform = 'translateY(-100%)';
      setTimeout(() => { if (!active) overlay.style.display = 'none'; }, SLIDE_TIME + 50);
    };

    const finish = () => {
      if (observer) { observer.disconnect(); observer = null; }
      const wait = Math.max(0, MIN_SHOW - (Date.now() - startTime));
      setTimeout(() => {
        Promise.all([imagesReady(), document.fonts ? document.fonts.ready : null]).then(hide);
      }, wait);
    };

    // Chờ trang đích dựng xong: nội dung ngừng thay đổi trong QUIET_TIME
    const waitForReady = () => {
      if (observer) observer.disconnect();
      clearTimeout(quietTimer);
      quietTimer = setTimeout(finish, QUIET_TIME);
      observer = new MutationObserver(() => {
        clearTimeout(quietTimer);
        quietTimer = setTimeout(finish, QUIET_TIME);
      });
      observer.observe(document.body, { childList: true, subtree: true });
    };

    // Phát hiện đổi trang (Wix dùng pushState)
    this._onNav = () => {
      const now = location.pathname + location.search;
      if (now === lastUrl) return;
      lastUrl = now;
      show();
      waitForReady();
    };
    this._origPush = history.pushState;
    const self = this;
    history.pushState = function () {
      const r = self._origPush.apply(this, arguments);
      self._onNav();
      return r;
    };
    addEventListener('popstate', this._onNav);

    // Bắt click vào link TRƯỚC khi Wix xử lý => hiện loading tức thì
    this._click = e => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      let url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      show();
    };
    document.addEventListener('click', this._click, true);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._click, true);
    removeEventListener('popstate', this._onNav);
    if (this._origPush) history.pushState = this._origPush;
    if (this._overlay) this._overlay.remove();
    window.__pageLoader = false;
  }
}
customElements.define('page-loader', PageLoader);
