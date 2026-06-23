/**
 * 北京高中数学 - 交互式动画引擎
 * Math Animation Engine for Beijing High School Math
 */

if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    if (typeof r === 'number') r = { tl: r, tr: r, br: r, bl: r };
    this.beginPath();
    this.moveTo(x + r.tl, y);
    this.lineTo(x + w - r.tr, y);
    this.quadraticCurveTo(x + w, y, x + w, y + r.tr);
    this.lineTo(x + w, y + h - r.br);
    this.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
    this.lineTo(x + r.bl, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - r.bl);
    this.lineTo(x, y + r.tl);
    this.quadraticCurveTo(x, y, x + r.tl, y);
    this.closePath();
  };
}

class MathAnimations {

  static initAll() {
    MathAnimations.sineWave('anim-sine-wave');
    MathAnimations.quadraticFunction('anim-quadratic');
    MathAnimations.derivativeTangent('anim-derivative');
    MathAnimations.unitCircle('anim-unit-circle');
  }

  /**
   * 1. 正弦函数波形 + 单位圆联动
   */
  static sineWave(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 400;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    container.appendChild(canvas);

    let t = 0;
    let animId;

    const margin = { top: 20, right: 20, bottom: 30, left: 50 };
    const pw = width - margin.left - margin.right;
    const ph = height - margin.top - margin.bottom;

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= 8; i++) {
        const y = margin.top + (ph / 8) * i;
        ctx.beginPath(); ctx.moveTo(margin.left, y); ctx.lineTo(margin.left + pw, y); ctx.stroke();
        const x = margin.left + (pw / 8) * i;
        ctx.beginPath(); ctx.moveTo(x, margin.top); ctx.lineTo(x, margin.top + ph); ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1.5;
      const midY = margin.top + ph / 2;
      ctx.beginPath();
      ctx.moveTo(margin.left, midY); ctx.lineTo(margin.left + pw, midY);
      ctx.moveTo(margin.left, margin.top); ctx.lineTo(margin.left, margin.top + ph);
      ctx.stroke();

      // X labels
      ctx.fillStyle = '#6b7280';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      const labels = ['0', 'π/2', 'π', '3π/2', '2π', '5π/2', '3π', '7π/2', '4π'];
      for (let i = 0; i < 9; i++) {
        const x = margin.left + (pw / 8) * i;
        ctx.fillText(labels[i], x, midY + 18);
      }

      // Sine wave
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = 0; px <= pw; px++) {
        const x = (px / pw) * 4 * Math.PI;
        const y = Math.sin(x - t);
        const screenX = margin.left + px;
        const screenY = midY - y * (ph / 3);
        if (px === 0) ctx.moveTo(screenX, screenY);
        else ctx.lineTo(screenX, screenY);
      }
      ctx.stroke();

