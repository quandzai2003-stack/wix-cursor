class NeonCursor extends HTMLElement {
  connectedCallback() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.__neonCursor) return;
    window.__neonCursor = true;

    const SIZE_RATIO = 0.042; // đường kính = 4.2% chiều rộng màn hình
    const MIN_SIZE = 48;      // nhỏ nhất (px)
    const MAX_SIZE = 200;     // lớn nhất (px)
    const STIFFNESS = 0.08;   // lực kéo về chuột (lớn = bám nhanh)
    const DAMPING = 0.82;     // ma sát (nhỏ = trượt xa, quán tính nhiều)
    const HUE_SPEED = 0.4;    // tốc độ đổi màu

    // ---- Hiệu ứng click ----
    const PRESS_SCALE = 0.5;      // nhấn chuột: thu nhỏ còn 50%
    const PRESS_STIFFNESS = 0.25; // lực khi thu nhỏ (lớn = co nhanh)
    const PRESS_DAMPING = 0.6;    // ma sát khi thu nhỏ (gần như không nảy)
    const BOUNCE_STIFFNESS = 0.2; // lực khi nhả chuột (lớn = nảy nhanh)
    const BOUNCE_DAMPING = 0.78;  // ma sát khi nhả (nhỏ = nảy nhiều lần hơn, lớn = ít nảy)

    // ---- Giữ chuột lâu: tiếp tục thu nhỏ tới khi biến mất ----
    const HOLD_PAUSE = 250;   // giữ ở mức 50% chừng này (ms) rồi mới tiếp tục co
    const VANISH_TIME = 2500; // tổng thời gian từ lúc nhấn tới lúc biến mất hẳn (ms)

    let size = 64;
    const calcSize = () => {
      size = Math.round(Math.min(MAX_SIZE, Math.max(MIN_SIZE, innerWidth * SIZE_RATIO)));
      if (this._ball) {
        this._ball.style.width = size + 'px';
        this._ball.style.height = size + 'px';
      }
    };

    // Ẩn con trỏ thật
    const style = document.createElement('style');
    style.textContent = '*, *::before, *::after { cursor: none !important; }';
    document.head.appendChild(style);
    this._style = style;

    // Hình tròn đặc, không viền, không glow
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
    let pressed = false, pressStart = 0, scale = 1, vs = 0; // scale chạy bằng lò xo => nảy bouncy khi nhả chuột

    this._resize = calcSize;
    this._move = e => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; x = mx; y = my; ball.style.opacity = '1'; }
    };
    this._leave = () => { ball.style.opacity = '0'; shown = false; pressed = false; };
    this._down = e => { if (e.button === 0) { pressed = true; pressStart = performance.now(); } };
    this._up = e => { if (e.button === 0) pressed = false; };
    this._blur = () => { pressed = false; };
    addEventListener('resize', this._resize);
    addEventListener('mousemove', this._move);
    addEventListener('mousedown', this._down, true);
    addEventListener('mouseup', this._up, true);
    addEventListener('blur', this._blur);
    document.documentElement.addEventListener('mouseleave', this._leave);

    const tick = () => {
      // Gia tốc tỉ lệ với khoảng cách + ma sát => quán tính
      vx = (vx + (mx - x) * STIFFNESS) * DAMPING;
      vy = (vy + (my - y) * STIFFNESS) * DAMPING;
      x += vx;
      y += vy;

      // Lò xo cho kích thước: nhấn => về 50%, giữ lâu => co dần tới 0, nhả => về 100% và vọt quá rồi nảy lại
      let target = 1;
      if (pressed) {
        const held = performance.now() - pressStart;
        const k2 = Math.min(1, Math.max(0, (held - HOLD_PAUSE) / (VANISH_TIME - HOLD_PAUSE)));
        target = PRESS_SCALE * (1 - k2);
      }
      const k = pressed ? PRESS_STIFFNESS : BOUNCE_STIFFNESS;
      const d = pressed ? PRESS_DAMPING : BOUNCE_DAMPING;
      vs = (vs + (target - scale) * k) * d;
      scale += vs;
      if (scale < 0) { scale = 0; vs = 0; }

      hue = (hue + HUE_SPEED) % 360;
      ball.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${scale})`;
      ball.style.background = `hsl(${hue}, 100%, 55%)`;

      this._raf = requestAnimationFrame(tick);
    };
    tick();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    removeEventListener('resize', this._resize);
    removeEventListener('mousemove', this._move);
    removeEventListener('mousedown', this._down, true);
    removeEventListener('mouseup', this._up, true);
    removeEventListener('blur', this._blur);
    document.documentElement.removeEventListener('mouseleave', this._leave);
    if (this._ball) this._ball.remove();
    if (this._style) this._style.remove();
    window.__neonCursor = false;
  }
}
customElements.define('neon-cursor', NeonCursor);
