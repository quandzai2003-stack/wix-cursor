class NeonCursor extends HTMLElement {
  connectedCallback() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.__neonCursor) return;
    window.__neonCursor = true;

    const SIZE_RATIO = 0.042; // kích thước = 4.2% chiều rộng màn hình
    const MIN_SIZE = 48;      // nhỏ nhất (px)
    const MAX_SIZE = 160;     // lớn nhất (px)
    const STIFFNESS = 0.08;
    const DAMPING = 0.82;
    const HUE_SPEED = 0.4;

    let size = 64;
    const calcSize = () => {
      size = Math.round(Math.min(MAX_SIZE, Math.max(MIN_SIZE, innerWidth * SIZE_RATIO)));
      if (this._ball) {
        this._ball.style.width = size + 'px';
        this._ball.style.height = size + 'px';
      }
    };

    const style = document.createElement('style');
    style.textContent = '*, *::before, *::after { cursor: none !important; }';
    document.head.appendChild(style);
    this._style = style;

    const ball = document.createElement('div');
    Object.assign(ball.style, {
      position: 'fixed', top: '0', left: '0',
      borderRadius: '50%',
      background: '#0ff',
      pointerEvents: 'none',
      zIndex: '2147483647',
      willChange: 'transform',
      opacity: '0'
    });
    document.body.appendChild(ball);
    this._ball = ball;
    calcSize();

    let mx = innerWidth / 2, my = innerHeight / 2;
    let x = mx, y = my, vx = 0, vy = 0, hue = 0, shown = false;

    this._resize = calcSize;
    this._move = e => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; x = mx; y = my; vx = 0; vy = 0; ball.style.opacity = '1'; }
    };
    this._leave = () => { ball.style.opacity = '0'; shown = false; };
    // Khi chuột vào khung iframe thì tắt hình tròn ngoài
    this._over = e => {
      if (e.target && e.target.tagName === 'IFRAME') { ball.style.opacity = '0'; shown = false; }
    };
    addEventListener('resize', this._resize);
    addEventListener('mousemove', this._move);
    document.addEventListener('mouseover', this._over);
    document.documentElement.addEventListener('mouseleave', this._leave);

    const tick = () => {
      vx = (vx + (mx - x) * STIFFNESS) * DAMPING;
      vy = (vy + (my - y) * STIFFNESS) * DAMPING;
      x += vx;
      y += vy;
      hue = (hue + HUE_SPEED) % 360;
      ball.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`;
      ball.style.background = `hsl(${hue}, 100%, 55%)`;
      this._raf = requestAnimationFrame(tick);
    };
    tick();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    removeEventListener('resize', this._resize);
    removeEventListener('mousemove', this._move);
    document.removeEventListener('mouseover', this._over);
    document.documentElement.removeEventListener('mouseleave', this._leave);
    if (this._ball) this._ball.remove();
    if (this._style) this._style.remove();
    window.__neonCursor = false;
  }
}
customElements.define('neon-cursor', NeonCursor);
