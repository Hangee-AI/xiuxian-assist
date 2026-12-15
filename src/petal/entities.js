/* 能捡的东西：花瓣、风铃、宝箱。
 * 花瓣成串地摆，风铃和宝箱少一些；靠近 120 像素会被风吸过去。
 */
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const PETAL_VALUE = 1;
export const CHIME_VALUE = 8;
export const CHEST_VALUE = 30;

const PETAL_TINT = ['#f2dfe4', '#efe6d4', '#e8c98a', '#cfdde2'];

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function petalShape(g, s) {
  g.beginPath();
  g.moveTo(0, s * 0.36);
  g.bezierCurveTo(s * 0.86, -s * 0.22, s * 0.62, -s * 1.18, 0, -s * 1.34);
  g.bezierCurveTo(-s * 0.62, -s * 1.18, -s * 0.86, -s * 0.22, 0, s * 0.36);
  g.closePath();
}

export class Field {
  constructor() {
    this.reset();
  }

  reset() {
    this.items = [];
    this.bursts = [];
    this.travel = 0;
    this.next = 240;
    this.sinceChest = 0;
  }

  update(dt, { speed, px, py, w, t }) {
    const got = [];
    this.travel += speed * dt;
    if (this.travel >= this.next) {
      this.travel -= this.next;
      this.next = rand(180, 300);
      this.spawn(w, px, py);
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= speed * dt;
      it.age += dt;
      it.ph += dt;

      const dx = px - it.x;
      const dy = py - it.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 125) it.mag = true;
      if (it.mag && d > 1) {
        const pull = 760 * dt;
        it.x += (dx / d) * pull;
        it.y += (dy / d) * pull * 1.15;
      } else {
        it.y += Math.sin(t * 1.8 + it.ph) * 10 * dt;
      }

      if (d < 26 + it.r) {
        got.push({ type: it.type, x: it.x, y: it.y });
        this.burst(it.x, it.y, it.type);
        this.items.splice(i, 1);
        continue;
      }
      if (it.x < -80) this.items.splice(i, 1);
    }

