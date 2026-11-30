class NeonCursor extends HTMLElement {
  connectedCallback() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.__neonCursor) return;
    window.__neonCursor = true;

    const SIZE = 64;          // đường kính hình tròn (px)
    const STIFFNESS = 0.08;   // lực kéo về chuột (lớn = bám nhanh)
    const DAMPING = 0.82;     // ma sát (nhỏ = trượt xa, quán tính nhiều)
    const HUE_SPEED = 1.5;    // tốc độ đổi màu

    // Ẩn con trỏ thật
    const style = document.createElement('style');
    style.textContent = '*, *::before, *::after { cursor: none !important; }';
    document.head.appendChild(style);
    this._style = style;

    // Hình tròn đặc, không viền, không glow
    const ball = document.createElement('div');
    Object.assign(ball.style, {
      position: 'fixed', top: '0', left: '0',
      width: SIZE + 'px', height: SIZE + 'px',
      borderRadius: '50%',
      background: '#0ff',
      pointerEvents: 'none',
      zIndex: '2147483647',
      willChange: 'transform',
      opacity: '0'
    });
    document.body.appendChild(ball);
    this._ball = ball;

    let mx = innerWidth / 2, my = innerHeight / 2;
    let x = mx, y = my, vx = 0, vy = 0, hue = 0, shown = false;

    this._move = e => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; x = mx; y = my; ball.style.opacity = '1'; }
    };
    this._leave = () => { ball.style.opacity = '0'; shown = false; };
    addEventListener('mousemove', this._move);
    document.documentElement.addEventListener('mouseleave', this._leave);

    const tick = () => {
      // Gia tốc tỉ lệ với khoảng cách + ma sát => quán tính
      vx = (vx + (mx - x) * STIFFNESS) * DAMPING;
      vy = (vy + (my - y) * STIFFNESS) * DAMPING;
      x += vx;
      y += vy;

      hue = (hue + HUE_SPEED) % 360;
      ball.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px)`;
      ball.style.background = `hsl(${hue}, 100%, 55%)`;

      this._raf = requestAnimationFrame(tick);
    };
    tick();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    removeEventListener('mousemove', this._move);
    document.documentElement.removeEventListener('mouseleave', this._leave);
    if (this._ball) this._ball.remove();
    if (this._style) this._style.remove();
    window.__neonCursor = false;
  }
}
customElements.define('neon-cursor', NeonCursor);
