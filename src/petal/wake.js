/* 尾流。
 * 一条会变细的光带，跟着人往左拉；贴地时草尖被吹弯，花瓣被卷起来。
 */
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);

const PETAL_COLORS = [
  'rgba(247,226,230,',
  'rgba(244,235,218,',
  'rgba(232,201,138,',
  'rgba(214,226,232,',
];

export class Wake {
  constructor() {
    this.reset();
  }

  reset() {
    this.pts = [];
    this.petals = [];
    this.acc = 0;
  }

  update(dt, { x, y, speed, low, dash }) {
    for (const p of this.pts) p.x -= speed * dt;
    this.pts.unshift({ x: x - 16, y });
    if (this.pts.length > 30) this.pts.pop();

    const rate = low > 0.2 ? 9 + low * 24 : dash ? 6 : 0;
    this.acc += rate * dt;
    while (this.acc >= 1) {
      this.acc -= 1;
      this.spawnPetal(x, y, low, dash);
    }

    for (const p of this.petals) {
      p.x += (p.vx - speed * 0.8) * dt;
      p.y += p.vy * dt;
      p.vy += 250 * dt;
      p.rot += p.vr * dt;
      p.life -= dt;
    }
    if (this.petals.length > 180) this.petals.splice(0, this.petals.length - 180);
    this.petals = this.petals.filter((p) => p.life > 0);
  }

  spawnPetal(x, y, low, dash) {
    this.petals.push({
      x: x + rand(-26, 34),
      y: y + rand(6, 44),
      vx: rand(-50, 20) - low * 70,
      vy: rand(-150, -260) * (0.6 + low * 0.7) - (dash ? 60 : 0),
      rot: rand(0, TAU),
      vr: rand(-5, 5),
      s: rand(3, 6.4),
      life: rand(0.9, 1.9),
      max: 1.9,
      c: (Math.random() * PETAL_COLORS.length) | 0,
    });
  }

  drawRibbon(ctx) {
    const pts = this.pts;
    const n = pts.length;
    if (n < 3) return;

    const left = [];
    const right = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const q = pts[Math.min(n - 1, i + 1)];
      const r = pts[Math.max(0, i - 1)];
      let dx = q.x - r.x;
      let dy = q.y - r.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const w = 9.5 * Math.pow(1 - i / (n - 1), 1.5) + 1;
      left.push([p.x - dy * w, p.y + dx * w]);
      right.push([p.x + dy * w, p.y - dx * w]);
    }

    const tail = pts[n - 1];
    const head = pts[0];
    const g = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
    g.addColorStop(0, 'rgba(255,242,210,0.34)');
    g.addColorStop(0.45, 'rgba(242,210,156,0.15)');
    g.addColorStop(1, 'rgba(242,210,156,0)');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(left[i][0], left[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();

    // 芯子：一条更亮的细线，让尾迹有"剑光"的意思
    ctx.beginPath();
    ctx.moveTo(head.x, head.y);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = 'rgba(255,246,216,0.20)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  drawPetals(ctx) {
    ctx.save();
    for (const p of this.petals) {
      const a = Math.min(1, p.life / 0.6) * 0.86;
      const col = PETAL_COLORS[p.c];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = a;
      ctx.fillStyle = col + '0.9)';
      for (let i = 0; i < 4; i++) {
        ctx.rotate(TAU / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(p.s * 0.5, -p.s * 0.2, p.s * 0.92, -p.s * 0.72, 0, -p.s * 1.05);
        ctx.bezierCurveTo(-p.s * 0.92, -p.s * 0.72, -p.s * 0.5, -p.s * 0.2, 0, 0);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