    for (const b of this.bursts) {
      b.t += dt;
      for (const p of b.ps) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt;
        p.rot += p.vr * dt;
      }
    }
    this.bursts = this.bursts.filter((b) => b.t < 0.8);

    return got;
  }

  spawn(w, px, py) {
    this.sinceChest += 1;
    const roll = Math.random();
    let type = 'petal';
    if (roll > 0.94 && this.sinceChest > 4) {
      type = 'chest';
      this.sinceChest = 0;
    } else if (roll > 0.86) {
      type = 'windseed';
    } else if (roll > 0.68) {
      type = 'chime';
    }

    if (type === 'petal') {
      // 一串花瓣：不用费劲就能吃到两三片
      const n = 2 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++) {
        this.items.push(this.make('petal', w + 60 + i * 42, clamp(py + rand(-80, 80), 150, 600)));
      }
      return;
    }
    this.items.push(this.make(type, w + 60, clamp(py + rand(-150, 150), 150, 590)));
  }

  make(type, x, y) {
    return {
      type,
      x,
      y,
      r: type === 'chest' ? 20 : type === 'chime' || type === 'windseed' ? 16 : 12,
      rot: rand(0, TAU),
      vr: rand(-1.6, 1.6),
      ph: rand(0, TAU),
      age: 0,
      mag: false,
      tint: (Math.random() * PETAL_TINT.length) | 0,
    };
  }

  burst(x, y, type) {
    const n = type === 'chest' ? 14 : type === 'chime' || type === 'windseed' ? 9 : 5;
    const ps = [];
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      const sp = rand(60, 220);
      ps.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 60,
        rot: rand(0, TAU),
        vr: rand(-8, 8),
        s: rand(2.4, 5),
        c: (Math.random() * PETAL_TINT.length) | 0,
      });
    }
    this.bursts.push({ x, y, t: 0, ps, gold: type !== 'petal' });
  }

  draw(ctx) {
    for (const it of this.items) {
      if (it.type === 'petal') this.drawPetal(ctx, it);
      else if (it.type === 'chime') this.drawChime(ctx, it);
      else if (it.type === 'windseed') this.drawWindseed(ctx, it);
      else this.drawChest(ctx, it);
    }
    for (const b of this.bursts) this.drawBurst(ctx, b);
  }

  halo(ctx, x, y, r, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,232,178,${a})`);
    g.addColorStop(0.55, `rgba(255,220,160,${a * 0.32})`);
    g.addColorStop(1, 'rgba(255,210,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  drawPetal(ctx, it) {
    const y = it.y + Math.sin(it.ph * 1.6) * 3;
    ctx.save();
    this.halo(ctx, it.x, y, 23, 0.12);
    ctx.translate(it.x, y);
    ctx.rotate(it.rot + Math.sin(it.ph * 1.2) * 0.3);
    ctx.fillStyle = PETAL_TINT[it.tint];
    petalShape(ctx, 9.4);
    ctx.fill();
    // 叶脉：一片白里透出来的一点筋骨
    ctx.strokeStyle = 'rgba(255,252,244,0.5)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-0.6, -6, 0, -11);
    ctx.stroke();
    ctx.restore();
  }

  drawChime(ctx, it) {
    const y = it.y + Math.sin(it.ph * 1.5) * 5;
    const sway = Math.sin(it.ph * 1.7) * 0.18;
    ctx.save();
    this.halo(ctx, it.x, y, 28, 0.15);
    ctx.translate(it.x, y);
    ctx.rotate(sway);

    // 红绳
    ctx.strokeStyle = 'rgba(180,70,64,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.quadraticCurveTo(3, -18, 0, -12);
    ctx.stroke();

    // 铃身
    const g = ctx.createLinearGradient(-10, -12, 10, 12);
    g.addColorStop(0, '#f5e3b4');
    g.addColorStop(0.5, '#d9b874');
    g.addColorStop(1, '#9d7b3e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-9, -10);
    ctx.quadraticCurveTo(-10, 4, -6, 8);
    ctx.lineTo(6, 8);
    ctx.quadraticCurveTo(10, 4, 9, -10);
    ctx.quadraticCurveTo(0, -16, -9, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,214,0.75)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 铃舌与飘带
    ctx.fillStyle = '#7d5a2c';
    ctx.beginPath();
    ctx.arc(0, 11, 2.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,86,76,0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(4, 19, 1, 26);
    ctx.stroke();
    ctx.restore();
  }

  drawWindseed(ctx, it) {
    const y = it.y + Math.sin(it.ph * 1.8) * 6;
    const sway = Math.sin(it.ph * 1.3) * 0.2;
    ctx.save();
    this.halo(ctx, it.x, y, 32, 0.2);
    ctx.translate(it.x, y);
    ctx.rotate(sway);

    // 两缕绕着种子的风
    ctx.strokeStyle = 'rgba(186,226,214,0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 13, -2.2, 0.4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,240,214,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 2.5, 5.2);
    ctx.stroke();

    // 种子
    const g = ctx.createLinearGradient(-5, -7, 5, 7);
    g.addColorStop(0, '#f4ecc8');
    g.addColorStop(1, '#b9cf9e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(5, -2, 3, 5);
    ctx.quadraticCurveTo(0, 8, -3, 5);
    ctx.quadraticCurveTo(-5, -2, 0, -8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,252,232,0.8)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(1.5, 0, 0, 5);
    ctx.stroke();
    ctx.restore();
  }

  drawChest(ctx, it) {
    const y = it.y + Math.sin(it.ph * 1.2) * 4;
    ctx.save();
    this.halo(ctx, it.x, y, 50, 0.24);
    ctx.translate(it.x, y);

    // 箱身
    const g = ctx.createLinearGradient(0, -12, 0, 16);
    g.addColorStop(0, '#4a2a25');
    g.addColorStop(1, '#2a1714');
    ctx.fillStyle = g;
    roundRect(ctx, -17, -11, 34, 24, 4);
    ctx.fill();
    // 箱盖
    ctx.fillStyle = '#5a332b';
    roundRect(ctx, -18, -15, 36, 9, 4);
    ctx.fill();
    // 金边
    ctx.strokeStyle = 'rgba(232,201,138,0.86)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.lineTo(18, -6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(0, 13);
    ctx.stroke();
    // 锁
    ctx.fillStyle = '#e8c98a';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  drawBurst(ctx, b) {
    const a = 1 - b.t / 0.8;
    ctx.save();
    ctx.globalAlpha = a;
    for (const p of b.ps) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = b.gold ? 'rgba(240,206,138,0.95)' : PETAL_TINT[p.c];
      petalShape(ctx, p.s);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
