class NeonCursor extends HTMLElement {
  connectedCallback() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.__neonCursor) return;
    window.__neonCursor = true;

    const SIZE = 28, STIFFNESS = 0.08, DAMPING = 0.82, HUE_SPEED = 1.5;

    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'fixed', top: '0', left: '0',
      width: SIZE + 'px', height: SIZE + 'px',
      borderRadius: '50%', border: '2px solid #0ff',
      pointerEvents: 'none', zIndex: '2147483647',
      willChange: 'transform'
    });
    document.body.appendChild(el);
    this._el = el;

    let mx = innerWidth / 2, my = innerHeight / 2;
    let x = mx, y = my, vx = 0, vy = 0, hue = 0, hover = 1;

    this._move = e => { mx = e.clientX; my = e.clientY; };
    this._over = e => { if (e.target.closest && e.target.closest('a, button, [role="button"]')) hover = 1.8; };
    this._out = e => { if (e.target.closest && e.target.closest('a, button, [role="button"]')) hover = 1; };
    addEventListener('mousemove', this._move);
    document.addEventListener('mouseover', this._over);
    document.addEventListener('mouseout', this._out);

    const tick = () => {
      vx = (vx + (mx - x) * STIFFNESS) * DAMPING;
      vy = (vy + (my - y) * STIFFNESS) * DAMPING;
      x += vx; y += vy;
      const scale = hover * (1 + Math.min(Math.hypot(vx, vy) / 50, 0.6));
      hue = (hue + HUE_SPEED) % 360;
      const c = `hsl(${hue},100%,60%)`;
      el.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px) scale(${scale})`;
      el.style.borderColor = c;
      el.style.boxShadow = `0 0 8px ${c}, 0 0 20px ${c}, inset 0 0 8px ${c}`;
      this._raf = requestAnimationFrame(tick);
    };
    tick();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    removeEventListener('mousemove', this._move);
    document.removeEventListener('mouseover', this._over);
    document.removeEventListener('mouseout', this._out);
    if (this._el) this._el.remove();
    window.__neonCursor = false;
  }
}
customElements.define('neon-cursor', NeonCursor);