      // Cosine wave
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 3]);
      ctx.beginPath();
      for (let px = 0; px <= pw; px++) {
        const x = (px / pw) * 4 * Math.PI;
        const y = Math.cos(x - t);
        const screenX = margin.left + px;
        const screenY = midY - y * (ph / 3);
        if (px === 0) ctx.moveTo(screenX, screenY);
        else ctx.lineTo(screenX, screenY);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Legend
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(margin.left + pw - 150, margin.top + 5, 12, 12);
      ctx.fillStyle = '#1f2937';
      ctx.font = '12px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText('y = sin(x)', margin.left + pw - 133, margin.top + 15);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(margin.left + pw - 150, margin.top + 22, 12, 12);
      ctx.fillStyle = '#1f2937';
      ctx.fillText('y = cos(x)', margin.left + pw - 133, margin.top + 32);

      t += 0.02;
      if (t > 2 * Math.PI) t = 0;
      animId = requestAnimationFrame(draw);
    }

    draw();
    container._animId = animId;
  }

  /**
   * 2. 二次函数 - 参数 a,b,c 对图像的影响
   */
  static quadraticFunction(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 420;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    container.appendChild(canvas);

    // Controls
    const ctrlDiv = document.createElement('div');
    ctrlDiv.style.cssText = 'display:flex;gap:16px;flex-wrap:wrap;align-items:center;padding:10px 0;font-size:0.85rem;';
    ctrlDiv.innerHTML = `
      <label>a: <input type="range" id="q-a" min="-30" max="30" value="10" step="1" style="width:120px"> <span id="q-a-val">1.0</span></label>
      <label>b: <input type="range" id="q-b" min="-60" max="60" value="0" step="1" style="width:120px"> <span id="q-b-val">0</span></label>
      <label>c: <input type="range" id="q-c" min="-40" max="40" value="-10" step="1" style="width:120px"> <span id="q-c-val">-1</span></label>
    `;
    container.appendChild(ctrlDiv);

    const margin = { top: 20, right: 20, bottom: 35, left: 45 };
    const pw = width - margin.left - margin.right;
    const ph = height - margin.top - margin.bottom;

    function toScreenX(x) { return margin.left + (x + 5) / 10 * pw; }
    function toScreenY(y) { return margin.top + ph / 2 - y / 5 * (ph / 2); }

    function draw() {
      const a = parseInt(document.getElementById('q-a')?.value || 10) / 10;
      const b = parseInt(document.getElementById('q-b')?.value || 0) / 10;
      const c = parseInt(document.getElementById('q-c')?.value || -10) / 10;
      document.getElementById('q-a-val') && (document.getElementById('q-a-val').textContent = a);
      document.getElementById('q-b-val') && (document.getElementById('q-b-val').textContent = b);
      document.getElementById('q-c-val') && (document.getElementById('q-c-val').textContent = c);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 0.5;
      const ox = toScreenX(0);
      const oy = toScreenY(0);
      for (let i = -4; i <= 4; i++) {
        const y = oy + i * (ph / 2 / 5);
        ctx.beginPath(); ctx.moveTo(margin.left, y); ctx.lineTo(margin.left + pw, y); ctx.stroke();
        const x = ox + i * (pw / 10 * 0.5);
        ctx.beginPath(); ctx.moveTo(x, margin.top); ctx.lineTo(x, margin.top + ph); ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(margin.left, oy); ctx.lineTo(margin.left + pw, oy);
      ctx.moveTo(ox, margin.top); ctx.lineTo(ox, margin.top + ph);
      ctx.stroke();

      // Arrowheads
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.moveTo(margin.left + pw, oy); ctx.lineTo(margin.left + pw - 8, oy - 4); ctx.lineTo(margin.left + pw - 8, oy + 4); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ox, margin.top); ctx.lineTo(ox - 4, margin.top + 8); ctx.lineTo(ox + 4, margin.top + 8); ctx.fill();

      // Parabola y = ax^2 + bx + c
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = -0.5; px <= pw + 0.5; px++) {
        const x = ((px - margin.left) / pw) * 10 - 5;
        const y = a * x * x + b * x + c;
        const sx = margin.left + px;
        const sy = toScreenY(y);
        if (px === -0.5) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Axis of symmetry
      if (Math.abs(a) > 0.05) {
        const axisX = -b / (2 * a);
        const sx = toScreenX(axisX);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(sx, margin.top); ctx.lineTo(sx, margin.top + ph);
        ctx.stroke();
        ctx.setLineDash([]);

        // Vertex
        const vy = a * axisX * axisX + b * axisX + c;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(sx, toScreenY(vy), 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1f2937';
        ctx.font = '11px system-ui';
        ctx.fillText(`顶点(${axisX.toFixed(1)}, ${vy.toFixed(1)})`, sx + 8, toScreenY(vy) - 8);
      }

      // Formula display
      const eqStr = `y = ${a === 1 ? '' : a === -1 ? '-' : a}x² ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)}x ${c >= 0 ? '+ ' + c : '- ' + Math.abs(c)}`;
      const disc = b * b - 4 * a * c;
      ctx.fillStyle = '#1f2937';
      ctx.font = '13px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(eqStr, margin.left + 10, margin.top + 18);
      ctx.fillText(`Δ = b² - 4ac = ${disc.toFixed(2)}`, margin.left + 10, margin.top + 36);
    }

    document.getElementById('q-a')?.addEventListener('input', draw);
    document.getElementById('q-b')?.addEventListener('input', draw);
    document.getElementById('q-c')?.addEventListener('input', draw);
    draw();
  }

  /**
   * 3. 导数 — 切线随点滑动
   */
  static derivativeTangent(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 420;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    container.appendChild(canvas);

    const margin = { top: 20, right: 20, bottom: 30, left: 45 };
    const pw = width - margin.left - margin.right;
    const ph = height - margin.top - margin.bottom;
    let x0 = -1.5;
    let dx = 0.015;

    function f(x) { return Math.pow(x, 3) / 6 - x; }
    function fp(x) { return x * x / 2 - 1; }

    function toScreenX(x) { return margin.left + (x + 3) / 6 * pw; }
    function toScreenY(y) { return margin.top + ph / 2 - y / 3 * (ph / 2); }

    let animId;

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      const ox = toScreenX(0);
      const oy = toScreenY(0);

      // Grid
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 0.5;
      for (let i = -2; i <= 2; i++) {
        const y = oy + i * (ph / 2 / 3);
        ctx.beginPath(); ctx.moveTo(margin.left, y); ctx.lineTo(margin.left + pw, y); ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(margin.left, oy); ctx.lineTo(margin.left + pw, oy);
      ctx.moveTo(ox, margin.top); ctx.lineTo(ox, margin.top + ph);
      ctx.stroke();

      // Curve: f(x) = x^3/6 - x
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = 0; px <= pw; px++) {
        const x = (px / pw) * 6 - 3;
        const y = f(x);
        const sx = margin.left + px;
        const sy = toScreenY(y);
        if (px === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Tangent point
      const y0 = f(x0);
      const m = fp(x0);
      const sx = toScreenX(x0);
      const sy = toScreenY(y0);

      // Tangent line
      const x1 = x0 - 1.5;
      const y1 = y0 - m * 1.5;
      const x2 = x0 + 1.5;
      const y2 = y0 + m * 1.5;

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toScreenX(x1), toScreenY(y1));
      ctx.lineTo(toScreenX(x2), toScreenY(y2));
      ctx.stroke();

      // Point
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Info
      ctx.fillStyle = '#1f2937';
      ctx.font = '12px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(`f(x) = x³/6 − x`, margin.left + 10, margin.top + 15);
      ctx.fillText(`f'(${x0.toFixed(2)}) = ${m.toFixed(3)}`, margin.left + 10, margin.top + 32);

      x0 += dx;
      if (x0 > 2.5 || x0 < -2.5) dx = -dx;

      animId = requestAnimationFrame(draw);
    }

    draw();
    container._animId = animId;
  }

  /**
   * 4. 三角函数单位圆 (sin, cos, tan)
   */
  static unitCircle(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const size = 380;
    canvas.width = size * 2;
    canvas.height = size * 2;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    container.appendChild(canvas);

    let angle = 0;
    let animId;

    const cx = size / 2;
    const cy = size / 2;
    const r = 130;

    function draw() {
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, size, size);

      // Circle
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Axes
      ctx.strokeStyle = '#999';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx - r - 20, cy); ctx.lineTo(cx + r + 20, cy);
      ctx.moveTo(cx, cy - r - 20); ctx.lineTo(cx, cy + r + 20);
      ctx.stroke();
      ctx.setLineDash([]);

      const px = cx + r * Math.cos(angle);
      const py = cy - r * Math.sin(angle);

      // Radius line
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy); ctx.lineTo(px, py);
      ctx.stroke();

      // Sine line (vertical from point to x-axis)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px, cy);
      ctx.stroke();

      // Cosine line (horizontal from point to y-axis)
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(cx, py);
      ctx.stroke();

      // Labels
      ctx.font = '13px system-ui';
      ctx.fillStyle = '#ef4444';
      ctx.fillText(`sin θ = ${Math.sin(angle).toFixed(3)}`, cx + r + 30, cy - 20);
      ctx.fillStyle = '#10b981';
      ctx.fillText(`cos θ = ${Math.cos(angle).toFixed(3)}`, cx + r + 30, cy + 5);
      const tan = Math.tan(angle);
      ctx.fillStyle = '#f59e0b';
      ctx.fillText(`tan θ = ${Math.abs(tan) > 20 ? (tan > 0 ? '+∞' : '-∞') : tan.toFixed(3)}`, cx + r + 30, cy + 30);

      // Point
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();

      // Angle arc
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (angle >= 0) {
        for (let a = 0; a <= angle; a += 0.01) {
          const arcX = cx + 35 * Math.cos(a);
          const arcY = cy - 35 * Math.sin(a);
          a === 0 ? ctx.moveTo(arcX, arcY) : ctx.lineTo(arcX, arcY);
        }
      }
      ctx.stroke();
      ctx.fillStyle = '#6366f1';
      ctx.font = '12px system-ui';
      ctx.fillText(`${(angle * 180 / Math.PI).toFixed(0)}°`, cx + 42, cy - 15);

      angle += 0.015;
      if (angle > 2 * Math.PI) angle = 0;
      animId = requestAnimationFrame(draw);
    }

    draw();
    container._animId = animId;
  }
}

// ========== Polyfill: Cleanup on page navigation ==========
(function() {
  const _origPushState = history.pushState;
  history.pushState = function() {
    document.querySelectorAll('canvas').forEach(c => {
      if (c.parentElement?._animId) {
        cancelAnimationFrame(c.parentElement._animId);
      }
      if (c._animId) cancelAnimationFrame(c._animId);
    });
    return _origPushState.apply(this, arguments);
  };
})();
